export default defineEventHandler((event) => {
  const topicId = getRouterParam(event, 'topicId');
  if (!topicId) {
    throw createError({ statusCode: 400, statusMessage: 'Mövzu ID tapılmadı.' });
  }

  const questions = db.getQuestionsByTopic(topicId);
  return questions.map(q => ({
    id: q.id,
    topicId: q.topicId,
    text: q.text,
    options: q.options
  }));
});
