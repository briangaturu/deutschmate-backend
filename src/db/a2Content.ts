import { and, eq } from 'drizzle-orm';
import { db } from './index.js';
import {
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

type A2Word = {
  german: string;
  english: string;
  gender: 'der' | 'die' | 'das' | 'none';
  plural?: string;
  exampleDe: string;
  exampleEn: string;
};

type A2Lesson = {
  slug: string;
  title: string;
  summary: string;
  explanation: string;
  grammarNotes: string;
  examples: Array<{ de: string; en: string }>;
  words: A2Word[];
  grammar: {
    slug: string;
    title: string;
    summary: string;
    explanation: string;
  };
  quiz: {
    prompt: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  };
};

const a2Lessons: A2Lesson[] = [
  {
    slug: 'a2-accusative-and-dative',
    title: 'Accusative and dative in everyday sentences',
    summary: 'Identify the direct object and the person receiving something.',
    explanation: 'The accusative often marks the direct object: what someone sees, buys, or has. The dative often marks the recipient or follows verbs such as helfen. Articles change with case; masculine der becomes den in the accusative and dem in the dative.',
    grammarNotes: 'Ask wen oder was? for the accusative and wem? for the dative.',
    examples: [{ de: 'Ich kaufe den Mantel.', en: 'I am buying the coat.' }, { de: 'Ich helfe dem Nachbarn.', en: 'I am helping the neighbor.' }],
    words: [
      { german: 'der Mantel', english: 'coat', gender: 'der', plural: 'die Mäntel', exampleDe: 'Der Mantel ist warm.', exampleEn: 'The coat is warm.' },
      { german: 'der Nachbar', english: 'neighbor', gender: 'der', plural: 'die Nachbarn', exampleDe: 'Ich helfe meinem Nachbarn.', exampleEn: 'I help my neighbor.' },
      { german: 'helfen', english: 'to help', gender: 'none', exampleDe: 'Kannst du mir helfen?', exampleEn: 'Can you help me?' },
    ],
    grammar: { slug: 'a2-accusative-dative', title: 'Accusative and dative objects', summary: 'Use case to show the role of nouns in a sentence.', explanation: 'The accusative usually marks a direct object, while the dative often marks the receiver. Learn the case with the verb and its article pattern.' },
    quiz: { prompt: 'Ich helfe ___ neuen Kollegin.', options: ['die', 'der', 'den'], correctAnswer: 'der', explanation: 'Helfen takes the dative, so die Kollegin becomes der Kollegin.' },
  },
  {
    slug: 'a2-perfekt-haben-sein',
    title: 'Talking about the past with Perfekt',
    summary: 'Choose haben or sein and build a past participle.',
    explanation: 'In everyday conversation, German often uses Perfekt for completed past events. Most verbs take haben. Movement or change-of-state verbs commonly take sein. Place the participle at the end of the clause.',
    grammarNotes: 'haben/sein is conjugated; the past participle usually goes at the end.',
    examples: [{ de: 'Wir haben gestern gekocht.', en: 'We cooked yesterday.' }, { de: 'Sie ist nach Hause gefahren.', en: 'She went home.' }],
    words: [
      { german: 'gestern', english: 'yesterday', gender: 'none', exampleDe: 'Gestern habe ich gearbeitet.', exampleEn: 'I worked yesterday.' },
      { german: 'fahren', english: 'to travel / drive', gender: 'none', exampleDe: 'Wir sind mit dem Zug gefahren.', exampleEn: 'We travelled by train.' },
      { german: 'kochen', english: 'to cook', gender: 'none', exampleDe: 'Er hat eine Suppe gekocht.', exampleEn: 'He cooked a soup.' },
    ],
    grammar: { slug: 'a2-perfekt-haben-sein', title: 'Perfekt with haben or sein', summary: 'Form the common spoken past tense.', explanation: 'Use haben with most verbs. Use sein with many verbs of movement from one place to another and verbs describing a change of state. The conjugated auxiliary comes second and the participle goes at the end.' },
    quiz: { prompt: 'Am Samstag ___ wir nach Hamburg gefahren.', options: ['haben', 'sind', 'seid'], correctAnswer: 'sind', explanation: 'Fahren describing travel to another place commonly uses sein in Perfekt.' },
  },
  {
    slug: 'a2-adjective-endings',
    title: 'Adjective endings after definite articles',
    summary: 'Add a small ending to adjectives before nouns.',
    explanation: 'An adjective before a noun changes its ending. After a definite article, the article usually shows gender and case, so the adjective often takes -e or -en. In the nominative, use der nette Mann, die nette Frau, and das nette Kind.',
    grammarNotes: 'Start with nominative and accusative patterns; learn one case at a time.',
    examples: [{ de: 'Die freundliche Lehrerin ist hier.', en: 'The friendly teacher is here.' }, { de: 'Ich sehe den kleinen Hund.', en: 'I see the small dog.' }],
    words: [
      { german: 'freundlich', english: 'friendly', gender: 'none', exampleDe: 'Der Nachbar ist freundlich.', exampleEn: 'The neighbor is friendly.' },
      { german: 'klein', english: 'small', gender: 'none', exampleDe: 'Das kleine Zimmer ist hell.', exampleEn: 'The small room is bright.' },
      { german: 'der Hund', english: 'dog', gender: 'der', plural: 'die Hunde', exampleDe: 'Der Hund schläft.', exampleEn: 'The dog is sleeping.' },
    ],
    grammar: { slug: 'a2-adjective-endings', title: 'Adjective endings after der-words', summary: 'Make adjectives agree with the noun they describe.', explanation: 'After der, die, or das, adjective endings depend on gender, case, and number. In nominative singular, the ending is usually -e; in many other common forms it is -en.' },
    quiz: { prompt: 'Ich sehe den ___ Hund.', options: ['kleine', 'kleinen', 'kleiner'], correctAnswer: 'kleinen', explanation: 'Den marks masculine accusative, and the adjective takes -en.' },
  },
  {
    slug: 'a2-word-order-subordinate-clauses',
    title: 'Word order with weil and dass',
    summary: 'Send the conjugated verb to the end of a subordinate clause.',
    explanation: 'After subordinating conjunctions such as weil (because) and dass (that), the conjugated verb moves to the end of that clause. If the subordinate clause comes first, the main clause verb still occupies the next position.',
    grammarNotes: 'Main clause: verb in position two. weil/dass clause: verb at the end.',
    examples: [{ de: 'Ich bleibe zu Hause, weil ich krank bin.', en: 'I am staying home because I am ill.' }, { de: 'Dass du heute kommst, freut mich.', en: 'I am glad that you are coming today.' }],
    words: [
      { german: 'weil', english: 'because', gender: 'none', exampleDe: 'Ich lerne, weil ich eine Prüfung habe.', exampleEn: 'I am studying because I have an exam.' },
      { german: 'dass', english: 'that', gender: 'none', exampleDe: 'Ich glaube, dass er heute arbeitet.', exampleEn: 'I think that he is working today.' },
      { german: 'krank', english: 'ill / sick', gender: 'none', exampleDe: 'Sie ist heute krank.', exampleEn: 'She is ill today.' },
    ],
    grammar: { slug: 'a2-subordinate-word-order', title: 'Verb-final word order with weil and dass', summary: 'Recognize subordinate clauses and their verb position.', explanation: 'Weil and dass introduce subordinate clauses. The conjugated verb moves to the clause-final position. A comma separates the subordinate clause from the main clause.' },
    quiz: { prompt: 'Ich weiß, dass du heute ___ .', options: ['arbeitest', 'du arbeitest', 'arbeiten'], correctAnswer: 'arbeitest', explanation: 'After dass, the conjugated verb goes to the end of its clause.' },
  },
  {
    slug: 'a2-two-way-prepositions',
    title: 'Two-way prepositions: location or direction',
    summary: 'Choose dative for location and accusative for destination.',
    explanation: 'Wechselpräpositionen such as in, an, auf, and unter can take accusative or dative. Use dative to say where something is (location), and accusative to say where it is going (direction or change of place).',
    grammarNotes: 'Wo? usually takes dative. Wohin? usually takes accusative.',
    examples: [{ de: 'Das Buch liegt auf dem Tisch.', en: 'The book is on the table.' }, { de: 'Ich lege das Buch auf den Tisch.', en: 'I put the book onto the table.' }],
    words: [
      { german: 'der Schrank', english: 'cupboard', gender: 'der', plural: 'die Schränke', exampleDe: 'Die Gläser stehen im Schrank.', exampleEn: 'The glasses are in the cupboard.' },
      { german: 'legen', english: 'to lay / put down', gender: 'none', exampleDe: 'Ich lege den Schlüssel auf den Tisch.', exampleEn: 'I put the key on the table.' },
      { german: 'liegen', english: 'to lie / be located', gender: 'none', exampleDe: 'Der Schlüssel liegt auf dem Tisch.', exampleEn: 'The key is on the table.' },
    ],
    grammar: { slug: 'a2-two-way-prepositions', title: 'Two-way prepositions', summary: 'Use accusative for a destination and dative for a location.', explanation: 'With in, an, auf, unter, über, vor, hinter, neben, zwischen, and über, ask wo? for a fixed location (dative) or wohin? for direction (accusative).' },
    quiz: { prompt: 'Die Tasche liegt ___ Stuhl. (location)', options: ['auf den', 'auf dem', 'auf der'], correctAnswer: 'auf dem', explanation: 'This describes a location (wo?), so use dative: auf dem Stuhl.' },
  },
  {
    slug: 'a2-comparative-superlative',
    title: 'Comparatives and superlatives',
    summary: 'Compare people and things with -er and am -sten.',
    explanation: 'Many short adjectives form the comparative with -er and the superlative with am -sten. Use als after a comparative to say than. A few common adjectives have irregular forms, such as gut, besser, am besten.',
    grammarNotes: 'Comparative: adjective + -er + als. Superlative: am + adjective + -sten.',
    examples: [{ de: 'Der Zug ist schneller als der Bus.', en: 'The train is faster than the bus.' }, { de: 'Heute ist es am wärmsten.', en: 'Today it is the warmest.' }],
    words: [
      { german: 'schnell', english: 'fast', gender: 'none', exampleDe: 'Der Zug ist schnell.', exampleEn: 'The train is fast.' },
      { german: 'besser', english: 'better', gender: 'none', exampleDe: 'Das Wetter ist heute besser.', exampleEn: 'The weather is better today.' },
      { german: 'teuer', english: 'expensive', gender: 'none', exampleDe: 'Das Hotel ist teuer.', exampleEn: 'The hotel is expensive.' },
    ],
    grammar: { slug: 'a2-comparatives', title: 'Comparative and superlative adjectives', summary: 'Compare things and describe the highest degree.', explanation: 'Most adjectives add -er for comparisons and use als. For a superlative predicate, use am before the adjective and -sten after it. Watch common irregular forms: gut–besser–am besten.' },
    quiz: { prompt: 'Der ICE ist ___ als der Regionalzug.', options: ['schnell', 'schneller', 'am schnellsten'], correctAnswer: 'schneller', explanation: 'A comparison with als uses the comparative form schneller.' },
  },
  {
    slug: 'a2-reflexive-verbs',
    title: 'Reflexive verbs in daily routines',
    summary: 'Use a reflexive pronoun when an action refers back to its subject.',
    explanation: 'Some German verbs are used with a reflexive pronoun. The pronoun changes with the subject: ich mich, du dich, er/sie sich, wir uns, ihr euch, sie/Sie sich. In a simple statement it usually follows the conjugated verb.',
    grammarNotes: 'sich anmelden: Ich melde mich an. Du meldest dich an.',
    examples: [{ de: 'Ich interessiere mich für Musik.', en: 'I am interested in music.' }, { de: 'Wir treffen uns um sechs.', en: 'We are meeting at six.' }],
    words: [
      { german: 'sich interessieren', english: 'to be interested', gender: 'none', exampleDe: 'Sie interessiert sich für Kunst.', exampleEn: 'She is interested in art.' },
      { german: 'sich treffen', english: 'to meet', gender: 'none', exampleDe: 'Wir treffen uns im Café.', exampleEn: 'We are meeting at the café.' },
      { german: 'die Freizeit', english: 'free time', gender: 'die', exampleDe: 'In meiner Freizeit lese ich gern.', exampleEn: 'In my free time I like reading.' },
    ],
    grammar: { slug: 'a2-reflexive-pronouns', title: 'Reflexive pronouns', summary: 'Match the reflexive pronoun to the subject.', explanation: 'Reflexive verbs use a pronoun referring to the subject. Memorize the pair with the verb, for example sich interessieren für and sich treffen mit.' },
    quiz: { prompt: 'Er freut ___ auf den Urlaub.', options: ['mich', 'sich', 'uns'], correctAnswer: 'sich', explanation: 'The reflexive pronoun for er is sich.' },
  },
  {
    slug: 'a2-modal-verbs-past',
    title: 'Modal verbs in the past',
    summary: 'Talk about what you could, had to, or wanted to do.',
    explanation: 'The simple past forms of modal verbs are common in conversation: können → konnte, müssen → musste, wollen → wollte, dürfen → durfte. With another verb, the infinitive goes to the end.',
    grammarNotes: 'Ich musste gestern lange arbeiten. Keep the main verb in the infinitive.',
    examples: [{ de: 'Wir konnten nicht kommen.', en: 'We could not come.' }, { de: 'Sie musste früh aufstehen.', en: 'She had to get up early.' }],
    words: [
      { german: 'können', english: 'can / be able to', gender: 'none', exampleDe: 'Ich kann heute kommen.', exampleEn: 'I can come today.' },
      { german: 'müssen', english: 'must / have to', gender: 'none', exampleDe: 'Du musst jetzt gehen.', exampleEn: 'You have to go now.' },
      { german: 'dürfen', english: 'may / be allowed to', gender: 'none', exampleDe: 'Hier darf man parken.', exampleEn: 'You may park here.' },
    ],
    grammar: { slug: 'a2-modal-verbs-past', title: 'Modal verbs in the simple past', summary: 'Use common past forms of modal verbs.', explanation: 'Modal verbs often use simple past in everyday speech. For a sentence with a second verb, conjugate the modal in position two and put the other verb as an infinitive at the end.' },
    quiz: { prompt: 'Letzte Woche ___ ich nicht trainieren.', options: ['kann', 'konnte', 'gekonnt'], correctAnswer: 'konnte', explanation: 'Konnte is the simple past form of können; the second verb stays infinitive.' },
  },
  {
    slug: 'a2-imperative-and-requests',
    title: 'Imperatives and polite requests',
    summary: 'Give simple instructions and make friendly requests.',
    explanation: 'Use the imperative to give instructions. The informal du form usually drops the pronoun and often ends in -e or no ending. For polite requests, use the formal Sie form and include Sie. Bitte softens the request.',
    grammarNotes: 'Komm bitte herein! / Kommen Sie bitte herein!',
    examples: [{ de: 'Öffne bitte das Fenster.', en: 'Please open the window.' }, { de: 'Warten Sie bitte einen Moment.', en: 'Please wait a moment.' }],
    words: [
      { german: 'öffnen', english: 'to open', gender: 'none', exampleDe: 'Öffnen Sie bitte die Tür.', exampleEn: 'Please open the door.' },
      { german: 'warten', english: 'to wait', gender: 'none', exampleDe: 'Warte bitte hier.', exampleEn: 'Please wait here.' },
      { german: 'die Tür', english: 'door', gender: 'die', plural: 'die Türen', exampleDe: 'Die Tür ist offen.', exampleEn: 'The door is open.' },
    ],
    grammar: { slug: 'a2-imperative', title: 'Imperatives and polite requests', summary: 'Ask someone to do something clearly and politely.', explanation: 'For du, use the verb stem (often with optional -e) and omit the pronoun. For Sie, use the infinitive followed by Sie. Adding bitte makes a request more polite.' },
    quiz: { prompt: 'Choose the polite instruction: “Please wait here.”', options: ['Warte hier.', 'Warten Sie bitte hier.', 'Sie wartet hier.'], correctAnswer: 'Warten Sie bitte hier.', explanation: 'A formal imperative uses infinitive + Sie.' },
  },
  {
    slug: 'a2-relative-clauses',
    title: 'Relative clauses in the nominative and accusative',
    summary: 'Add information about a person or thing with a relative clause.',
    explanation: 'A relative clause describes a noun and is separated by commas. The relative pronoun matches the noun’s gender and number; its case depends on its role inside the relative clause. The conjugated verb goes to the end.',
    grammarNotes: 'Der Mann, der dort wohnt, ist Arzt. Das Buch, das ich lese, ist spannend.',
    examples: [{ de: 'Das ist die Frau, die nebenan wohnt.', en: 'That is the woman who lives next door.' }, { de: 'Das ist der Film, den ich mag.', en: 'That is the film that I like.' }],
    words: [
      { german: 'die Nachbarin', english: 'female neighbor', gender: 'die', plural: 'die Nachbarinnen', exampleDe: 'Die Nachbarin, die hier wohnt, ist Ärztin.', exampleEn: 'The neighbor who lives here is a doctor.' },
      { german: 'spannend', english: 'exciting', gender: 'none', exampleDe: 'Das Buch ist spannend.', exampleEn: 'The book is exciting.' },
      { german: 'der Film', english: 'film', gender: 'der', plural: 'die Filme', exampleDe: 'Der Film beginnt um acht.', exampleEn: 'The film starts at eight.' },
    ],
    grammar: { slug: 'a2-relative-clauses', title: 'Relative clauses', summary: 'Join descriptions to a noun using a relative pronoun.', explanation: 'Relative pronouns agree with their antecedent in gender and number. Their case comes from their function inside the relative clause. Put the conjugated verb at the end and use commas around the clause.' },
    quiz: { prompt: 'Das ist der Film, ___ ich gestern gesehen habe.', options: ['der', 'den', 'dem'], correctAnswer: 'den', explanation: 'Film is masculine, and it is the accusative object of gesehen: den Film.' },
  },
];

export async function seedA2Content() {
  let [level] = await db.select().from(languageLevels).where(eq(languageLevels.code, 'A2')).limit(1);
  if (!level) {
    [level] = await db.insert(languageLevels).values({
      code: 'A2',
      name: 'Elementary',
      description: 'Build confidence with everyday conversations and essential grammar.',
      sortOrder: 2,
    }).returning();
  }

  let [course] = await db.select().from(courses).where(eq(courses.slug, 'german-everyday-a2')).limit(1);
  if (!course) {
    [course] = await db.insert(courses).values({
      levelId: level.id,
      slug: 'german-everyday-a2',
      title: 'Everyday German: A2',
      description: 'Ten structured lessons for practical A2 communication and grammar.',
      status: 'published',
      sortOrder: 1,
      estimatedMinutes: 180,
    }).returning();
  }

  let [module] = await db
    .select()
    .from(modules)
    .where(and(eq(modules.courseId, course.id), eq(modules.slug, 'a2-core-skills')))
    .limit(1);
  if (!module) {
    [module] = await db.insert(modules).values({
      courseId: course.id,
      slug: 'a2-core-skills',
      title: 'Core A2 skills',
      description: 'Practice everyday vocabulary, useful grammar, and short quizzes.',
      status: 'published',
      sortOrder: 1,
    }).returning();
  }

  for (const [index, item] of a2Lessons.entries()) {
    let [lesson] = await db.select().from(lessons).where(eq(lessons.slug, item.slug)).limit(1);
    if (!lesson) {
      [lesson] = await db.insert(lessons).values({
        moduleId: module.id,
        slug: item.slug,
        title: item.title,
        summary: item.summary,
        status: 'published',
        sortOrder: index + 1,
        estimatedMinutes: 18,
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
          plural: word.plural,
          tags: ['A2', item.slug],
          exampleDe: word.exampleDe,
          exampleEn: word.exampleEn,
        });
      }
    }

    let [topic] = await db.select().from(grammarTopics).where(eq(grammarTopics.slug, item.grammar.slug)).limit(1);
    if (!topic) {
      [topic] = await db.insert(grammarTopics).values({
        ...item.grammar,
        levelCode: 'A2',
        examples: item.examples,
        status: 'published',
        sortOrder: index + 1,
      }).returning();
    }

    const [existingExercise] = await db
      .select({ id: exercises.id })
      .from(exercises)
      .where(eq(exercises.title, item.title))
      .limit(1);
    if (!existingExercise) {
      const [exercise] = await db.insert(exercises).values({
        lessonId: lesson.id,
        grammarTopicId: topic.id,
        title: item.title,
        type: 'multiple_choice',
        instructions: `Practise: ${item.grammar.title}`,
        levelCode: 'A2',
        status: 'published',
        sortOrder: index + 1,
      }).returning();
      await db.insert(questions).values({
        exerciseId: exercise.id,
        ...item.quiz,
        sortOrder: 1,
      });
    }
  }
}
