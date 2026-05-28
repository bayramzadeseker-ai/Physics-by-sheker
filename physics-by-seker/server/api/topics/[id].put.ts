export default defineEventHandler(async (event) => {
  requireAdmin(event);

  const id = getRouterParam(event, 'id');
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Mövzu ID tapılmadı.' });
  }

  const body = await readBody(event);
  const { title, description, content, examples } = body || {};

  if (!title || !content) {
    throw createError({ statusCode: 400, statusMessage: 'Mövzu başlığı və izahı mütləqdir.' });
  }

  const updated = db.updateTopic(id, { title, description, content, examples });
  if (!updated) {
    throw createError({ statusCode: 404, statusMessage: 'Mövzu tapılmadı.' });
  }

  return { message: 'Mövzu uğurla yeniləndi.', topic: updated };
});
