import { eq } from 'drizzle-orm';
import { seedA2Content } from './a2Content.js';
import {
  conversationScenarios,
  courses,
  exercises,
  grammarTopics,
  languageLevels,
  lessonContent,
  lessons,
  modules,
  questions,
  vocabulary,
} from './schema/content.js';
import { checkDatabaseConnection, db, pool } from './index.js';

async function seed() {
  const connected = await checkDatabaseConnection();
  if (!connected) {
    throw new Error('Unable to connect to the database. Check DATABASE_URL.');
  }

  let [level] = await db.select().from(languageLevels).where(eq(languageLevels.code, 'A1')).limit(1);
  if (!level) {
    [level] = await db.insert(languageLevels).values({
      code: 'A1',
      name: 'Beginner',
      description: 'Build a reliable foundation for everyday German.',
      sortOrder: 1,
    }).returning();
  }

  let [course] = await db.select().from(courses).where(eq(courses.slug, 'german-foundations')).limit(1);
  if (!course) {
    [course] = await db.insert(courses).values({
      levelId: level.id,
      slug: 'german-foundations',
      title: 'German Foundations',
      description: 'Essential phrases, grammar, and vocabulary for everyday situations.',
      status: 'published',
      sortOrder: 1,
      estimatedMinutes: 90,
    }).returning();
  }

  let [module] = await db.select().from(modules).where(eq(modules.slug, 'first-conversations')).limit(1);
  if (!module) {
    [module] = await db.insert(modules).values({
      courseId: course.id,
      slug: 'first-conversations',
      title: 'First Conversations',
      description: 'Introduce yourself and understand basic daily exchanges.',
      status: 'published',
      sortOrder: 1,
    }).returning();
  }

  let [lesson] = await db.select().from(lessons).where(eq(lessons.slug, 'greetings-and-introductions')).limit(1);
  if (!lesson) {
    [lesson] = await db.insert(lessons).values({
      moduleId: module.id,
      slug: 'greetings-and-introductions',
      title: 'Greetings and introductions',
      summary: 'Learn to greet people and introduce yourself politely.',
      status: 'published',
      sortOrder: 1,
      estimatedMinutes: 15,
    }).returning();
  }

  const [existingContent] = await db.select({ id: lessonContent.id }).from(lessonContent).where(eq(lessonContent.lessonId, lesson.id)).limit(1);
  if (!existingContent) {
    await db.insert(lessonContent).values({
      lessonId: lesson.id,
      explanation: 'In German, greetings change depending on the time of day. Use polite phrases with Sie in formal situations and du with friends or family.',
      grammarNotes: 'Personal pronouns: ich (I), du (you, informal), Sie (you, formal), wir (we).',
      examples: [
        { de: 'Hallo! Ich heiße Anna.', en: 'Hello! My name is Anna.' },
        { de: 'Wie geht es Ihnen?', en: 'How are you? (formal)' },
        { de: 'Freut mich, Sie kennenzulernen.', en: 'Pleased to meet you.' },
      ],
      audioText: 'Hallo! Ich heiße Anna. Wie geht es Ihnen?',
    });
  }

  const words = [
    { german: 'Hallo', english: 'hello', gender: 'none' as const, exampleDe: 'Hallo, wie geht es dir?', exampleEn: 'Hello, how are you?' },
    { german: 'Danke', english: 'thank you', gender: 'none' as const, exampleDe: 'Danke, gut!', exampleEn: 'Thanks, good!' },
    { german: 'der Freund', english: 'friend (male)', gender: 'der' as const, exampleDe: 'Das ist mein Freund.', exampleEn: 'This is my friend.' },
    { german: 'die Freundin', english: 'friend (female)', gender: 'die' as const, exampleDe: 'Das ist meine Freundin.', exampleEn: 'This is my friend.' },
  ];
  for (const word of words) {
    const [existingWord] = await db.select({ id: vocabulary.id }).from(vocabulary).where(eq(vocabulary.german, word.german)).limit(1);
    if (!existingWord) {
      await db.insert(vocabulary).values({
        levelId: level.id,
        lessonId: lesson.id,
        german: word.german,
        english: word.english,
        gender: word.gender,
        tags: ['A1', 'greetings'],
        exampleDe: word.exampleDe,
        exampleEn: word.exampleEn,
      });
    }
  }

  const [existingTopic] = await db.select({ id: grammarTopics.id }).from(grammarTopics).where(eq(grammarTopics.slug, 'personal-pronouns')).limit(1);
  if (!existingTopic) {
    await db.insert(grammarTopics).values({
      slug: 'personal-pronouns',
      title: 'Personal pronouns',
      levelCode: 'A1',
      summary: 'Learn the words for I, you, he, she, we, and they.',
      explanation: 'Personal pronouns replace names and describe who performs an action. German distinguishes informal du and formal Sie.',
      examples: [
        { de: 'Ich bin Anna.', en: 'I am Anna.' },
        { de: 'Du bist mein Freund.', en: 'You are my friend.' },
        { de: 'Wir lernen Deutsch.', en: 'We learn German.' },
      ],
      status: 'published',
      sortOrder: 1,
    });
  }

  const [exercise] = await db.select().from(exercises).where(eq(exercises.title, 'Greeting choices')).limit(1);
  let exerciseId = exercise?.id;
  if (!exerciseId) {
    const [created] = await db.insert(exercises).values({
      lessonId: lesson.id,
      title: 'Greeting choices',
      type: 'multiple_choice',
      instructions: 'Choose the best German greeting or phrase.',
      levelCode: 'A1',
      status: 'published',
      sortOrder: 1,
    }).returning();
    exerciseId = created.id;

    await db.insert(questions).values([
      { exerciseId, prompt: 'How do you say “Hello” in German?', options: ['Hallo', 'Tschüss', 'Bitte'], correctAnswer: 'Hallo', explanation: 'Hallo is a standard informal greeting.', sortOrder: 1 },
      { exerciseId, prompt: 'Which phrase means “Thank you”?', options: ['Danke', 'Guten Morgen', 'Entschuldigung'], correctAnswer: 'Danke', explanation: 'Danke means thank you.', sortOrder: 2 },
      { exerciseId, prompt: 'Which greeting is appropriate for an office meeting?', options: ['Guten Tag', 'Ciao', 'Bis später'], correctAnswer: 'Guten Tag', explanation: 'Guten Tag is a polite daytime greeting.', sortOrder: 3 },
    ]);
  }

  const additionalLessons = [
    {
      slug: 'numbers-and-age',
      title: 'Numbers and age',
      summary: 'Count from zero to twenty and say how old you are.',
      minutes: 12,
      explanation:
        'German numbers are useful for sharing your age and understanding simple quantities. Say "Ich bin ... Jahre alt" to tell someone your age.',
      grammarNotes: 'Use sein (to be), not haben (to have), when saying your age.',
      examples: [
        { de: 'Ich bin achtzehn Jahre alt.', en: 'I am eighteen years old.' },
        { de: 'Wie alt bist du?', en: 'How old are you?' },
      ],
      words: [
        { german: 'eins', english: 'one', gender: 'none' as const, exampleDe: 'eins, zwei, drei', exampleEn: 'one, two, three' },
        { german: 'zehn', english: 'ten', gender: 'none' as const, exampleDe: 'zehn Jahre', exampleEn: 'ten years' },
        { german: 'alt', english: 'old', gender: 'none' as const, exampleDe: 'Wie alt bist du?', exampleEn: 'How old are you?' },
      ],
      exercise: {
        title: 'Numbers and age',
        instructions: 'Choose the correct number or phrase.',
        questions: [
          { prompt: 'What does "drei" mean?', options: ['two', 'three', 'four'], correctAnswer: 'three', explanation: 'Drei means three.' },
          { prompt: 'Complete: Ich ___ zwanzig Jahre alt.', options: ['bin', 'habe', 'ist'], correctAnswer: 'bin', explanation: 'Use bin, the first-person form of sein, to say your age.' },
        ],
      },
    },
    {
      slug: 'countries-and-languages',
      title: 'Countries and languages',
      summary: 'Say where you are from and which languages you speak.',
      minutes: 14,
      explanation:
        'Use "Ich komme aus ..." to say where you come from and "Ich spreche ..." to name a language you speak.',
      grammarNotes: 'The preposition aus is followed by a country name: aus Kanada, aus Deutschland.',
      examples: [
        { de: 'Ich komme aus Kanada.', en: 'I come from Canada.' },
        { de: 'Ich spreche Englisch und ein bisschen Deutsch.', en: 'I speak English and a little German.' },
      ],
      words: [
        { german: 'das Land', english: 'country', gender: 'das' as const, exampleDe: 'Welches Land?', exampleEn: 'Which country?' },
        { german: 'sprechen', english: 'to speak', gender: 'none' as const, exampleDe: 'Ich spreche Deutsch.', exampleEn: 'I speak German.' },
        { german: 'Deutsch', english: 'German', gender: 'none' as const, exampleDe: 'Ich lerne Deutsch.', exampleEn: 'I am learning German.' },
      ],
      exercise: {
        title: 'Where are you from?',
        instructions: 'Complete each introduction with the right German phrase.',
        questions: [
          { prompt: 'How do you say "I come from Spain"?', options: ['Ich komme aus Spanien.', 'Ich wohne Spanien.', 'Ich bin Spanien.'], correctAnswer: 'Ich komme aus Spanien.', explanation: 'Use komme aus to say where you come from.' },
          { prompt: 'What does "Ich spreche Deutsch" mean?', options: ['I learn German.', 'I speak German.', 'I am from Germany.'], correctAnswer: 'I speak German.', explanation: 'Sprechen means to speak.' },
        ],
      },
    },
    {
      slug: 'daily-routines',
      title: 'Daily routines',
      summary: 'Talk about everyday activities using common present-tense verbs.',
      minutes: 16,
      explanation:
        'Most German present-tense verbs use a stem and an ending that changes with the subject. For ich, the ending is usually -e; for du, it is usually -st.',
      grammarNotes: 'lernen: ich lerne, du lernst, er/sie lernt.',
      examples: [
        { de: 'Ich lerne am Morgen.', en: 'I study in the morning.' },
        { de: 'Du arbeitest heute.', en: 'You are working today.' },
      ],
      words: [
        { german: 'lernen', english: 'to learn', gender: 'none' as const, exampleDe: 'Wir lernen Deutsch.', exampleEn: 'We are learning German.' },
        { german: 'arbeiten', english: 'to work', gender: 'none' as const, exampleDe: 'Ich arbeite heute.', exampleEn: 'I am working today.' },
        { german: 'der Morgen', english: 'morning', gender: 'der' as const, exampleDe: 'Guten Morgen!', exampleEn: 'Good morning!' },
      ],
      exercise: {
        title: 'Everyday verbs',
        instructions: 'Choose the correct present-tense verb form.',
        questions: [
          { prompt: 'Complete: Ich ___ Deutsch.', options: ['lerne', 'lernst', 'lernen'], correctAnswer: 'lerne', explanation: 'The ich form of lernen is lerne.' },
          { prompt: 'Complete: Du ___ heute.', options: ['arbeite', 'arbeitest', 'arbeiten'], correctAnswer: 'arbeitest', explanation: 'The du form of arbeiten is arbeitest.' },
        ],
      },
    },
    {
      slug: 'ordering-at-a-cafe',
      title: 'Ordering at a café',
      summary: 'Order a drink or snack and use polite phrases.',
      minutes: 15,
      explanation:
        'A simple order starts with "Ich hätte gern ..." (I would like ...). Add bitte to sound polite, and use "Was kostet ...?" to ask the price.',
      grammarNotes: 'In a polite request, hätte gern is followed by the item you want.',
      examples: [
        { de: 'Ich hätte gern einen Kaffee, bitte.', en: 'I would like a coffee, please.' },
        { de: 'Was kostet das?', en: 'How much does that cost?' },
      ],
      words: [
        { german: 'der Kaffee', english: 'coffee', gender: 'der' as const, exampleDe: 'Einen Kaffee, bitte.', exampleEn: 'A coffee, please.' },
        { german: 'das Wasser', english: 'water', gender: 'das' as const, exampleDe: 'Ein Wasser, bitte.', exampleEn: 'A water, please.' },
        { german: 'bitte', english: 'please / you are welcome', gender: 'none' as const, exampleDe: 'Zahlen, bitte.', exampleEn: 'The bill, please.' },
      ],
      exercise: {
        title: 'At the café',
        instructions: 'Pick the most natural phrase for each café situation.',
        questions: [
          { prompt: 'How do you politely order a coffee?', options: ['Ich hätte gern einen Kaffee, bitte.', 'Ich bin einen Kaffee.', 'Ich trinke gern bitte.'], correctAnswer: 'Ich hätte gern einen Kaffee, bitte.', explanation: 'Ich hätte gern is a polite way to say I would like.' },
          { prompt: 'What does "Was kostet das?" mean?', options: ['What is that?', 'How much does that cost?', 'Where is the café?'], correctAnswer: 'How much does that cost?', explanation: 'Use this question to ask for a price.' },
        ],
      },
    },
  ];

  for (const [index, item] of additionalLessons.entries()) {
    let [lesson] = await db.select().from(lessons).where(eq(lessons.slug, item.slug)).limit(1);
    if (!lesson) {
      [lesson] = await db.insert(lessons).values({
        moduleId: module.id,
        slug: item.slug,
        title: item.title,
        summary: item.summary,
        status: 'published',
        sortOrder: index + 2,
        estimatedMinutes: item.minutes,
      }).returning();
    }

    const [existingContent] = await db
      .select({ id: lessonContent.id })
      .from(lessonContent)
      .where(eq(lessonContent.lessonId, lesson.id))
      .limit(1);
    if (!existingContent) {
      await db.insert(lessonContent).values({
        lessonId: lesson.id,
        explanation: item.explanation,
        grammarNotes: item.grammarNotes,
        examples: item.examples,
        audioText: item.examples.map((example) => example.de).join(' '),
      });
    }

    for (const word of item.words) {
      const [existingWord] = await db
        .select({ id: vocabulary.id })
        .from(vocabulary)
        .where(eq(vocabulary.german, word.german))
        .limit(1);
      if (!existingWord) {
        await db.insert(vocabulary).values({
          levelId: level.id,
          lessonId: lesson.id,
          german: word.german,
          english: word.english,
          gender: word.gender,
          tags: ['A1', item.slug],
          exampleDe: word.exampleDe,
          exampleEn: word.exampleEn,
        });
      }
    }

    const [existingExercise] = await db
      .select()
      .from(exercises)
      .where(eq(exercises.title, item.exercise.title))
      .limit(1);
    if (!existingExercise) {
      const [createdExercise] = await db.insert(exercises).values({
        lessonId: lesson.id,
        title: item.exercise.title,
        type: 'multiple_choice',
        instructions: item.exercise.instructions,
        levelCode: 'A1',
        status: 'published',
        sortOrder: index + 2,
      }).returning();
      await db.insert(questions).values(
        item.exercise.questions.map((question, questionIndex) => ({
          exerciseId: createdExercise.id,
          ...question,
          sortOrder: questionIndex + 1,
        })),
      );
    }
  }

  const everydayVocabulary = [
    { german: 'der Mensch', english: 'person', gender: 'der' as const, plural: 'die Menschen', exampleDe: 'Dieser Mensch wohnt nebenan.', exampleEn: 'This person lives next door.', tags: ['A1', 'people'] },
    { german: 'die Frau', english: 'woman', gender: 'die' as const, plural: 'die Frauen', exampleDe: 'Die Frau arbeitet in Berlin.', exampleEn: 'The woman works in Berlin.', tags: ['A1', 'people'] },
    { german: 'das Kind', english: 'child', gender: 'das' as const, plural: 'die Kinder', exampleDe: 'Das Kind spielt im Garten.', exampleEn: 'The child is playing in the garden.', tags: ['A1', 'people', 'family'] },
    { german: 'die Familie', english: 'family', gender: 'die' as const, plural: 'die Familien', exampleDe: 'Meine Familie lebt in Köln.', exampleEn: 'My family lives in Cologne.', tags: ['A1', 'family'] },
    { german: 'der Mann', english: 'man', gender: 'der' as const, plural: 'die Männer', exampleDe: 'Der Mann liest eine Zeitung.', exampleEn: 'The man is reading a newspaper.', tags: ['A1', 'people'] },
    { german: 'die Mutter', english: 'mother', gender: 'die' as const, plural: 'die Mütter', exampleDe: 'Meine Mutter kocht heute.', exampleEn: 'My mother is cooking today.', tags: ['A1', 'family'] },
    { german: 'der Vater', english: 'father', gender: 'der' as const, plural: 'die Väter', exampleDe: 'Mein Vater geht zur Arbeit.', exampleEn: 'My father goes to work.', tags: ['A1', 'family'] },
    { german: 'das Haus', english: 'house', gender: 'das' as const, plural: 'die Häuser', exampleDe: 'Das Haus ist groß.', exampleEn: 'The house is big.', tags: ['A1', 'home'] },
    { german: 'die Wohnung', english: 'apartment', gender: 'die' as const, plural: 'die Wohnungen', exampleDe: 'Meine Wohnung ist klein.', exampleEn: 'My apartment is small.', tags: ['A1', 'home'] },
    { german: 'das Zimmer', english: 'room', gender: 'das' as const, plural: 'die Zimmer', exampleDe: 'Das Zimmer ist hell.', exampleEn: 'The room is bright.', tags: ['A1', 'home'] },
    { german: 'der Tisch', english: 'table', gender: 'der' as const, plural: 'die Tische', exampleDe: 'Das Buch liegt auf dem Tisch.', exampleEn: 'The book is lying on the table.', tags: ['A1', 'home'] },
    { german: 'der Stuhl', english: 'chair', gender: 'der' as const, plural: 'die Stühle', exampleDe: 'Der Stuhl steht am Fenster.', exampleEn: 'The chair is by the window.', tags: ['A1', 'home'] },
    { german: 'das Essen', english: 'food / meal', gender: 'das' as const, plural: null, exampleDe: 'Das Essen schmeckt gut.', exampleEn: 'The food tastes good.', tags: ['A1', 'food'] },
    { german: 'das Brot', english: 'bread', gender: 'das' as const, plural: 'die Brote', exampleDe: 'Ich kaufe frisches Brot.', exampleEn: 'I buy fresh bread.', tags: ['A1', 'food'] },
    { german: 'die Milch', english: 'milk', gender: 'die' as const, plural: null, exampleDe: 'Ich trinke Milch zum Frühstück.', exampleEn: 'I drink milk for breakfast.', tags: ['A1', 'food', 'drinks'] },
    { german: 'der Apfel', english: 'apple', gender: 'der' as const, plural: 'die Äpfel', exampleDe: 'Ein Apfel ist gesund.', exampleEn: 'An apple is healthy.', tags: ['A1', 'food', 'fruit'] },
    { german: 'die Suppe', english: 'soup', gender: 'die' as const, plural: 'die Suppen', exampleDe: 'Die Suppe ist heiß.', exampleEn: 'The soup is hot.', tags: ['A1', 'food'] },
    { german: 'die Straße', english: 'street', gender: 'die' as const, plural: 'die Straßen', exampleDe: 'Die Straße ist lang.', exampleEn: 'The street is long.', tags: ['A1', 'city'] },
    { german: 'der Bahnhof', english: 'train station', gender: 'der' as const, plural: 'die Bahnhöfe', exampleDe: 'Der Zug fährt am Bahnhof ab.', exampleEn: 'The train departs at the station.', tags: ['A1', 'travel', 'transport'] },
    { german: 'die Schule', english: 'school', gender: 'die' as const, plural: 'die Schulen', exampleDe: 'Die Kinder gehen zur Schule.', exampleEn: 'The children go to school.', tags: ['A1', 'education'] },
    { german: 'das Auto', english: 'car', gender: 'das' as const, plural: 'die Autos', exampleDe: 'Das Auto steht vor dem Haus.', exampleEn: 'The car is parked in front of the house.', tags: ['A1', 'transport'] },
    { german: 'der Zug', english: 'train', gender: 'der' as const, plural: 'die Züge', exampleDe: 'Der Zug kommt um acht Uhr.', exampleEn: 'The train arrives at eight o’clock.', tags: ['A1', 'travel', 'transport'] },
    { german: 'die Uhr', english: 'clock / hour', gender: 'die' as const, plural: 'die Uhren', exampleDe: 'Es ist zwei Uhr.', exampleEn: 'It is two o’clock.', tags: ['A1', 'time'] },
    { german: 'der Tag', english: 'day', gender: 'der' as const, plural: 'die Tage', exampleDe: 'Heute ist ein schöner Tag.', exampleEn: 'Today is a beautiful day.', tags: ['A1', 'time'] },
  ];

  for (const word of everydayVocabulary) {
    const [existingWord] = await db
      .select({ id: vocabulary.id })
      .from(vocabulary)
      .where(eq(vocabulary.german, word.german))
      .limit(1);
    if (!existingWord) {
      await db.insert(vocabulary).values({
        levelId: level.id,
        german: word.german,
        english: word.english,
        gender: word.gender,
        plural: word.plural,
        tags: word.tags,
        exampleDe: word.exampleDe,
        exampleEn: word.exampleEn,
      });
    }
  }

  await seedA2Content();

  const additionalGrammarTopics = [
    {
      slug: 'verb-sein',
      title: 'The verb sein',
      summary: 'Use the most common German verb to say who or how you are.',
      explanation: 'Sein is irregular. Learn each form: ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind.',
      examples: [{ de: 'Ich bin müde.', en: 'I am tired.' }, { de: 'Wir sind Freunde.', en: 'We are friends.' }],
    },
    {
      slug: 'definite-articles',
      title: 'German articles: der, die, das',
      summary: 'Recognize the three grammatical genders of German nouns.',
      explanation: 'German nouns are masculine, feminine, or neuter. Their definite articles are der, die, and das. Learn each noun together with its article.',
      examples: [{ de: 'der Kaffee', en: 'the coffee (masculine)' }, { de: 'die Sprache', en: 'the language (feminine)' }, { de: 'das Wasser', en: 'the water (neuter)' }],
    },
    {
      slug: 'present-tense-verbs',
      title: 'Present-tense verb endings',
      summary: 'Match a regular verb ending to the person doing the action.',
      explanation: 'Remove -en from a regular verb to find its stem, then add an ending: ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en.',
      examples: [{ de: 'ich lerne, du lernst', en: 'I learn, you learn (informal)' }, { de: 'wir lernen, Sie lernen', en: 'we learn, you learn (formal)' }],
    },
    {
      slug: 'sentence-word-order',
      title: 'Word order in simple sentences',
      summary: 'Keep the conjugated verb in the second position in a statement.',
      explanation: 'In a simple German statement, the conjugated verb usually comes second. The first position can be a person, a time, or another piece of information.',
      examples: [{ de: 'Ich lerne heute Deutsch.', en: 'I am learning German today.' }, { de: 'Heute lerne ich Deutsch.', en: 'Today I am learning German.' }],
    },
    {
      slug: 'question-words',
      title: 'Question words',
      summary: 'Ask for people, places, times, reasons, and methods.',
      explanation: 'German question words begin a question. wer asks for a person, wo for a place, wann for a time, warum for a reason, and wie for a manner or description.',
      examples: [{ de: 'Wer ist das?', en: 'Who is that?' }, { de: 'Wo wohnst du?', en: 'Where do you live?' }, { de: 'Wann beginnt der Kurs?', en: 'When does the course begin?' }],
    },
    {
      slug: 'negation',
      title: 'Negation with nicht and kein',
      summary: 'Use nicht to negate actions or details and kein for nouns.',
      explanation: 'Nicht usually negates verbs or individual words; it often appears near the end for a whole sentence. Kein is placed before a noun instead of an indefinite article and changes like ein.',
      examples: [{ de: 'Ich verstehe nicht.', en: 'I do not understand.' }, { de: 'Das ist kein Kaffee.', en: 'That is not a coffee.' }, { de: 'Ich habe keine Zeit.', en: 'I do not have time.' }],
    },
    {
      slug: 'possessive-pronouns',
      title: 'Possessive pronouns',
      summary: 'Say what belongs to ich, du, or another person.',
      explanation: 'Possessive pronouns begin with mein, dein, sein, ihr, unser, euer, or Ihr. They agree with the noun: mein Vater, meine Mutter, and mein Kind.',
      examples: [{ de: 'Das ist mein Bruder.', en: 'That is my brother.' }, { de: 'Wo ist deine Tasche?', en: 'Where is your bag?' }, { de: 'Unsere Wohnung ist klein.', en: 'Our apartment is small.' }],
    },
    {
      slug: 'plurals',
      title: 'How German nouns form plurals',
      summary: 'Learn that German has several plural patterns.',
      explanation: 'German nouns do not have one universal plural ending. Common patterns include -e, -en, -er, or no change; in the plural, the definite article is always die.',
      examples: [{ de: 'der Freund – die Freunde', en: 'the friend – the friends' }, { de: 'die Frau – die Frauen', en: 'the woman – the women' }, { de: 'das Kind – die Kinder', en: 'the child – the children' }],
    },
    {
      slug: 'separable-verbs',
      title: 'Separable verbs',
      summary: 'Recognize prefixes that move to the end of a clause.',
      explanation: 'Many German verbs have a separable prefix. In a present-tense main clause, conjugate the verb and place the prefix at the end, such as ankommen or einkaufen.',
      examples: [{ de: 'Ich kaufe im Supermarkt ein.', en: 'I shop at the supermarket.' }, { de: 'Der Zug kommt um acht Uhr an.', en: 'The train arrives at eight o’clock.' }],
    },
    {
      slug: 'modal-verbs',
      title: 'Modal verbs',
      summary: 'Express ability, permission, desire, or obligation.',
      explanation: 'Can, want, must, may, and should are common modal verbs. They are conjugated in the second position, while the main verb remains in the infinitive at the end.',
      examples: [{ de: 'Ich kann Deutsch sprechen.', en: 'I can speak German.' }, { de: 'Du musst heute arbeiten.', en: 'You have to work today.' }, { de: 'Wir möchten Kaffee.', en: 'We would like coffee.' }],
    },
  ];

  for (const [index, topic] of additionalGrammarTopics.entries()) {
    const [existingTopic] = await db
      .select({ id: grammarTopics.id })
      .from(grammarTopics)
      .where(eq(grammarTopics.slug, topic.slug))
      .limit(1);
    if (!existingTopic) {
      await db.insert(grammarTopics).values({
        ...topic,
        levelCode: 'A1',
        status: 'published',
        sortOrder: index + 2,
      });
    }
  }

  await db.insert(conversationScenarios).values({
    slug: 'meeting-someone',
    title: 'Meeting someone',
    description: 'Introduce yourself and exchange basic information.',
    levelCode: 'A1',
    systemPromptHint: 'Practice a simple first meeting. Ask one question at a time and help the learner with replies.',
    isActive: true,
  }).onConflictDoNothing();

  console.log('Database seed completed: A1 starter content is ready.');
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
