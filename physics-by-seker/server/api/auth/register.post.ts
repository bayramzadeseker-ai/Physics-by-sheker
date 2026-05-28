import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { username, email, password } = body || {};

  if (!username || !email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Bütün xanaları doldurun.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'Düzgün email ünvanı daxil edin.' });
  }

  if (password.length < 6) {
    throw createError({ statusCode: 400, statusMessage: 'Şifrə ən azı 6 simvoldan ibarət olmalıdır.' });
  }

  const existingUser = db.findUserByEmail(email);
  if (existingUser) {
    throw createError({ statusCode: 400, statusMessage: 'Bu email ilə qeydiyyatdan keçmiş istifadəçi artıq mövcuddur.' });
  }

  const users = db.getUsers();
  const existingUsername = users.find(u => u.username.toLowerCase() === username.toLowerCase());
  if (existingUsername) {
    throw createError({ statusCode: 400, statusMessage: 'Bu istifadəçi adı artıq götürülüb.' });
  }

  // Only bayramzadeseker@gmail.com is allowed to register as admin, all others are student
  const role = email.toLowerCase() === 'bayramzadeseker@gmail.com' ? 'admin' : 'student';

  const hashedPassword = bcrypt.hashSync(password, 10);

  const newUser = db.createUser({
    username,
    email,
    password: hashedPassword,
    role
  });

  const token = jwt.sign({ id: newUser.id, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });

  setCookie(event, 'token', token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
    path: '/'
  });

  return {
    message: 'Qeydiyyat uğurla tamamlandı.',
    user: {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role
    }
  };
});
