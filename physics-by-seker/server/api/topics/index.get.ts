export default defineEventHandler(() => {
  const topics = db.getTopics();
  return topics.map(t => ({
    id: t.id,
    title: t.title,
    description: t.description
  }));
});
