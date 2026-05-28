export default defineEventHandler(async (event) => {
  requireAdmin(event);

  const id = getRouterParam(event, 'id');
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'İstifadəçi ID tapılmadı.' });
  }

  const body = await readBody(event);
  const { role } = body || {};

  if (!role || !['admin', 'student'].includes(role)) {
    throw createError({ statusCode: 400, statusMessage: 'Yanlış rol seçimi.' });
  }

  const userToUpdate = db.findUserById(id);
  if (!userToUpdate) {
    throw createError({ statusCode: 404, statusMessage: 'İstifadəçi tapılmadı.' });
  }

  if (role === 'admin' && userToUpdate.email.toLowerCase() !== 'bayramzadeseker@gmail.com') {
    throw createError({ statusCode: 400, statusMessage: 'Yalnız bayramzadeseker@gmail.com istifadəçisi admin ola bilər.' });
  }

  const updatedUser = db.updateUserRole(id, role);
  if (!updatedUser) {
    throw createError({ statusCode: 500, statusMessage: 'Rolu yeniləmək mümkün olmadı.' });
  }

  return { message: 'İstifadəçinin rolu yeniləndi.', role: updatedUser.role };
});
