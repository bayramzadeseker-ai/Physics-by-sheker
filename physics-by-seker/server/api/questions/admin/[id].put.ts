export default defineEventHandler(async (event) => {
  requireAdmin(event);

  const id = getRouterParam(event, 'id');
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Sual ID tapılmadı.' });
  }

  const body = await readBody(event);
  const { topicId, text, options, correctIndex, explanation } = body || {};

  if (!topicId || !text || !options || correctIndex === undefined) {
    throw createError({ statusCode: 400, statusMessage: 'Bütün məlumatları (mövzu, sual, variantlar, düzgün cavab) daxil edin.' });
  }

  if (!Array.isArray(options) || options.length !== 4) {
    throw createError({ statusCode: 400, statusMessage: 'Variantlar tam olaraq 4 dənə olmalıdır.' });
  }

  const updated = db.updateQuestion(id, {
    topicId,
    text,
    options,
    correctIndex,
    explanation
  });

  if (!updated) {
    throw createError({ statusCode: 404, statusMessage: 'Sual tapılmadı.' });
  }

  return { message: 'Sualı uğurla yenilədiniz.', question: updated };
});
