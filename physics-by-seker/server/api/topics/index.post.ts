export default defineEventHandler(async (event) => {
  requireAdmin(event);

  const body = await readBody(event);
  const { title, description, content, examples } = body || {};

  if (!title || !content) {
    throw createError({ statusCode: 400, statusMessage: 'Mövzu başlığı və izahı mütləqdir.' });
  }

  try {
    const newTopic = db.createTopic({
      title,
      description,
      content,
      examples: examples || []
    });
    return { message: 'Mövzu uğurla əlavə edildi.', topic: newTopic };
  } catch (err) {
    throw createError({ statusCode: 500, statusMessage: 'Mövzu əlavə edilərkən xəta baş verdi.' });
  }
});
