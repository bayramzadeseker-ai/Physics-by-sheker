export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id');
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Mövzu ID tapılmadı.' });
  }

  const topic = db.getTopicById(id);
  if (!topic) {
    throw createError({ statusCode: 404, statusMessage: 'Mövzu tapılmadı.' });
  }

  return topic;
});
