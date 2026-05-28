export default defineEventHandler((event) => {
  deleteCookie(event, 'token', { path: '/' });
  return { message: 'Çıxış edildi.' };
});
