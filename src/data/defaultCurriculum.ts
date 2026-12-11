import { ExerciseGroup, LearningSectionType, TeacherPack, UnitDefinition } from '../types/curriculum';

export const LEARNING_SECTION_META: Record<
  LearningSectionType,
  {
    id: LearningSectionType;
    order: number;
    titleEn: string;
    titleVi: string;
    descriptionEn: string;
    descriptionVi: string;
    imageSrc: string;
    groups: ExerciseGroup[];
  }
> = {
  vocabulary: {
    id: 'vocabulary',
    order: 1,
    titleEn: 'Vocabulary',
    titleVi: 'Từ vựng',
    descriptionEn: 'Recognise words, match meanings, and complete missing words.',
    descriptionVi: 'Nhận biết từ vựng, chọn nghĩa đúng và điền từ còn thiếu.',
    imageSrc: '/src/assets/images/section_vocabulary_1797000722960.jpg',
    groups: ['vocabulary'],
  },
  'sentence-patterns': {
    id: 'sentence-patterns',
    order: 2,
    titleEn: 'Sentence Patterns',
    titleVi: 'Mẫu câu & Ngữ pháp',
    descriptionEn: 'Practise dialogues, grammar forms, error correction, and word ordering.',
    descriptionVi: 'Luyện mẫu câu, ngữ pháp, tìm sửa lỗi và sắp xếp câu.',
    imageSrc: '/src/assets/images/section_sentence_patterns_1797000724897.jpg',
    groups: ['sentence-patterns', 'grammar', 'error-correction', 'sentence-ordering'],
  },
  'reading-writing': {
    id: 'reading-writing',
    order: 3,
    titleEn: 'Reading & Writing',
    titleVi: 'Đọc hiểu & Viết',
    descriptionEn: 'Read short passages, answer questions, and complete sentences.',
    descriptionVi: 'Đọc đoạn văn ngắn, trả lời câu hỏi và hoàn thành câu.',
    imageSrc: '/src/assets/images/section_reading_writing_1797000724874.jpg',
    groups: ['reading', 'grammar'],
  },
};

export const EXERCISE_GROUP_META: Record<
  ExerciseGroup,
  {
    groupNumber: number;
    titleEn: string;
    titleVi: string;
    shortDescEn: string;
    shortDescVi: string;
    sectionType: LearningSectionType;
  }
> = {
  vocabulary: {
    groupNumber: 1,
    titleEn: 'Vocabulary',
    titleVi: 'Từ vựng',
    shortDescEn: 'Choose words & fill missing vocabulary',
    shortDescVi: 'Chọn từ đúng và điền từ vựng',
    sectionType: 'vocabulary',
  },
  'sentence-patterns': {
    groupNumber: 2,
    titleEn: 'Sentence Patterns',
    titleVi: 'Mẫu câu giao tiếp',
    shortDescEn: 'Choose responses & complete dialogues',
    shortDescVi: 'Chọn câu trả lời và hoàn thành hội thoại',
    sectionType: 'sentence-patterns',
  },
  grammar: {
    groupNumber: 3,
    titleEn: 'Grammar',
    titleVi: 'Ngữ pháp',
    shortDescEn: 'Choose or type the right grammar form',
    shortDescVi: 'Chọn đáp án hoặc điền dạng từ đúng',
    sectionType: 'sentence-patterns',
  },
  reading: {
    groupNumber: 4,
    titleEn: 'Reading Comprehension',
    titleVi: 'Đọc hiểu',
    shortDescEn: 'Read short texts & answer questions',
    shortDescVi: 'Đọc đoạn văn ngắn và trả lời câu hỏi',
    sectionType: 'reading-writing',
  },
  'error-correction': {
    groupNumber: 5,
    titleEn: 'Error Correction',
    titleVi: 'Tìm và sửa lỗi sai',
    shortDescEn: 'Spot the mistake and fix the sentence',
    shortDescVi: 'Tìm phần sai và sửa lại cho đúng',
    sectionType: 'sentence-patterns',
  },
  'sentence-ordering': {
    groupNumber: 6,
    titleEn: 'Sentence Ordering',
    titleVi: 'Sắp xếp từ thành câu',
    shortDescEn: 'Tap the word tiles in the right order',
    shortDescVi: 'Nhấn chọn các từ theo đúng thứ tự câu',
    sectionType: 'sentence-patterns',
  },
};

export const SEMESTER_1_UNITS: UnitDefinition[] = [
  {
    id: 'unit-1',
    unitNumber: 1,
    titleEn: 'My friends',
    titleVi: 'Những người bạn của em',
    focusSummary: 'Asking where someone is from & nationalities.',
    themeColor: 'sky',
    notes: [],
  },
  {
    id: 'unit-2',
    unitNumber: 2,
    titleEn: 'Time and daily routines',
    titleVi: 'Thời gian và hoạt động hằng ngày',
    focusSummary: 'Asking & telling the time and daily activities.',
    themeColor: 'amber',
    notes: [],
  },
  {
    id: 'unit-3',
    unitNumber: 3,
    titleEn: 'My week',
    titleVi: 'Tuần lễ của em',
    focusSummary: 'Days of the week & weekend activities.',
    themeColor: 'emerald',
    notes: [],
  },
  {
    id: 'unit-4',
    unitNumber: 4,
    titleEn: 'My birthday party',
    titleVi: 'Bữa tiệc sinh nhật của em',
    focusSummary: 'Months of the year, food, drinks & birthday wishes.',
    themeColor: 'violet',
    notes: [],
  },
  {
    id: 'unit-5',
    unitNumber: 5,
    titleEn: 'Things we can do',
    titleVi: 'Những việc chúng em có thể làm',
    focusSummary: 'Talking about abilities using can / cannot.',
    themeColor: 'sky',
    notes: [],
  },
  {
    id: 'unit-6',
    unitNumber: 6,
    titleEn: 'Our school facilities',
    titleVi: 'Cơ sở vật chất trường học',
    focusSummary: 'School rooms, locations & descriptions.',
    themeColor: 'emerald',
    notes: [],
  },
  {
    id: 'unit-7',
    unitNumber: 7,
    titleEn: 'Our timetables',
    titleVi: 'Thời khóa biểu của chúng em',
    focusSummary: 'School subjects & weekly timetable days.',
    themeColor: 'amber',
    notes: [],
  },
  {
    id: 'unit-8',
    unitNumber: 8,
    titleEn: 'My favourite subjects',
    titleVi: 'Môn học yêu thích của em',
    focusSummary: 'Favourite subjects & reasons why you like them.',
    themeColor: 'violet',
    notes: [],
  },
  {
    id: 'unit-9',
    unitNumber: 9,
    titleEn: 'Our sports day',
    titleVi: 'Ngày hội thể thao của trường',
    focusSummary: 'Months, sports events & asking when events happen.',
    themeColor: 'sky',
    notes: [],
  },
  {
    id: 'unit-10',
    unitNumber: 10,
    titleEn: 'Our summer holidays',
    titleVi: 'Kỳ nghỉ hè của chúng em',
    focusSummary: 'Holiday places & past simple locations.',
    themeColor: 'emerald',
    notes: [],
  },
];

export const DEFAULT_TEACHER_PACK: TeacherPack = {
  packTitle: 'FUN QUIZ – English 4 Global Success',
  semesterLabel: 'Semester 1 · Units 1–10',
  teacherName: 'Teacher-Verified Content',
  updatedAt: new Date().toISOString().slice(0, 10),
  units: SEMESTER_1_UNITS,
  questions: [],
};

/**
 * Isolated Format Demo pack.
 * Demonstrates all 6 interactive exercise groups without inventing
 * textbook questions or official answer keys.
 */
export const FORMAT_SANDBOX_PACK: TeacherPack = {
  packTitle: 'FUN QUIZ – Format Demo (Sample Layout)',
  semesterLabel: 'Interactive Format Preview · Not Textbook Content',
  teacherName: 'Format Sandbox',
  updatedAt: '2026-01-01',
  units: SEMESTER_1_UNITS.map((u, idx) =>
    idx === 0
      ? {
          ...u,
          notes: [
            {
              id: 'demo-note-1',
              sectionType: 'vocabulary',
              title: 'Sample Teacher Note Layout',
              summary:
                'Teachers can add short vocabulary lists or key sentence reminders here for Grade 4 students to read before clicking Start Learning.',
              keyRules: [
                'Keep notes short, colourful, and easy for 9–10 year olds to scan.',
                'Include 1 or 2 clear model sentences.',
              ],
              examples: ['Model slot: Teacher enters verified example sentences here.'],
              commonMistake: 'Friendly tip: Remind students to check spelling carefully.',
              sourceLabel: 'Layout Sample',
              verifiedBy: 'Format Preview',
              updatedAt: '2026-01-01',
            },
          ],
        }
      : u
  ),
  questions: [
    {
      id: 'demo-q-vocab',
      unitId: 'unit-1',
      sectionType: 'vocabulary',
      group: 'vocabulary',
      interaction: 'choice',
      instruction: 'Group 1 · Vocabulary Format Demo (Tap the speaker icon to test audio!)',
      prompt: 'Choose the button labeled "Correct Demo Word" to test Vocabulary feedback.',
      audioText: 'Correct Demo Word',
      hint: 'Look for the option that says "Correct Demo Word".',
      options: [
        'Sample Word A',
        'Correct Demo Word',
        'Sample Word C',
        'Sample Word D',
      ],
      correctOptionIndex: 1,
      explanation: 'Teacher explanation appears here after checking.',
      sourceLabel: 'Format Demo · Group 1',
      verifiedBy: 'Format Sandbox',
      verifiedAt: '2026-01-01',
      provenance: 'format-sandbox',
    },
    {
      id: 'demo-q-pattern',
      unitId: 'unit-1',
      sectionType: 'sentence-patterns',
      group: 'sentence-patterns',
      interaction: 'choice',
      instruction: 'Group 2 · Sentence Patterns Format Demo',
      prompt: 'Sample dialogue: Select the matching demo reply.',
      hint: 'Pick Option A in this layout demo.',
      options: [
        'Demo reply matching the prompt.',
        'Unrelated sample reply B.',
        'Unrelated sample reply C.',
      ],
      correctOptionIndex: 0,
      explanation: 'Shows how Sentence Patterns dialogue choices respond.',
      sourceLabel: 'Format Demo · Group 2',
      verifiedBy: 'Format Sandbox',
      verifiedAt: '2026-01-01',
      provenance: 'format-sandbox',
    },
    {
      id: 'demo-q-grammar',
      unitId: 'unit-1',
      sectionType: 'sentence-patterns',
      group: 'grammar',
      interaction: 'fill-blank',
      instruction: 'Group 3 · Grammar Fill-in Format Demo',
      prompt: 'Type the word "demo" to test typed Grammar checking: This is a ___ check.',
      hint: 'Type the 4-letter word: demo',
      acceptedAnswers: ['demo'],
      explanation: 'Typed answers trim spaces and ignore uppercase/lowercase.',
      sourceLabel: 'Format Demo · Group 3',
      verifiedBy: 'Format Sandbox',
      verifiedAt: '2026-01-01',
      provenance: 'format-sandbox',
    },
    {
      id: 'demo-q-reading',
      unitId: 'unit-1',
      sectionType: 'reading-writing',
      group: 'reading',
      interaction: 'choice',
      instruction: 'Group 4 · Reading Comprehension Format Demo',
      passageTitle: 'Sample Reading Box',
      passageText:
        'This sample reading card shows where the teacher-approved short story or dialogue appears on screen.\nStudents can read it easily on phones or tablets while answering questions.',
      prompt: 'According to the sample reading box, where does the teacher passage appear?',
      hint: 'Look at the first sentence of the Sample Reading Box.',
      options: [
        'Inside the sample reading card on screen',
        'Hidden in another app',
        'Only on printed paper',
      ],
      correctOptionIndex: 0,
      explanation: 'Reading Comprehension questions link directly to the passage card.',
      sourceLabel: 'Format Demo · Group 4',
      verifiedBy: 'Format Sandbox',
      verifiedAt: '2026-01-01',
      provenance: 'format-sandbox',
    },
    {
      id: 'demo-q-error',
      unitId: 'unit-1',
      sectionType: 'sentence-patterns',
      group: 'error-correction',
      interaction: 'error-correction',
      instruction: 'Group 5 · Error Correction Format Demo (Tap the highlighted part that needs fixing)',
      prompt: 'Tap segment (B) and type "correct" to test Error Correction.',
      hint: 'Select segment (B) and enter "correct".',
      options: [
        '(A) Sample part one',
        '(B) Part marked to fix',
        '(C) Sample part three',
      ],
      correctOptionIndex: 1,
      correctionAnswers: ['correct'],
      explanation: 'Students tap the wrong part and practise writing the right word.',
      sourceLabel: 'Format Demo · Group 5',
      verifiedBy: 'Format Sandbox',
      verifiedAt: '2026-01-01',
      provenance: 'format-sandbox',
    },
    {
      id: 'demo-q-order',
      unitId: 'unit-1',
      sectionType: 'sentence-patterns',
      group: 'sentence-ordering',
      interaction: 'sentence-ordering',
      instruction: 'Group 6 · Sentence Ordering Format Demo (Tap word blocks in order)',
      prompt: 'Tap the word blocks in order to form: "English is fun today"',
      audioText: 'English is fun today',
      hint: 'Start with "English", then "is", then "fun", then "today".',
      wordTiles: ['fun', 'English', 'today', 'is'],
      acceptedAnswers: ['English is fun today'],
      explanation: 'Word tiles let Grade 4 learners build sentences smoothly with one tap on phones.',
      sourceLabel: 'Format Demo · Group 6',
      verifiedBy: 'Format Sandbox',
      verifiedAt: '2026-01-01',
      provenance: 'format-sandbox',
    },
  ],
};

export const TEACHER_JSON_TEMPLATE = JSON.stringify(
  {
    packTitle: 'FUN QUIZ – English 4 Global Success',
    semesterLabel: 'Semester 1 · Units 1–10',
    teacherName: 'Ms. Huong',
    updatedAt: '2026-12-11',
    units: SEMESTER_1_UNITS,
    questions: [
      {
        id: 'u1-v1',
        unitId: 'unit-1',
        sectionType: 'vocabulary',
        group: 'vocabulary',
        interaction: 'choice',
        prompt: 'Enter teacher-verified question here...',
        audioText: 'Optional spoken English text',
        hint: 'Optional student hint',
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctOptionIndex: 0,
        explanation: 'Short teacher explanation.',
        sourceLabel: 'Unit 1 Worksheet',
        verifiedBy: 'Ms. Huong',
        verifiedAt: '2026-12-11',
        provenance: 'teacher-verified',
      },
      {
        id: 'u1-o1',
        unitId: 'unit-1',
        sectionType: 'sentence-patterns',
        group: 'sentence-ordering',
        interaction: 'sentence-ordering',
        prompt: 'Tap the words in order:',
        wordTiles: ['am', 'I', 'Nam.'],
        acceptedAnswers: ['I am Nam.'],
        explanation: 'Subject + am + name.',
        sourceLabel: 'Unit 1 Worksheet',
        verifiedBy: 'Ms. Huong',
        verifiedAt: '2026-12-11',
        provenance: 'teacher-verified',
      },
    ],
  },
  null,
  2
);

export const TEACHER_CSV_TEMPLATE = [
  'unitId,group,interaction,prompt,optionA,optionB,optionC,optionD,answerKey,hint,explanation,sourceLabel,verifiedBy',
  'unit-1,vocabulary,choice,"Question text here","Option A","Option B","Option C","Option D","A","Optional hint","Short explanation","Unit 1 Handout","Teacher Name"',
  'unit-2,grammar,fill-blank,"What time ___ it?","","","","","is","Use singular verb for time","It takes is","Unit 2 Handout","Teacher Name"',
].join('\n');
