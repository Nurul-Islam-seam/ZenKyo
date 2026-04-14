import React, { useMemo, useRef, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Play, RotateCcw } from 'lucide-react';

export interface StrokeStep {
  order: number;
  instruction: string;
  direction: string;
}

interface StrokePracticeProps {
  symbol: string;
  steps: StrokeStep[];
  title?: string;
}

interface ParsedStrokeSvg {
  viewBox: string;
  paths: string[];
}

interface DrawPoint {
  x: number;
  y: number;
}

// ADDED: Auto-guide timing tuned for clear, sequential stroke playback.
const STROKE_DRAW_MS = 720;
const STROKE_GAP_MS = 540;
const FALLBACK_STEP_MS = 900;
const MIN_SPEED = 0.5;
const MAX_SPEED = 2;
const DEFAULT_SPEED = 1;
const MATCH_SAMPLE_POINTS = 28;
const MATCH_TOLERANCE_PX = 26;
const STROKE_SCORE_WEIGHT_DIRECTION = 0.4;
const STROKE_SCORE_WEIGHT_SHAPE = 0.6;
const INPUT_SMOOTHING_RADIUS = 2;
const MIN_CAPTURE_DISTANCE_PX = 1.2;
const OUTLINE_STROKE = 'rgba(148, 163, 184, 0.35)';
const ACTIVE_STROKE = '#E63946';
const COMPLETE_STROKE = 'rgba(230, 57, 70, 0.75)';

// ADDED: Guard speed multiplier from invalid and out-of-range values.
const clampSpeed = (value: number): number => {
  if (!Number.isFinite(value)) return DEFAULT_SPEED;
  return Math.min(MAX_SPEED, Math.max(MIN_SPEED, value));
};

// ADDED: Basic geometry helpers for smoothing and tolerant stroke matching.
const pointDistance = (a: DrawPoint, b: DrawPoint): number => Math.hypot(a.x - b.x, a.y - b.y);

// ADDED: Lightweight moving-average smoothing to reduce hand jitter.
const smoothStrokePoints = (points: DrawPoint[], radius = INPUT_SMOOTHING_RADIUS): DrawPoint[] => {
  if (points.length <= 2 || radius <= 0) return points.slice();

  return points.map((_, i) => {
    const from = Math.max(0, i - radius);
    const to = Math.min(points.length - 1, i + radius);
    let totalX = 0;
    let totalY = 0;
    let count = 0;

    for (let idx = from; idx <= to; idx++) {
      totalX += points[idx].x;
      totalY += points[idx].y;
      count++;
    }

    return {
      x: totalX / count,
      y: totalY / count
    };
  });
};

// ADDED: Resample variable-rate input to a fixed point count for fair matching.
const resampleStrokePoints = (points: DrawPoint[], count: number): DrawPoint[] => {
  if (count <= 1) return points.slice(0, 1);
  if (points.length === 0) return [];
  if (points.length === 1) return Array.from({ length: count }, () => ({ ...points[0] }));

  const distances: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    distances.push(distances[i - 1] + pointDistance(points[i - 1], points[i]));
  }

  const totalLength = distances[distances.length - 1];
  if (totalLength <= 0) return Array.from({ length: count }, () => ({ ...points[0] }));

  const sampled: DrawPoint[] = [];
  let segment = 1;

  for (let i = 0; i < count; i++) {
    const target = (i / (count - 1)) * totalLength;
    while (segment < distances.length - 1 && distances[segment] < target) {
      segment++;
    }

    const prevIdx = Math.max(0, segment - 1);
    const nextIdx = Math.min(points.length - 1, segment);
    const prevDist = distances[prevIdx];
    const nextDist = distances[nextIdx];
    const range = nextDist - prevDist;
    const t = range <= 0 ? 0 : (target - prevDist) / range;

    sampled.push({
      x: points[prevIdx].x + (points[nextIdx].x - points[prevIdx].x) * t,
      y: points[prevIdx].y + (points[nextIdx].y - points[prevIdx].y) * t
    });
  }

  return sampled;
};

const parseViewBox = (viewBox: string): { minX: number; minY: number; width: number; height: number } | null => {
  const values = viewBox
    .split(/[\s,]+/)
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value));

  if (values.length !== 4) return null;
  const [minX, minY, width, height] = values;
  if (width <= 0 || height <= 0) return null;
  return { minX, minY, width, height };
};

// ADDED: Project SVG path coordinates onto the same canvas coordinate system used for drawing.
const mapSvgPointToCanvas = (
  point: DrawPoint,
  viewBox: string,
  canvas: HTMLCanvasElement,
  displayRect: DOMRect
): DrawPoint | null => {
  const parsed = parseViewBox(viewBox);
  if (!parsed) return null;

  if (displayRect.width <= 0 || displayRect.height <= 0) return null;

  // MODIFIED: Match SVG render box (CSS pixels) first, then convert to canvas internal pixels.
  const svgScale = Math.min(displayRect.width / parsed.width, displayRect.height / parsed.height);
  const svgOffsetX = (displayRect.width - parsed.width * svgScale) / 2;
  const svgOffsetY = (displayRect.height - parsed.height * svgScale) / 2;

  const cssX = (point.x - parsed.minX) * svgScale + svgOffsetX;
  const cssY = (point.y - parsed.minY) * svgScale + svgOffsetY;

  const internalScaleX = canvas.width / displayRect.width;
  const internalScaleY = canvas.height / displayRect.height;

  return {
    x: cssX * internalScaleX,
    y: cssY * internalScaleY
  };
};

const sampleSvgPathToCanvas = (
  pathData: string,
  viewBox: string,
  canvas: HTMLCanvasElement,
  displayRect: DOMRect,
  count: number
): DrawPoint[] => {
  try {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pathData);
    const totalLength = path.getTotalLength();
    if (!Number.isFinite(totalLength) || totalLength < 0) return [];

    const sampleCount = Math.max(2, count);
    const points: DrawPoint[] = [];

    for (let i = 0; i < sampleCount; i++) {
      const distance = (i / (sampleCount - 1)) * totalLength;
      const sample = path.getPointAtLength(distance);
      const projected = mapSvgPointToCanvas({ x: sample.x, y: sample.y }, viewBox, canvas, displayRect);
      if (!projected) return [];
      points.push(projected);
    }

    return points;
  } catch {
    return [];
  }
};

const calculateShapeScore = (
  userStroke: DrawPoint[],
  svgPath: string,
  svgViewBox: string,
  canvas: HTMLCanvasElement,
  displayRect: DOMRect
): number => {
  if (userStroke.length < 2) return 0;

  const smoothed = smoothStrokePoints(userStroke);
  const normalizedUser = resampleStrokePoints(smoothed, MATCH_SAMPLE_POINTS);
  const normalizedSvg = sampleSvgPathToCanvas(svgPath, svgViewBox, canvas, displayRect, MATCH_SAMPLE_POINTS);
  if (normalizedSvg.length !== MATCH_SAMPLE_POINTS || normalizedUser.length !== MATCH_SAMPLE_POINTS) return 0;

  let totalDistance = 0;
  for (let i = 0; i < MATCH_SAMPLE_POINTS; i++) {
    totalDistance += pointDistance(normalizedUser[i], normalizedSvg[i]);
  }

  const averageDistance = totalDistance / MATCH_SAMPLE_POINTS;
  const score = 100 * (1 - averageDistance / MATCH_TOLERANCE_PX);
  return Math.round(Math.min(100, Math.max(0, score)));
};

// ADDED: Converts a character to lowercase hex codepoint for KanjiVG filenames.
const toUnicodeHex = (char: string): string | null => {
  if (!char) return null;
  const code = char.charCodeAt(0);
  if (!Number.isFinite(code)) return null;
  return code.toString(16).toLowerCase();
};

// ADDED: Build local-only fetch candidates, prioritizing the requested /data/svg path.
const buildSvgCandidates = (symbol: string): string[] => {
  const hex = toUnicodeHex(symbol);
  if (!hex) return [];
  const codeCandidates = Array.from(new Set([hex.padStart(5, '0'), hex]));

  return codeCandidates.map((code) => `/data/svg/${code}.svg`);
};

// ADDED: Parse SVG and preserve DOM path order as stroke order.
const parseStrokeSvg = (svgText: string): ParsedStrokeSvg | null => {
  const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  if (doc.querySelector('parsererror')) return null;

  const svg = doc.querySelector('svg');
  if (!svg) return null;

  const paths = Array.from(doc.querySelectorAll('path'))
    .map((path) => path.getAttribute('d')?.trim() ?? '')
    .filter(Boolean);

  if (paths.length === 0) return null;

  return {
    viewBox: svg.getAttribute('viewBox')?.trim() || '0 0 109 109',
    paths
  };
};

export const StrokePractice: React.FC<StrokePracticeProps> = ({ symbol, steps, title = 'Stroke Practice' }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [drawnStrokes, setDrawnStrokes] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [feedback, setFeedback] = useState<string>('');
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [directionScore, setDirectionScore] = useState<number | null>(null);
  const [svgGuide, setSvgGuide] = useState<ParsedStrokeSvg | null>(null); // ADDED
  const [strokeReveal, setStrokeReveal] = useState<number[]>([]); // ADDED
  const [strokeDurations, setStrokeDurations] = useState<number[]>([]); // ADDED
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(DEFAULT_SPEED); // ADDED
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startPointRef = useRef<{ x: number; y: number } | null>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const strokeDirectionsRef = useRef<string[]>([]);
  const currentStrokePointsRef = useRef<DrawPoint[]>([]); // ADDED
  const strokePointSetsRef = useRef<DrawPoint[][]>([]); // ADDED
  const svgCacheRef = useRef<Map<string, ParsedStrokeSvg | null>>(new Map()); // ADDED
  const autoGuideTimeoutRef = useRef<number | null>(null); // ADDED
  const speedRef = useRef<number>(DEFAULT_SPEED); // ADDED

  // ADDED: Keep existing step cards, but sync count/order to SVG paths when available.
  const effectiveSteps = useMemo(() => {
    const svgCount = svgGuide?.paths.length ?? 0;
    if (svgCount === 0) return steps;

    return Array.from({ length: svgCount }, (_, i) => ({
      order: i + 1,
      instruction: steps[i]?.instruction ?? `Stroke ${i + 1} for ${symbol}`,
      direction: steps[i]?.direction ?? 'Follow stroke guide'
    }));
  }, [svgGuide, steps, symbol]);

  // MODIFIED: Active step now follows SVG-aligned step list.
  const active = useMemo(() => effectiveSteps[currentStep], [effectiveSteps, currentStep]);

  // ADDED: Keep async autoplay loop in sync with latest speed without restarting it.
  React.useEffect(() => {
    speedRef.current = clampSpeed(speedMultiplier);
  }, [speedMultiplier]);

  const clearAutoGuideTimer = () => {
    if (autoGuideTimeoutRef.current !== null) {
      window.clearTimeout(autoGuideTimeoutRef.current);
      autoGuideTimeoutRef.current = null;
    }
  };

  // ADDED: Map mouse/touch client coordinates to canvas coordinates with CSS-to-canvas scaling.
  const getCanvasPoint = (
    e: React.MouseEvent | React.TouchEvent,
    canvas: HTMLCanvasElement
  ): { x: number; y: number } | null => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    const clientPoint = 'touches' in e
      ? (e.touches[0] ?? e.changedTouches[0])
      : e;

    if (!clientPoint) return null;

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (clientPoint.clientX - rect.left) * scaleX;
    const y = (clientPoint.clientY - rect.top) * scaleY;

    return {
      x: Math.min(Math.max(0, x), canvas.width),
      y: Math.min(Math.max(0, y), canvas.height)
    };
  };

  React.useEffect(() => {
    setCurrentStep(0);
    setDrawnStrokes(0);
    setFeedback('');
    setDirectionScore(null);
    setIsAutoPlay(false);
    strokeDirectionsRef.current = [];
    currentStrokePointsRef.current = [];
    strokePointSetsRef.current = [];
    clearAutoGuideTimer();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [symbol, steps.length]);

  // ADDED: Load and cache local KanjiVG data for the selected symbol.
  React.useEffect(() => {
    let disposed = false;
    const cacheKey = symbol.charAt(0);

    if (!cacheKey) {
      setSvgGuide(null);
      setStrokeReveal([]);
      setStrokeDurations([]);
      return;
    }

    const cached = svgCacheRef.current.get(cacheKey);
    if (cached !== undefined) {
      setSvgGuide(cached);
      setStrokeReveal(cached?.paths.map(() => 0) ?? []);
      setStrokeDurations(cached?.paths.map(() => STROKE_DRAW_MS) ?? []);
      return;
    }

    const loadSvg = async () => {
      let loaded: ParsedStrokeSvg | null = null;
      const candidates = buildSvgCandidates(cacheKey);

      for (const url of candidates) {
        try {
          const res = await fetch(url);
          if (!res.ok) continue;
          const text = await res.text();
          const parsed = parseStrokeSvg(text);
          if (parsed) {
            loaded = parsed;
            break;
          }
        } catch {
          // Keep trying local fallback candidates.
        }
      }

      svgCacheRef.current.set(cacheKey, loaded);
      if (disposed) return;

      setSvgGuide(loaded);
      setStrokeReveal(loaded?.paths.map(() => 0) ?? []);
      setStrokeDurations(loaded?.paths.map(() => STROKE_DRAW_MS) ?? []);
      setCurrentStep(0);
    };

    void loadSvg();

    return () => {
      disposed = true;
    };
  }, [symbol]);

  const beginStroke = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    setDrawnStrokes((prev) => prev + 1);
    const canvas = canvasRef.current;
    if (canvas) {
      const point = getCanvasPoint(e, canvas);
      if (point) {
        startPointRef.current = point;
        lastPointRef.current = point;
        currentStrokePointsRef.current = [point]; // ADDED
      }
    }
    draw(e);
  };

  const endStroke = () => {
    setIsDrawing(false);

    const start = startPointRef.current;
    const end = lastPointRef.current;
    if (start && end) {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      let direction = 'Diagonal Sweep';

      if (absX > absY * 1.2) {
        direction = dx >= 0 ? 'Left to Right' : 'Right to Left';
      } else if (absY > absX * 1.2) {
        direction = dy >= 0 ? 'Top to Bottom' : 'Bottom to Top';
      }

      strokeDirectionsRef.current = [...strokeDirectionsRef.current, direction];
    }

    // ADDED: Persist collected points for tolerant stroke-shape verification.
    if (currentStrokePointsRef.current.length > 0) {
      strokePointSetsRef.current = [...strokePointSetsRef.current, currentStrokePointsRef.current.slice()];
      currentStrokePointsRef.current = [];
    }

    const ctx = canvasRef.current?.getContext('2d');
    ctx?.beginPath();
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const point = getCanvasPoint(e, canvas);
    if (!point) return;
    const { x, y } = point;
    lastPointRef.current = point;

    // ADDED: Capture input points with a tiny spacing threshold to reduce noise.
    const collected = currentStrokePointsRef.current;
    if (collected.length === 0) {
      currentStrokePointsRef.current = [point];
    } else {
      const last = collected[collected.length - 1];
      if (pointDistance(last, point) >= MIN_CAPTURE_DISTANCE_PX) {
        currentStrokePointsRef.current = [...collected, point];
      }
    }

    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#E63946';
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setIsAutoPlay(false); // MODIFIED: Reset cancels any running auto-guide.
    clearAutoGuideTimer();
    setCurrentStep(0);
    setStrokeReveal((prev) => prev.map(() => 0));
    setStrokeDurations((prev) => prev.map(() => STROKE_DRAW_MS));
    setDrawnStrokes(0);
    setFeedback('');
    setDirectionScore(null);
    strokeDirectionsRef.current = [];
    currentStrokePointsRef.current = [];
    strokePointSetsRef.current = [];
  };

  const verify = () => {
    const expectedDirections = effectiveSteps.map((s) => s.direction); // MODIFIED
    const measuredDirections = strokeDirectionsRef.current;
    const compared = Math.min(expectedDirections.length, measuredDirections.length);
    let correctDirections = 0;

    for (let i = 0; i < compared; i++) {
      if (expectedDirections[i] === measuredDirections[i]) {
        correctDirections++;
      }
    }

    const directionAccuracy = expectedDirections.length > 0
      ? Math.round((correctDirections / expectedDirections.length) * 100)
      : 0;

    // ADDED: Tolerant shape matching against SVG paths after smoothing + resampling.
    let shapeAccuracy: number | null = null;
    const canvas = canvasRef.current;
    if (svgGuide && canvas) {
      const displayRect = canvas.getBoundingClientRect();
      if (displayRect.width <= 0 || displayRect.height <= 0) {
        shapeAccuracy = null;
      }
      const comparable = Math.min(svgGuide.paths.length, strokePointSetsRef.current.length);
      if (comparable > 0) {
        let totalShapeScore = 0;
        for (let i = 0; i < comparable; i++) {
          totalShapeScore += calculateShapeScore(
            strokePointSetsRef.current[i],
            svgGuide.paths[i],
            svgGuide.viewBox,
            canvas,
            displayRect
          );
        }
        shapeAccuracy = Math.round(totalShapeScore / comparable);
      }
    }

    const overallAccuracy = shapeAccuracy === null
      ? directionAccuracy
      : Math.round(
          directionAccuracy * STROKE_SCORE_WEIGHT_DIRECTION +
          shapeAccuracy * STROKE_SCORE_WEIGHT_SHAPE
        );

    setDirectionScore(overallAccuracy);

    if (drawnStrokes === effectiveSteps.length) {
      setFeedback(
        shapeAccuracy === null
          ? `Great! Stroke count matches. Direction accuracy: ${directionAccuracy}%.`
          : `Great! Stroke count matches. Match accuracy: ${overallAccuracy}% (direction ${directionAccuracy}%, shape ${shapeAccuracy}%).`
      );
    } else if (drawnStrokes < effectiveSteps.length) {
      setFeedback(`You are missing ${effectiveSteps.length - drawnStrokes} stroke(s).`);
    } else {
      setFeedback(`Too many strokes. Expected ${effectiveSteps.length}, got ${drawnStrokes}.`);
    }
  };

  // ADDED: Sequential auto-guide loop with cancel-safe behavior.
  React.useEffect(() => {
    if (!isAutoPlay) return;

    let cancelled = false;
    const hasSvgGuide = (svgGuide?.paths.length ?? 0) > 0;

    const wait = (ms: number) => new Promise<boolean>((resolve) => {
      const timerId = window.setTimeout(() => {
        if (autoGuideTimeoutRef.current === timerId) {
          autoGuideTimeoutRef.current = null;
        }
        resolve(!cancelled);
      }, ms);
      autoGuideTimeoutRef.current = timerId;
    });

    const run = async () => {
      const total = effectiveSteps.length;
      if (total === 0) {
        setIsAutoPlay(false);
        return;
      }

      setCurrentStep(0);
      if (hasSvgGuide) {
        setStrokeReveal(Array.from({ length: total }, () => 0));
        setStrokeDurations(Array.from({ length: total }, () => STROKE_DRAW_MS));
      }

      for (let i = 0; i < total; i++) {
        if (cancelled) return;
        setCurrentStep(i);

        // MODIFIED: Apply user speed multiplier to the existing timing flow.
        const speed = clampSpeed(speedRef.current);
        const strokeDrawMs = STROKE_DRAW_MS / speed;
        const strokeGapMs = STROKE_GAP_MS / speed;
        const fallbackStepMs = FALLBACK_STEP_MS / speed;

        if (hasSvgGuide) {
          setStrokeDurations((prev) => {
            const next = prev.length === total ? [...prev] : Array.from({ length: total }, () => STROKE_DRAW_MS);
            next[i] = strokeDrawMs;
            return next;
          });

          setStrokeReveal((prev) => {
            const next = prev.length === total ? [...prev] : Array.from({ length: total }, () => 0);
            next[i] = 0;
            return next;
          });

          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
          if (cancelled) return;

          setStrokeReveal((prev) => {
            const next = prev.length === total ? [...prev] : Array.from({ length: total }, () => 0);
            next[i] = 1;
            return next;
          });

          const strokeOk = await wait(strokeDrawMs);
          if (!strokeOk) return;
        } else {
          const fallbackOk = await wait(fallbackStepMs);
          if (!fallbackOk) return;
        }

        const gapOk = await wait(strokeGapMs);
        if (!gapOk) return;
      }

      if (cancelled) return;
      setIsAutoPlay(false);
      setCurrentStep(0);
      if (hasSvgGuide) {
        setStrokeReveal((prev) => prev.map(() => 0));
      }
    };

    void run();

    return () => {
      cancelled = true;
      clearAutoGuideTimer();
    };
  }, [isAutoPlay, effectiveSteps.length, svgGuide]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h4 className="text-2xl font-black tracking-tighter">{title}</h4>
        <span className="px-4 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-widest">
          Stroke {currentStep + 1} / {effectiveSteps.length}
        </span>
      </div>

      <div className="p-5 rounded-2xl bg-[var(--surface-variant)] flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-primary">Step {active?.order ?? 1}</p>
          <p className="font-bold">{active?.instruction ?? 'Follow the guide and start writing.'}</p>
          <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider">{active?.direction ?? 'Top to Bottom'}</p>
        </div>
        <div className="text-7xl font-black text-primary/30">{symbol}</div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {effectiveSteps.map((step, idx) => (
          <button
            key={`${symbol}-${step.order}`}
            onClick={() => setCurrentStep(idx)}
            className={`text-left p-3 rounded-xl border transition-all ${idx === currentStep ? 'border-primary bg-primary/10' : 'border-[var(--border-color)] bg-[var(--surface-variant)]'}`}
          >
            <p className="text-xs uppercase tracking-wide text-[var(--text-muted)]">Stroke {step.order}</p>
            <p className="font-semibold text-sm">{step.direction}</p>
          </button>
        ))}
      </div>

      {/* ADDED: Real-time speed control for auto stroke guide. */}
      <div className="flex items-center gap-3">
        <button onClick={() => setCurrentStep((p) => Math.max(0, p - 1))} className="p-3 rounded-xl bg-[var(--surface-variant)]">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => {
            if (isAutoPlay) {
              setIsAutoPlay(false);
              clearAutoGuideTimer();
              return;
            }
            setStrokeReveal((prev) => prev.map(() => 0));
            setCurrentStep(0);
            setIsAutoPlay(true);
          }}
          className="px-5 py-3 rounded-xl bg-primary text-white font-bold flex items-center gap-2"
        >
          <Play className="w-4 h-4" />
          {isAutoPlay ? 'Pause Guide' : 'Auto Guide'}
        </button>
        <button onClick={() => setCurrentStep((p) => Math.min(effectiveSteps.length - 1, p + 1))} className="p-3 rounded-xl bg-[var(--surface-variant)]">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-sm font-bold text-[var(--text-muted)] min-w-[92px]">Speed: {speedMultiplier.toFixed(1)}x</label>
        <input
          type="range"
          min="0.5"
          max="2"
          step="0.1"
          value={speedMultiplier}
          onChange={(event) => {
            const nextSpeed = clampSpeed(Number(event.target.value));
            setSpeedMultiplier(nextSpeed);
            speedRef.current = nextSpeed;
          }}
          className="w-full accent-primary"
          aria-label="Auto guide speed"
        />
      </div>

      <div className="space-y-3">
        <p className="text-sm font-bold">Practice Canvas</p>
        <div className="relative bg-[var(--surface-variant)] rounded-3xl overflow-hidden border border-[var(--surface-color)]">
          {/* MODIFIED: Two-layer KanjiVG rendering (static outline + animated strokes) from the same paths. */}
          {svgGuide && svgGuide.paths.length > 0 && (
            <svg
              viewBox={svgGuide.viewBox}
              preserveAspectRatio="xMidYMid meet"
              className="absolute inset-0 w-full h-full z-[5] pointer-events-none"
            >
              <g aria-label="stroke-outline">
                {svgGuide.paths.map((pathData, idx) => (
                  <path
                    key={`${symbol}-outline-${idx}`}
                    d={pathData}
                    fill="none"
                    stroke={OUTLINE_STROKE}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
              </g>
              <g aria-label="stroke-animation">
                {svgGuide.paths.map((pathData, idx) => {
                  const progress = strokeReveal[idx] ?? 0;
                  const visible = progress > 0;
                  return (
                    <path
                      key={`${symbol}-active-${idx}`}
                      d={pathData}
                      pathLength={1}
                      fill="none"
                      stroke={progress >= 1 ? COMPLETE_STROKE : ACTIVE_STROKE}
                      strokeOpacity={visible ? 1 : 0}
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={1}
                      strokeDashoffset={1 - progress}
                      // MODIFIED: Transition duration now reflects current speed for each stroke.
                      style={{ transition: `stroke-dashoffset ${strokeDurations[idx] ?? STROKE_DRAW_MS}ms ease` }}
                    />
                  );
                })}
              </g>
            </svg>
          )}
          {!svgGuide && (
            <div className="absolute inset-0 flex items-center justify-center text-xs uppercase tracking-wider text-[var(--text-muted)] pointer-events-none">
              SVG guide unavailable for this character
            </div>
          )}
          <canvas
            ref={canvasRef}
            width={640}
            height={340}
            className="w-full h-[280px] md:h-[340px] relative z-10"
            onMouseDown={beginStroke}
            onMouseUp={endStroke}
            onMouseOut={endStroke}
            onMouseMove={draw}
            onTouchStart={beginStroke}
            onTouchEnd={endStroke}
            onTouchMove={draw}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={clearCanvas} className="px-5 py-2 rounded-xl bg-[var(--surface-variant)] font-bold flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> Clear
          </button>
          <button onClick={verify} className="px-5 py-2 rounded-xl bg-tertiary text-white font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Verify Stroke
          </button>
          <p className="text-sm text-[var(--text-muted)]">Drawn: {drawnStrokes} / {effectiveSteps.length}</p>
          {directionScore !== null && <p className="text-sm text-[var(--text-muted)]">Match: {directionScore}%</p>}
        </div>
        {feedback && <p className="text-sm font-bold text-primary">{feedback}</p>}
      </div>
    </div>
  );
};
