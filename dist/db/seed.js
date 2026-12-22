"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const drizzle_orm_1 = require("drizzle-orm");
const content_js_1 = require("./schema/content.js");
const index_js_1 = require("./index.js");
async function seed() {
    const connected = await (0, index_js_1.checkDatabaseConnection)();
    if (!connected) {
        throw new Error('Unable to connect to the database. Check DATABASE_URL.');
    }
    let [level] = await index_js_1.db.select().from(content_js_1.languageLevels).where((0, drizzle_orm_1.eq)(content_js_1.languageLevels.code, 'A1')).limit(1);
    if (!level) {
        [level] = await index_js_1.db.insert(content_js_1.languageLevels).values({
            code: 'A1',
            name: 'Beginner',
            description: 'Build a reliable foundation for everyday German.',
            sortOrder: 1,
        }).returning();
    }
    let [course] = await index_js_1.db.select().from(content_js_1.courses).where((0, drizzle_orm_1.eq)(content_js_1.courses.slug, 'german-foundations')).limit(1);
    if (!course) {
        [course] = await index_js_1.db.insert(content_js_1.courses).values({
            levelId: level.id,
            slug: 'german-foundations',
            title: 'German Foundations',
            description: 'Essential phrases, grammar, and vocabulary for everyday situations.',
            status: 'published',
            sortOrder: 1,
            estimatedMinutes: 90,
        }).returning();
    }
    let [module] = await index_js_1.db.select().from(content_js_1.modules).where((0, drizzle_orm_1.eq)(content_js_1.modules.slug, 'first-conversations')).limit(1);
    if (!module) {
        [module] = await index_js_1.db.insert(content_js_1.modules).values({
            courseId: course.id,
            slug: 'first-conversations',
            title: 'First Conversations',
            description: 'Introduce yourself and understand basic daily exchanges.',
            status: 'published',
            sortOrder: 1,
        }).returning();
    }
    let [lesson] = await index_js_1.db.select().from(content_js_1.lessons).where((0, drizzle_orm_1.eq)(content_js_1.lessons.slug, 'greetings-and-introductions')).limit(1);
    if (!lesson) {
        [lesson] = await index_js_1.db.insert(content_js_1.lessons).values({
            moduleId: module.id,
            slug: 'greetings-and-introductions',
            title: 'Greetings and introductions',
            summary: 'Learn to greet people and introduce yourself politely.',
            status: 'published',
            sortOrder: 1,
            estimatedMinutes: 15,
        }).returning();
    }
    const [existingContent] = await index_js_1.db.select({ id: content_js_1.lessonContent.id }).from(content_js_1.lessonContent).where((0, drizzle_orm_1.eq)(content_js_1.lessonContent.lessonId, lesson.id)).limit(1);
    if (!existingContent) {
        await index_js_1.db.insert(content_js_1.lessonContent).values({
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
        { german: 'Hallo', english: 'hello', gender: 'none', exampleDe: 'Hallo, wie geht es dir?', exampleEn: 'Hello, how are you?' },
        { german: 'Danke', english: 'thank you', gender: 'none', exampleDe: 'Danke, gut!', exampleEn: 'Thanks, good!' },
        { german: 'der Freund', english: 'friend (male)', gender: 'der', exampleDe: 'Das ist mein Freund.', exampleEn: 'This is my friend.' },
        { german: 'die Freundin', english: 'friend (female)', gender: 'die', exampleDe: 'Das ist meine Freundin.', exampleEn: 'This is my friend.' },
    ];
    for (const word of words) {
        const [existingWord] = await index_js_1.db.select({ id: content_js_1.vocabulary.id }).from(content_js_1.vocabulary).where((0, drizzle_orm_1.eq)(content_js_1.vocabulary.german, word.german)).limit(1);
        if (!existingWord) {
            await index_js_1.db.insert(content_js_1.vocabulary).values({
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
    const [existingTopic] = await index_js_1.db.select({ id: content_js_1.grammarTopics.id }).from(content_js_1.grammarTopics).where((0, drizzle_orm_1.eq)(content_js_1.grammarTopics.slug, 'personal-pronouns')).limit(1);
    if (!existingTopic) {
        await index_js_1.db.insert(content_js_1.grammarTopics).values({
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
    const [exercise] = await index_js_1.db.select().from(content_js_1.exercises).where((0, drizzle_orm_1.eq)(content_js_1.exercises.title, 'Greeting choices')).limit(1);
    let exerciseId = exercise?.id;
    if (!exerciseId) {
        const [created] = await index_js_1.db.insert(content_js_1.exercises).values({
            lessonId: lesson.id,
            title: 'Greeting choices',
            type: 'multiple_choice',
            instructions: 'Choose the best German greeting or phrase.',
            levelCode: 'A1',
            status: 'published',
            sortOrder: 1,
        }).returning();
        exerciseId = created.id;
        await index_js_1.db.insert(content_js_1.questions).values([
            { exerciseId, prompt: 'How do you say “Hello” in German?', options: ['Hallo', 'Tschüss', 'Bitte'], correctAnswer: 'Hallo', explanation: 'Hallo is a standard informal greeting.', sortOrder: 1 },
            { exerciseId, prompt: 'Which phrase means “Thank you”?', options: ['Danke', 'Guten Morgen', 'Entschuldigung'], correctAnswer: 'Danke', explanation: 'Danke means thank you.', sortOrder: 2 },
            { exerciseId, prompt: 'Which greeting is appropriate for an office meeting?', options: ['Guten Tag', 'Ciao', 'Bis später'], correctAnswer: 'Guten Tag', explanation: 'Guten Tag is a polite daytime greeting.', sortOrder: 3 },
        ]);
    }
    await index_js_1.db.insert(content_js_1.conversationScenarios).values({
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
    await index_js_1.pool.end();
});
//# sourceMappingURL=seed.js.map