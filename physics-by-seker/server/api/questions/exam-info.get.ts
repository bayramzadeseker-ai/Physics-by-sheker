export default defineEventHandler(() => {
  const config = db.getExamConfig();
  return {
    durationMinutes: config.durationMinutes,
    totalQuestions: config.totalQuestions
  };
});
