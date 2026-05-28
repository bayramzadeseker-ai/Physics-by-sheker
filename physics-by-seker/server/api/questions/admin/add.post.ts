export default defineEventHandler(async (event) => {
  requireAdmin(event);

  const body = await readBody(event);
  const { topicId, text, options, correctIndex, explanation } = body || {};

  if (!topicId || !text || !options || correctIndex === undefined) {
    throw createError({ statusCode: 400, statusMessage: 'Bütün məlumatları (mövzu, sual, variantlar, düzgün cavab) daxil edin.' });
  }

  if (!Array.isArray(options) || options.length !== 4) {
    throw createError({ statusCode: 400, statusMessage: 'Variantlar tam olaraq 4 dənə olmalıdır.' });
  }

  try {
    const newQuestion = db.createQuestion({
      topicId,
      text,
      options,
      correctIndex,
      explanation
    });
    return { message: 'Sual uğurla əlavə edildi.', question: newQuestion };
  } catch (err) {
    throw createError({ statusCode: 500, statusMessage: 'Sual əlavə edilərkən xəta baş verdi.' });
  }
});
