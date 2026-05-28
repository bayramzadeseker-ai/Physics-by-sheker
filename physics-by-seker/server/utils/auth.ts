import { H3Event } from 'h3';

export const JWT_SECRET = process.env.JWT_SECRET || 'physics_by_seker_secret_key_2026';

export function requireAuth(event: H3Event) {
  const user = event.context.user;
  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Giriş edilməyib. Zəhmət olmasa giriş edin.'
    });
  }
  return user;
}

export function requireAdmin(event: H3Event) {
  const user = event.context.user;
  if (!user || user.role !== 'admin') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Bu əməliyyat üçün admin səlahiyyəti lazımdır.'
    });
  }
  return user;
}
