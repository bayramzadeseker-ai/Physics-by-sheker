import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { email, password } = body || {};

  if (!email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Email və şifrəni daxil edin.' });
  }

  const user = db.findUserByEmail(email);
  if (!user) {
    throw createError({ statusCode: 400, statusMessage: 'E-poçt ünvanı və ya şifrə yanlışdır.' });
  }

  const isPasswordValid = bcrypt.compareSync(password, user.password);
  if (!isPasswordValid) {
    throw createError({ statusCode: 400, statusMessage: 'E-poçt ünvanı və ya şifrə yanlışdır.' });
  }

  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

  setCookie(event, 'token', token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
    path: '/'
  });

  return {
    message: 'Giriş uğurla icra olundu.',
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    }
  };
});
