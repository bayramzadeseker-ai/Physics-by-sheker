export default defineEventHandler(() => {
  const allQuestions = db.getQuestions();
  const config = db.getExamConfig();

  if (allQuestions.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'İmtahan üçün heç bir sual tapılmadı.' });
  }

  // Shuffle and pick configured number of questions (or less if DB is small)
  const shuffled = [...allQuestions].sort(() => 0.5 - Math.random());
  const selectedCount = Math.min(config.totalQuestions, shuffled.length);
  const selected = shuffled.slice(0, selectedCount);

  return selected.map(q => ({
    id: q.id,
    topicId: q.topicId,
    text: q.text,
    options: q.options
  }));
});
