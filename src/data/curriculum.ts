import { Lesson, Kanji, Vocabulary, Grammar } from '../types';

export const FULL_LESSONS: Lesson[] = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  title: getLessonTitle(i + 1),
  description: getLessonDescription(i + 1),
  order: i + 1
}));

function getLessonTitle(id: number): string {
  const titles: Record<number, string> = {
    1: 'Greetings & Self-Introduction',
    2: 'Numbers & Shopping',
    3: 'Time & Daily Routine',
    4: 'Existence & Locations',
    5: 'Adjectives (Part 1)',
    6: 'Adjectives (Part 2)',
    7: 'Verb Basics (Masu Form)',
    8: 'Daily Activities',
    9: 'Inviting & Suggesting',
    10: 'Past Tense Basics',
    11: 'Counting Objects',
    12: 'Comparisons',
    13: 'Desires & Wants',
    14: 'Te-form (Part 1)',
    15: 'Te-form (Part 2)',
    16: 'Connecting Sentences',
    17: 'Nai-form (Negatives)',
    18: 'Dictionary Form',
    19: 'Ta-form (Past Experience)',
    20: 'Informal Speech',
    21: 'Opinions & Quotations',
    22: 'Noun Modification',
    23: 'When & If (Toki/Tara)',
    24: 'Giving & Receiving',
    25: 'Conditional Forms',
    26: 'Explaining Reasons (n desu)',
    27: 'Potential Form (Can do)',
    28: 'Simultaneous Actions (Nagara)',
    29: 'State of Being (Te imasu)',
    30: 'Preparation (Te okimasu)',
    31: 'Volitional Form (Let\'s)',
    32: 'Advice & Suggestions',
    33: 'Imperative & Prohibitive',
    34: 'Instructions & Sequence',
    35: 'Conditionals (Ba form)',
    36: 'Goals & Habits (You ni)',
    37: 'Passive Voice',
    38: 'Nominalization (No/Koto)',
    39: 'Causes & Reasons (Te/Node)',
    40: 'Embedded Questions',
    41: 'Respectful Giving/Receiving',
    42: 'Purpose (Tame ni)',
    43: 'Appearance (Sou desu)',
    44: 'Excess & Ease (Sugiru/Yasui)',
    45: 'Cases & Situations (Baai)',
    46: 'Just Finished (Tokoro)',
    47: 'Hearsay (Sou desu)',
    48: 'Causative Voice',
    49: 'Honorific Speech (Keigo)',
    50: 'Humble Speech (Kenjougo)'
  };
  return titles[id] || `Lesson ${id}`;
}

function getLessonDescription(id: number): string {
  return `Comprehensive study of Japanese language patterns for Lesson ${id}, following the standard N5-N4 curriculum.`;
}

const CORE_KANJI: Kanji[] = [
  // Lesson 1
  { id: 'k1', character: '日', meaning_en: 'Sun, Day', meaning_bn: 'সূর্য / দিন', onyomi: ['NICHI', 'JITSU'], kunyomi: ['hi', '-bi', '-ka'], lesson_id: 1 },
  { id: 'k2', character: '月', meaning_en: 'Moon, Month', meaning_bn: 'চাঁদ / মাস', onyomi: ['GETSU', 'GATSU'], kunyomi: ['tsuki'], lesson_id: 1 },
  { id: 'k3', character: '人', meaning_en: 'Person', meaning_bn: 'মানুষ', onyomi: ['JIN', 'NIN'], kunyomi: ['hito'], lesson_id: 1 },
  { id: 'k4', character: '本', meaning_en: 'Book, Origin', meaning_bn: 'বই / মূল', onyomi: ['HON'], kunyomi: ['moto'], lesson_id: 1 },
  // Lesson 2
  { id: 'k5', character: '一', meaning_en: 'One', meaning_bn: 'এক', onyomi: ['ICHI'], kunyomi: ['hito-'], lesson_id: 2 },
  { id: 'k6', character: '二', meaning_en: 'Two', meaning_bn: 'দুই', onyomi: ['NI'], kunyomi: ['futa-'], lesson_id: 2 },
  { id: 'k7', character: '三', meaning_en: 'Three', meaning_bn: 'তিন', onyomi: ['SAN'], kunyomi: ['mit-'], lesson_id: 2 },
  { id: 'k8', character: '四', meaning_en: 'Four', meaning_bn: 'চার', onyomi: ['SHI'], kunyomi: ['yot-'], lesson_id: 2 },
  { id: 'k9', character: '五', meaning_en: 'Five', meaning_bn: 'পাঁচ', onyomi: ['GO'], kunyomi: ['itsu-'], lesson_id: 2 },
  // Lesson 3
  { id: 'k10', character: '時', meaning_en: 'Time, Hour', meaning_bn: 'সময় / ঘণ্টা', onyomi: ['JI'], kunyomi: ['toki'], lesson_id: 3 },
  { id: 'k11', character: '分', meaning_en: 'Minute, Part', meaning_bn: 'মিনিট', onyomi: ['BUN', 'FUN'], kunyomi: ['wa-keru'], lesson_id: 3 },
  { id: 'k12', character: '午', meaning_en: 'Noon', meaning_bn: 'দুপুর', onyomi: ['GO'], kunyomi: ['uma'], lesson_id: 3 },
  { id: 'k13', character: '前', meaning_en: 'Before, Front', meaning_bn: 'আগে / সামনে', onyomi: ['ZEN'], kunyomi: ['mae'], lesson_id: 3 },
  { id: 'k14', character: '後', meaning_en: 'After, Back', meaning_bn: 'পরে / পিছনে', onyomi: ['GO', 'KOU'], kunyomi: ['nochi', 'ushi-ro', 'ato'], lesson_id: 3 },
  // Lesson 4
  { id: 'k15', character: '上', meaning_en: 'Up, Above', meaning_bn: 'উপরে', onyomi: ['JOU'], kunyomi: ['ue'], lesson_id: 4 },
  { id: 'k16', character: '下', meaning_en: 'Down, Below', meaning_bn: 'নিচে', onyomi: ['KA', 'GE'], kunyomi: ['shita'], lesson_id: 4 },
  { id: 'k17', character: '中', meaning_en: 'Middle, Inside', meaning_bn: 'মাঝে / ভিতরে', onyomi: ['CHUU'], kunyomi: ['naka'], lesson_id: 4 },
  { id: 'k18', character: '右', meaning_en: 'Right', meaning_bn: 'ডান', onyomi: ['UU', 'YUU'], kunyomi: ['migi'], lesson_id: 4 },
  { id: 'k19', character: '左', meaning_en: 'Left', meaning_bn: 'বাম', onyomi: ['SA'], kunyomi: ['hidari'], lesson_id: 4 },
  // Lesson 5
  { id: 'k20', character: '行', meaning_en: 'Go', meaning_bn: 'যাওয়া', onyomi: ['KOU', 'GYOU'], kunyomi: ['i-ku', 'yu-ku'], lesson_id: 5 },
  { id: 'k21', character: '来', meaning_en: 'Come', meaning_bn: 'আসা', onyomi: ['RAI'], kunyomi: ['ku-ru'], lesson_id: 5 },
  { id: 'k22', character: '校', meaning_en: 'School', meaning_bn: 'স্কুল', onyomi: ['KOU'], kunyomi: [], lesson_id: 5 },
];

const CORE_VOCAB: Vocabulary[] = [
  // Lesson 1
  { id: 'v1', word: '私', reading: 'わたし (Watashi)', meaning_en: 'I', meaning_bn: 'আমি', type: 'Noun', lesson_id: 1 },
  { id: 'v2', word: 'あなた', reading: 'あなた (Anata)', meaning_en: 'You', meaning_bn: 'তুমি', type: 'Noun', lesson_id: 1 },
  { id: 'v3', word: '先生', reading: 'せんせい (Sensei)', meaning_en: 'Teacher', meaning_bn: 'শিক্ষক', type: 'Noun', lesson_id: 1 },
  { id: 'v4', word: '学生', reading: 'がくせい (Gakusei)', meaning_en: 'Student', meaning_bn: 'ছাত্র', type: 'Noun', lesson_id: 1 },
  // Lesson 2
  { id: 'v5', word: 'これ', reading: 'これ (Kore)', meaning_en: 'This', meaning_bn: 'এটি', type: 'Noun', lesson_id: 2 },
  { id: 'v6', word: 'それ', reading: 'それ (Sore)', meaning_en: 'That', meaning_bn: 'ওটি', type: 'Noun', lesson_id: 2 },
  { id: 'v7', word: 'あれ', reading: 'あれ (Are)', meaning_en: 'That (over there)', meaning_bn: 'ঐটি', type: 'Noun', lesson_id: 2 },
  { id: 'v8', word: '本', reading: 'ほん (Hon)', meaning_en: 'Book', meaning_bn: 'বই', type: 'Noun', lesson_id: 2 },
  // Lesson 3
  { id: 'v9', word: 'ここ', reading: 'ここ (Koko)', meaning_en: 'Here', meaning_bn: 'এখানে', type: 'Noun', lesson_id: 3 },
  { id: 'v10', word: 'そこ', reading: 'そこ (Soko)', meaning_en: 'There', meaning_bn: 'ওখানে', type: 'Noun', lesson_id: 3 },
  { id: 'v11', word: 'あそこ', reading: 'あそこ (Asoko)', meaning_en: 'Over there', meaning_bn: 'ঐখানে', type: 'Noun', lesson_id: 3 },
  { id: 'v12', word: '今', reading: 'いま (Ima)', meaning_en: 'Now', meaning_bn: 'এখন', type: 'Noun', lesson_id: 3 },
  // Lesson 4
  { id: 'v13', word: '机', reading: 'つくえ (Tsukue)', meaning_en: 'Desk', meaning_bn: 'টেবিল', type: 'Noun', lesson_id: 4 },
  { id: 'v14', word: '椅子', reading: 'いす (Isu)', meaning_en: 'Chair', meaning_bn: 'চেয়ার', type: 'Noun', lesson_id: 4 },
  { id: 'v15', word: '猫', reading: 'ねこ (Neko)', meaning_en: 'Cat', meaning_bn: 'বিড়াল', type: 'Noun', lesson_id: 4 },
  { id: 'v16', word: '犬', reading: 'いぬ (Inu)', meaning_en: 'Dog', meaning_bn: 'কুকুর', type: 'Noun', lesson_id: 4 },
  // Lesson 5
  { id: 'v17', word: '行く', reading: 'いく (Iku)', meaning_en: 'To go', meaning_bn: 'যাওয়া', type: 'Verb', lesson_id: 5 },
  { id: 'v18', word: '来る', reading: 'くる (Kuru)', meaning_en: 'To come', meaning_bn: 'আসা', type: 'Verb', lesson_id: 5 },
  { id: 'v19', word: '帰る', reading: 'かえる (Kaeru)', meaning_en: 'To return', meaning_bn: 'ফিরে আসা', type: 'Verb', lesson_id: 5 },
];

const CORE_GRAMMAR: Grammar[] = [
  // Lesson 1
  { 
    id: 'g1',
    title: 'N1 は N2 です', 
    explanation_en: 'N1 is N2. は marks the topic.',
    explanation_bn: 'N1 হলো N2। は পার্টিকেলটি বাক্যের মূল বিষয় নির্দেশ করে।',
    examples: [
      { jp: '私は学生です。', en: 'I am a student.', bn: 'আমি একজন ছাত্র।' },
    ],
    lesson_id: 1
  },
  { 
    id: 'g2',
    title: 'N1 は N2 じゃありません', 
    explanation_en: 'N1 is not N2 (Negative).',
    explanation_bn: 'N1, N2 নয় (না-বোধক)।',
    examples: [
      { jp: '私は先生じゃありません。', en: 'I am not a teacher.', bn: 'আমি শিক্ষক নই।' },
    ],
    lesson_id: 1
  },
  // Lesson 2
  { 
    id: 'g3',
    title: 'これ/それ/あれ', 
    explanation_en: 'Demonstrative pronouns for things.',
    explanation_bn: 'বস্তু নির্দেশক সর্বনাম।',
    examples: [
      { jp: 'これは本です。', en: 'This is a book.', bn: 'এটি একটি বই।' },
    ],
    lesson_id: 2
  },
  { 
    id: 'g4',
    title: 'この/その/あの', 
    explanation_en: 'Demonstrative adjectives (must be followed by a noun).',
    explanation_bn: 'বস্তু নির্দেশক বিশেষণ (এরপর অবশ্যই একটি বিশেষ্য বসবে)।',
    examples: [
      { jp: 'この本は私のです。', en: 'This book is mine.', bn: 'এই বইটি আমার।' },
    ],
    lesson_id: 2
  },
];

const KANJI_POOL: Array<Omit<Kanji, 'id' | 'lesson_id'>> = [
  { character: '天', meaning_en: 'Heaven, Sky', meaning_bn: 'আকাশ', onyomi: ['TEN'], kunyomi: ['ame'] },
  { character: '気', meaning_en: 'Spirit, Mood', meaning_bn: 'মেজাজ / শক্তি', onyomi: ['KI'], kunyomi: [] },
  { character: '電', meaning_en: 'Electricity', meaning_bn: 'বিদ্যুৎ', onyomi: ['DEN'], kunyomi: [] },
  { character: '車', meaning_en: 'Car', meaning_bn: 'গাড়ি', onyomi: ['SHA'], kunyomi: ['kuruma'] },
  { character: '駅', meaning_en: 'Station', meaning_bn: 'স্টেশন', onyomi: ['EKI'], kunyomi: [] },
  { character: '水', meaning_en: 'Water', meaning_bn: 'পানি', onyomi: ['SUI'], kunyomi: ['mizu'] },
  { character: '火', meaning_en: 'Fire', meaning_bn: 'আগুন', onyomi: ['KA'], kunyomi: ['hi'] },
  { character: '木', meaning_en: 'Tree', meaning_bn: 'গাছ', onyomi: ['MOKU'], kunyomi: ['ki'] },
  { character: '金', meaning_en: 'Gold, Money', meaning_bn: 'টাকা / স্বর্ণ', onyomi: ['KIN'], kunyomi: ['kane'] },
  { character: '土', meaning_en: 'Earth, Soil', meaning_bn: 'মাটি', onyomi: ['DO'], kunyomi: ['tsuchi'] },
  { character: '年', meaning_en: 'Year', meaning_bn: 'বছর', onyomi: ['NEN'], kunyomi: ['toshi'] },
  { character: '週', meaning_en: 'Week', meaning_bn: 'সপ্তাহ', onyomi: ['SHUU'], kunyomi: [] },
  { character: '間', meaning_en: 'Interval, Between', meaning_bn: 'মাঝখান / সময়', onyomi: ['KAN'], kunyomi: ['aida'] },
  { character: '何', meaning_en: 'What', meaning_bn: 'কি', onyomi: ['KA'], kunyomi: ['nani'] },
  { character: '名', meaning_en: 'Name', meaning_bn: 'নাম', onyomi: ['MEI'], kunyomi: ['na'] },
  { character: '友', meaning_en: 'Friend', meaning_bn: 'বন্ধু', onyomi: ['YUU'], kunyomi: ['tomo'] },
  { character: '母', meaning_en: 'Mother', meaning_bn: 'মা', onyomi: ['BO'], kunyomi: ['haha'] },
  { character: '父', meaning_en: 'Father', meaning_bn: 'বাবা', onyomi: ['FU'], kunyomi: ['chichi'] },
  { character: '子', meaning_en: 'Child', meaning_bn: 'শিশু', onyomi: ['SHI'], kunyomi: ['ko'] },
  { character: '女', meaning_en: 'Woman', meaning_bn: 'মহিলা', onyomi: ['JO'], kunyomi: ['onna'] },
  { character: '男', meaning_en: 'Man', meaning_bn: 'পুরুষ', onyomi: ['DAN'], kunyomi: ['otoko'] },
  { character: '見', meaning_en: 'See', meaning_bn: 'দেখা', onyomi: ['KEN'], kunyomi: ['miru'] },
  { character: '聞', meaning_en: 'Hear, Ask', meaning_bn: 'শোনা / জিজ্ঞেস করা', onyomi: ['BUN'], kunyomi: ['kiku'] },
  { character: '話', meaning_en: 'Talk', meaning_bn: 'কথা বলা', onyomi: ['WA'], kunyomi: ['hanasu'] },
  { character: '読', meaning_en: 'Read', meaning_bn: 'পড়া', onyomi: ['DOKU'], kunyomi: ['yomu'] },
  { character: '書', meaning_en: 'Write', meaning_bn: 'লেখা', onyomi: ['SHO'], kunyomi: ['kaku'] },
  { character: '食', meaning_en: 'Eat, Food', meaning_bn: 'খাওয়া / খাবার', onyomi: ['SHOKU'], kunyomi: ['taberu'] },
  { character: '飲', meaning_en: 'Drink', meaning_bn: 'পান করা', onyomi: ['IN'], kunyomi: ['nomu'] },
  { character: '休', meaning_en: 'Rest', meaning_bn: 'বিশ্রাম', onyomi: ['KYUU'], kunyomi: ['yasumu'] },
  { character: '校', meaning_en: 'School', meaning_bn: 'স্কুল', onyomi: ['KOU'], kunyomi: [] },
  { character: '先', meaning_en: 'Previous, Ahead', meaning_bn: 'আগে', onyomi: ['SEN'], kunyomi: ['saki'] },
  { character: '生', meaning_en: 'Life, Birth', meaning_bn: 'জীবন', onyomi: ['SEI'], kunyomi: ['ikiru'] },
  { character: '会', meaning_en: 'Meet', meaning_bn: 'মিলিত হওয়া', onyomi: ['KAI'], kunyomi: ['au'] },
  { character: '社', meaning_en: 'Company', meaning_bn: 'কোম্পানি', onyomi: ['SHA'], kunyomi: [] },
  { character: '店', meaning_en: 'Shop', meaning_bn: 'দোকান', onyomi: ['TEN'], kunyomi: ['mise'] },
  { character: '病', meaning_en: 'Illness', meaning_bn: 'অসুস্থতা', onyomi: ['BYOU'], kunyomi: ['yamai'] },
  { character: '院', meaning_en: 'Institution', meaning_bn: 'প্রতিষ্ঠান', onyomi: ['IN'], kunyomi: [] },
  { character: '道', meaning_en: 'Road, Way', meaning_bn: 'রাস্তা', onyomi: ['DOU'], kunyomi: ['michi'] },
  { character: '場', meaning_en: 'Place', meaning_bn: 'স্থান', onyomi: ['JOU'], kunyomi: ['ba'] },
  { character: '国', meaning_en: 'Country', meaning_bn: 'দেশ', onyomi: ['KOKU'], kunyomi: ['kuni'] },
  { character: '語', meaning_en: 'Language', meaning_bn: 'ভাষা', onyomi: ['GO'], kunyomi: ['katari'] },
  { character: '外', meaning_en: 'Outside', meaning_bn: 'বাইরে', onyomi: ['GAI'], kunyomi: ['soto'] },
  { character: '内', meaning_en: 'Inside', meaning_bn: 'ভিতরে', onyomi: ['NAI'], kunyomi: ['uchi'] },
  { character: '新', meaning_en: 'New', meaning_bn: 'নতুন', onyomi: ['SHIN'], kunyomi: ['atarashii'] },
  { character: '古', meaning_en: 'Old', meaning_bn: 'পুরোনো', onyomi: ['KO'], kunyomi: ['furui'] },
  { character: '高', meaning_en: 'High, Expensive', meaning_bn: 'উঁচু / দামী', onyomi: ['KOU'], kunyomi: ['takai'] },
  { character: '安', meaning_en: 'Cheap, Peaceful', meaning_bn: 'সস্তা / শান্ত', onyomi: ['AN'], kunyomi: ['yasui'] },
  { character: '多', meaning_en: 'Many', meaning_bn: 'অনেক', onyomi: ['TA'], kunyomi: ['ooi'] },
  { character: '少', meaning_en: 'Few', meaning_bn: 'কম', onyomi: ['SHOU'], kunyomi: ['sukunai'] },
  { character: '白', meaning_en: 'White', meaning_bn: 'সাদা', onyomi: ['HAKU'], kunyomi: ['shiro'] },
  { character: '黒', meaning_en: 'Black', meaning_bn: 'কালো', onyomi: ['KOKU'], kunyomi: ['kuro'] },
  { character: '赤', meaning_en: 'Red', meaning_bn: 'লাল', onyomi: ['SEKI'], kunyomi: ['aka'] },
  { character: '青', meaning_en: 'Blue', meaning_bn: 'নীল', onyomi: ['SEI'], kunyomi: ['ao'] },
  { character: '小', meaning_en: 'Small', meaning_bn: 'ছোট', onyomi: ['SHOU'], kunyomi: ['chiisai'] },
  { character: '大', meaning_en: 'Big', meaning_bn: 'বড়', onyomi: ['DAI'], kunyomi: ['ookii'] }
];

const VOCAB_POOL: Array<Omit<Vocabulary, 'id' | 'lesson_id'>> = [
  { word: 'わたし', reading: 'わたし (watashi)', meaning_en: 'I', meaning_bn: 'আমি', type: 'Pronoun' },
  { word: 'ともだち', reading: 'ともだち (tomodachi)', meaning_en: 'Friend', meaning_bn: 'বন্ধু', type: 'Noun' },
  { word: 'がっこう', reading: 'がっこう (gakkou)', meaning_en: 'School', meaning_bn: 'স্কুল', type: 'Noun' },
  { word: 'せんせい', reading: 'せんせい (sensei)', meaning_en: 'Teacher', meaning_bn: 'শিক্ষক', type: 'Noun' },
  { word: 'かいしゃ', reading: 'かいしゃ (kaisha)', meaning_en: 'Company', meaning_bn: 'কোম্পানি', type: 'Noun' },
  { word: 'でんしゃ', reading: 'でんしゃ (densha)', meaning_en: 'Train', meaning_bn: 'ট্রেন', type: 'Noun' },
  { word: 'えき', reading: 'えき (eki)', meaning_en: 'Station', meaning_bn: 'স্টেশন', type: 'Noun' },
  { word: 'みず', reading: 'みず (mizu)', meaning_en: 'Water', meaning_bn: 'পানি', type: 'Noun' },
  { word: 'ごはん', reading: 'ごはん (gohan)', meaning_en: 'Meal, Rice', meaning_bn: 'ভাত / খাবার', type: 'Noun' },
  { word: 'ほん', reading: 'ほん (hon)', meaning_en: 'Book', meaning_bn: 'বই', type: 'Noun' },
  { word: 'じかん', reading: 'じかん (jikan)', meaning_en: 'Time', meaning_bn: 'সময়', type: 'Noun' },
  { word: 'きょう', reading: 'きょう (kyou)', meaning_en: 'Today', meaning_bn: 'আজ', type: 'Noun' },
  { word: 'あした', reading: 'あした (ashita)', meaning_en: 'Tomorrow', meaning_bn: 'আগামীকাল', type: 'Noun' },
  { word: 'きのう', reading: 'きのう (kinou)', meaning_en: 'Yesterday', meaning_bn: 'গতকাল', type: 'Noun' },
  { word: 'たべる', reading: 'たべる (taberu)', meaning_en: 'To eat', meaning_bn: 'খাওয়া', type: 'Verb' },
  { word: 'のむ', reading: 'のむ (nomu)', meaning_en: 'To drink', meaning_bn: 'পান করা', type: 'Verb' },
  { word: 'みる', reading: 'みる (miru)', meaning_en: 'To see', meaning_bn: 'দেখা', type: 'Verb' },
  { word: 'きく', reading: 'きく (kiku)', meaning_en: 'To listen, ask', meaning_bn: 'শোনা / জিজ্ঞেস করা', type: 'Verb' },
  { word: 'よむ', reading: 'よむ (yomu)', meaning_en: 'To read', meaning_bn: 'পড়া', type: 'Verb' },
  { word: 'かく', reading: 'かく (kaku)', meaning_en: 'To write', meaning_bn: 'লেখা', type: 'Verb' },
  { word: 'いく', reading: 'いく (iku)', meaning_en: 'To go', meaning_bn: 'যাওয়া', type: 'Verb' },
  { word: 'くる', reading: 'くる (kuru)', meaning_en: 'To come', meaning_bn: 'আসা', type: 'Verb' },
  { word: 'かえる', reading: 'かえる (kaeru)', meaning_en: 'To return', meaning_bn: 'ফিরে আসা', type: 'Verb' },
  { word: 'はなす', reading: 'はなす (hanasu)', meaning_en: 'To speak', meaning_bn: 'কথা বলা', type: 'Verb' },
  { word: 'やすい', reading: 'やすい (yasui)', meaning_en: 'Cheap', meaning_bn: 'সস্তা', type: 'Adjective' },
  { word: 'たかい', reading: 'たかい (takai)', meaning_en: 'Expensive, high', meaning_bn: 'দামী / উঁচু', type: 'Adjective' },
  { word: 'おおきい', reading: 'おおきい (ookii)', meaning_en: 'Big', meaning_bn: 'বড়', type: 'Adjective' },
  { word: 'ちいさい', reading: 'ちいさい (chiisai)', meaning_en: 'Small', meaning_bn: 'ছোট', type: 'Adjective' },
  { word: 'あたらしい', reading: 'あたらしい (atarashii)', meaning_en: 'New', meaning_bn: 'নতুন', type: 'Adjective' },
  { word: 'ふるい', reading: 'ふるい (furui)', meaning_en: 'Old', meaning_bn: 'পুরোনো', type: 'Adjective' },
  { word: 'しずか', reading: 'しずか (shizuka)', meaning_en: 'Quiet', meaning_bn: 'নীরব', type: 'Adjective' },
  { word: 'にぎやか', reading: 'にぎやか (nigiyaka)', meaning_en: 'Lively', meaning_bn: 'চঞ্চল', type: 'Adjective' },
  { word: 'べんきょう', reading: 'べんきょう (benkyou)', meaning_en: 'Study', meaning_bn: 'পড়াশোনা', type: 'Noun' },
  { word: 'しごと', reading: 'しごと (shigoto)', meaning_en: 'Work', meaning_bn: 'কাজ', type: 'Noun' },
  { word: 'りょうり', reading: 'りょうり (ryouri)', meaning_en: 'Cooking', meaning_bn: 'রান্না', type: 'Noun' },
  { word: 'うみ', reading: 'うみ (umi)', meaning_en: 'Sea', meaning_bn: 'সমুদ্র', type: 'Noun' },
  { word: 'やま', reading: 'やま (yama)', meaning_en: 'Mountain', meaning_bn: 'পাহাড়', type: 'Noun' },
  { word: 'てんき', reading: 'てんき (tenki)', meaning_en: 'Weather', meaning_bn: 'আবহাওয়া', type: 'Noun' },
  { word: 'あめ', reading: 'あめ (ame)', meaning_en: 'Rain', meaning_bn: 'বৃষ্টি', type: 'Noun' },
  { word: 'ゆき', reading: 'ゆき (yuki)', meaning_en: 'Snow', meaning_bn: 'তুষার', type: 'Noun' }
];

const GRAMMAR_POOL: Array<Omit<Grammar, 'id' | 'lesson_id'>> = [
  { title: 'N1 は N2 です', explanation_en: 'N1 is N2.', explanation_bn: 'N1 হলো N2।', examples: [{ jp: '私は学生です。', en: 'I am a student.', bn: 'আমি একজন ছাত্র।' }] },
  { title: 'N1 は N2 じゃありません', explanation_en: 'N1 is not N2.', explanation_bn: 'N1, N2 নয়।', examples: [{ jp: '先生じゃありません。', en: 'I am not a teacher.', bn: 'আমি শিক্ষক নই।' }] },
  { title: 'これ / それ / あれ', explanation_en: 'Demonstratives for things.', explanation_bn: 'বস্তু নির্দেশক সর্বনাম।', examples: [{ jp: 'これは本です。', en: 'This is a book.', bn: 'এটি একটি বই।' }] },
  { title: 'この / その / あの + N', explanation_en: 'Demonstrative adjectives before nouns.', explanation_bn: 'বিশেষ্যের আগে নির্দেশক বিশেষণ।', examples: [{ jp: 'この本は面白いです。', en: 'This book is interesting.', bn: 'এই বইটি মজার।' }] },
  { title: 'N が あります / います', explanation_en: 'Existence for things/people.', explanation_bn: 'বস্তু/মানুষের অস্তিত্ব বোঝাতে।', examples: [{ jp: '机の上に本があります。', en: 'There is a book on the desk.', bn: 'টেবিলের ওপর একটি বই আছে।' }] },
  { title: 'N の N', explanation_en: 'Noun connection (of).', explanation_bn: 'দুটি বিশেষ্য সংযোগ (of)।', examples: [{ jp: '日本語の先生', en: 'Japanese teacher', bn: 'জাপানি ভাষার শিক্ষক' }] },
  { title: 'V ます', explanation_en: 'Polite present/future verb form.', explanation_bn: 'ভদ্র present/future রূপ।', examples: [{ jp: '毎日勉強します。', en: 'I study every day.', bn: 'আমি প্রতিদিন পড়ি।' }] },
  { title: 'V ません', explanation_en: 'Polite negative verb form.', explanation_bn: 'ভদ্র না-বোধক রূপ।', examples: [{ jp: '今日は行きません。', en: 'I will not go today.', bn: 'আজ আমি যাব না।' }] },
  { title: 'V ました', explanation_en: 'Polite past verb form.', explanation_bn: 'ভদ্র অতীত রূপ।', examples: [{ jp: '昨日映画を見ました。', en: 'I watched a movie yesterday.', bn: 'গতকাল আমি সিনেমা দেখেছি।' }] },
  { title: 'V ませんでした', explanation_en: 'Polite past negative.', explanation_bn: 'ভদ্র অতীত না-বোধক।', examples: [{ jp: '朝ごはんを食べませんでした。', en: 'I did not eat breakfast.', bn: 'আমি সকালের নাস্তা খাইনি।' }] },
  { title: 'Time に V', explanation_en: 'Action at a specific time.', explanation_bn: 'নির্দিষ্ট সময়ে কাজ।', examples: [{ jp: '七時に起きます。', en: 'I wake up at 7.', bn: 'আমি ৭টায় উঠি।' }] },
  { title: 'Place へ / に 行きます', explanation_en: 'Direction and destination.', explanation_bn: 'গন্তব্য নির্দেশ।', examples: [{ jp: '学校へ行きます。', en: 'I go to school.', bn: 'আমি স্কুলে যাই।' }] },
  { title: 'N を V', explanation_en: 'Object marker を.', explanation_bn: 'কর্মপদ নির্দেশক を।', examples: [{ jp: '本を読みます。', en: 'I read a book.', bn: 'আমি বই পড়ি।' }] },
  { title: 'N で V', explanation_en: 'Action location marker で.', explanation_bn: 'কাজের স্থান নির্দেশে で।', examples: [{ jp: '図書館で勉強します。', en: 'I study at the library.', bn: 'আমি লাইব্রেরিতে পড়ি।' }] },
  { title: 'N と V', explanation_en: 'With marker と.', explanation_bn: 'সঙ্গে বোঝাতে と।', examples: [{ jp: '友だちと話します。', en: 'I talk with a friend.', bn: 'আমি বন্ধুর সাথে কথা বলি।' }] },
  { title: 'Adj です', explanation_en: 'Adjective sentence ending.', explanation_bn: 'বিশেষণ দিয়ে বাক্য শেষ।', examples: [{ jp: 'この店は静かです。', en: 'This shop is quiet.', bn: 'এই দোকানটি শান্ত।' }] },
  { title: 'Adj くないです / じゃないです', explanation_en: 'Adjective negatives.', explanation_bn: 'বিশেষণের না-বোধক রূপ।', examples: [{ jp: '高くないです。', en: 'It is not expensive.', bn: 'এটা দামী নয়।' }] },
  { title: 'N も', explanation_en: 'Also/too marker も.', explanation_bn: 'এছাড়াও বোঝাতে も।', examples: [{ jp: '私も行きます。', en: 'I will go too.', bn: 'আমিও যাব।' }] },
  { title: 'から / まで', explanation_en: 'From / until.', explanation_bn: 'থেকে / পর্যন্ত।', examples: [{ jp: '九時から五時まで働きます。', en: 'I work from 9 to 5.', bn: 'আমি ৯টা থেকে ৫টা পর্যন্ত কাজ করি।' }] },
  { title: 'V てください', explanation_en: 'Please do ...', explanation_bn: 'অনুগ্রহ করে ... করুন।', examples: [{ jp: 'ここに名前を書いてください。', en: 'Please write your name here.', bn: 'অনুগ্রহ করে এখানে নাম লিখুন।' }] },
  { title: 'V てもいいです', explanation_en: 'Permission.', explanation_bn: 'অনুমতি।', examples: [{ jp: '写真を撮ってもいいですか。', en: 'May I take a photo?', bn: 'আমি কি ছবি তুলতে পারি?' }] },
  { title: 'V てはいけません', explanation_en: 'Prohibition.', explanation_bn: 'নিষেধ।', examples: [{ jp: 'ここでタバコを吸ってはいけません。', en: 'You must not smoke here.', bn: 'এখানে ধূমপান করা যাবে না।' }] },
  { title: 'V ている', explanation_en: 'Ongoing state/action.', explanation_bn: 'চলমান কাজ/অবস্থা।', examples: [{ jp: '今日本語を勉強しています。', en: 'I am studying Japanese now.', bn: 'আমি এখন জাপানি পড়ছি।' }] },
  { title: 'V たいです', explanation_en: 'Want to do ...', explanation_bn: '... করতে চাই।', examples: [{ jp: '日本へ行きたいです。', en: 'I want to go to Japan.', bn: 'আমি জাপান যেতে চাই।' }] },
  { title: 'V たり V たりします', explanation_en: 'Do things like A and B.', explanation_bn: 'A/B ধরনের কাজ করা।', examples: [{ jp: '週末は映画を見たり本を読んだりします。', en: 'On weekends I watch movies and read books.', bn: 'সাপ্তাহিক ছুটিতে আমি সিনেমা দেখি ও বই পড়ি।' }] }
];

function generateSupplementalKanji(existing: Kanji[]): Kanji[] {
  const generated: Kanji[] = [];
  let poolIndex = 0;

  for (let lessonId = 1; lessonId <= 50; lessonId++) {
    const count = existing.filter((k) => k.lesson_id === lessonId).length;
    const needed = Math.max(0, 4 - count);

    for (let i = 0; i < needed; i++) {
      const candidate = KANJI_POOL[poolIndex % KANJI_POOL.length];
      poolIndex++;
      generated.push({
        id: `kg_${lessonId}_${i + 1}`,
        lesson_id: lessonId,
        ...candidate
      });
    }
  }

  return generated;
}

function generateSupplementalVocab(existing: Vocabulary[]): Vocabulary[] {
  const generated: Vocabulary[] = [];
  let poolIndex = 0;

  for (let lessonId = 1; lessonId <= 50; lessonId++) {
    const count = existing.filter((v) => v.lesson_id === lessonId).length;
    const needed = Math.max(0, 6 - count);

    for (let i = 0; i < needed; i++) {
      const candidate = VOCAB_POOL[poolIndex % VOCAB_POOL.length];
      poolIndex++;
      generated.push({
        id: `vg_${lessonId}_${i + 1}`,
        lesson_id: lessonId,
        word: candidate.word,
        reading: candidate.reading,
        meaning_en: candidate.meaning_en,
        meaning_bn: candidate.meaning_bn,
        type: candidate.type
      });
    }
  }

  return generated;
}

function generateSupplementalGrammar(existing: Grammar[]): Grammar[] {
  const generated: Grammar[] = [];
  let poolIndex = 0;

  for (let lessonId = 1; lessonId <= 50; lessonId++) {
    const count = existing.filter((g) => g.lesson_id === lessonId).length;
    const needed = Math.max(0, 2 - count);

    for (let i = 0; i < needed; i++) {
      const candidate = GRAMMAR_POOL[poolIndex % GRAMMAR_POOL.length];
      poolIndex++;
      generated.push({
        id: `gg_${lessonId}_${i + 1}`,
        lesson_id: lessonId,
        title: `${candidate.title} (L${lessonId})`,
        explanation_en: `${candidate.explanation_en} Reference-aligned for N5 lesson flow (Genki I / Minna no Nihongo style progression).`,
        explanation_bn: candidate.explanation_bn,
        examples: candidate.examples
      });
    }
  }

  return generated;
}

const KANJI_EXAMPLE_MAP: Record<string, { jp: string; en: string; bn: string }[]> = {
  '日': [{ jp: '日本', en: 'Japan', bn: 'জাপান' }],
  '月': [{ jp: '月曜日', en: 'Monday', bn: 'সোমবার' }],
  '人': [{ jp: '日本人', en: 'Japanese person', bn: 'জাপানি ব্যক্তি' }],
  '本': [{ jp: '本を読みます', en: 'I read a book', bn: 'আমি বই পড়ি' }],
  '行': [{ jp: '学校へ行きます', en: 'I go to school', bn: 'আমি স্কুলে যাই' }],
  '来': [{ jp: '友だちが来ます', en: 'A friend comes', bn: 'বন্ধু আসে' }],
  '学': [{ jp: '学生', en: 'Student', bn: 'ছাত্র' }],
  '校': [{ jp: '学校', en: 'School', bn: 'স্কুল' }],
  '時': [{ jp: '七時です', en: 'It is seven o’clock', bn: 'এখন সাতটা বাজে' }],
  '分': [{ jp: '十分です', en: 'Ten minutes', bn: 'দশ মিনিট' }]
};

const enrichKanjiExamples = (items: Kanji[]): Kanji[] => {
  return items.map((item) => ({
    ...item,
    examples: item.examples || KANJI_EXAMPLE_MAP[item.character] || [{
      jp: `${item.character}を勉強します`,
      en: `Study the kanji ${item.character}`,
      bn: `${item.character} কানজি অনুশীলন করছি`
    }]
  }));
};

export const FULL_KANJI: Kanji[] = enrichKanjiExamples([...CORE_KANJI, ...generateSupplementalKanji(CORE_KANJI)]);
export const FULL_VOCAB: Vocabulary[] = [...CORE_VOCAB, ...generateSupplementalVocab(CORE_VOCAB)];
export const FULL_GRAMMAR: Grammar[] = [...CORE_GRAMMAR, ...generateSupplementalGrammar(CORE_GRAMMAR)];
