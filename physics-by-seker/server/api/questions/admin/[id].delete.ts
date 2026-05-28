export default defineEventHandler((event) => {
  requireAdmin(event);

  const id = getRouterParam(event, 'id');
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Sual ID tapılmadı.' });
  }

  const success = db.deleteQuestion(id);
  if (!success) {
    throw createError({ statusCode: 404, statusMessage: 'Sual tapılmadı.' });
  }

  return { message: 'Sual uğurla silindi.' };
});
