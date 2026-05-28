export default defineEventHandler((event) => {
  requireAdmin(event);

  const questions = db.getQuestions();
  const topics = db.getTopics();

  const topicMap: Record<string, string> = {};
  topics.forEach(t => {
    topicMap[t.id] = t.title;
  });

  return questions.map(q => ({
    ...q,
    topicTitle: topicMap[q.topicId] || q.topicId
  }));
});
