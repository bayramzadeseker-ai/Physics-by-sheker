export default defineEventHandler((event) => {
  requireAdmin(event);
  return db.getExamConfig();
});
