import { db, collection, setDoc, doc } from '../firebase';
import { FULL_LESSONS, FULL_KANJI, FULL_VOCAB, FULL_GRAMMAR } from '../data/curriculum';

export const seedData = async () => {
  try {
    console.log('Starting seed process...');

    const kanjiByLesson = new Map<number, typeof FULL_KANJI>();
    const vocabByLesson = new Map<number, typeof FULL_VOCAB>();
    const grammarByLesson = new Map<number, typeof FULL_GRAMMAR>();

    for (const k of FULL_KANJI) {
      const list = kanjiByLesson.get(k.lesson_id) || [];
      list.push(k);
      kanjiByLesson.set(k.lesson_id, list);
    }

    for (const v of FULL_VOCAB) {
      const list = vocabByLesson.get(v.lesson_id) || [];
      list.push(v);
      vocabByLesson.set(v.lesson_id, list);
    }

    for (const g of FULL_GRAMMAR) {
      const list = grammarByLesson.get(g.lesson_id) || [];
      list.push(g);
      grammarByLesson.set(g.lesson_id, list);
    }
    
    // Seed Lessons (All 50)
    for (const l of FULL_LESSONS) {
      await setDoc(doc(db, 'lessons', `lesson_${l.id}`), {
        ...l,
        lessonNumber: l.id,
        level: 'N5'
      });

      const lessonKanji = kanjiByLesson.get(l.id) || [];
      const lessonVocab = vocabByLesson.get(l.id) || [];
      const lessonGrammar = grammarByLesson.get(l.id) || [];

      for (const k of lessonKanji) {
        await setDoc(doc(db, 'lessons', `lesson_${l.id}`, 'kanji', k.id), k);
      }

      for (const v of lessonVocab) {
        await setDoc(doc(db, 'lessons', `lesson_${l.id}`, 'vocab', v.id), v);
      }

      for (const g of lessonGrammar) {
        await setDoc(doc(db, 'lessons', `lesson_${l.id}`, 'grammar', g.id), g);
      }
    }
    
    // Seed Kanji
    for (const k of FULL_KANJI) {
      await setDoc(doc(db, 'kanji', k.id), k);
    }
    
    // Seed Vocab
    for (const v of FULL_VOCAB) {
      await setDoc(doc(db, 'vocabulary', v.id), v);
    }
    
    // Seed Grammar
    for (const g of FULL_GRAMMAR) {
      await setDoc(doc(db, 'grammar', g.id), g);
    }
    
    console.log('Seed data successfully added!');
    alert('Full 50-lesson curriculum structure successfully seeded!');
  } catch (error) {
    console.error('Error seeding data:', error);
    alert('Error seeding data: ' + error);
  }
};
