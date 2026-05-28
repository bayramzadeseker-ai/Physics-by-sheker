export default defineEventHandler((event) => {
  requireAdmin(event);

  const id = getRouterParam(event, 'id');
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Mövzu ID tapılmadı.' });
  }

  const success = db.deleteTopic(id);
  if (!success) {
    throw createError({ statusCode: 404, statusMessage: 'Mövzu tapılmadı.' });
  }

  return { message: 'Mövzu və ona aid suallar uğurla silindi.' };
});
