export default defineEventHandler(async (event) => {
  requireAdmin(event);

  const body = await readBody(event);
  const { totalQuestions, durationMinutes, passingScore } = body || {};

  if (totalQuestions === undefined || durationMinutes === undefined || passingScore === undefined) {
    throw createError({ statusCode: 400, statusMessage: 'Bütün parametrləri daxil edin.' });
  }

  const updatedConfig = db.saveExamConfig({
    totalQuestions: parseInt(totalQuestions, 10),
    durationMinutes: parseInt(durationMinutes, 10),
    passingScore: parseInt(passingScore, 10)
  });

  return { message: 'İmtahan parametrləri uğurla yeniləndi.', config: updatedConfig };
});
