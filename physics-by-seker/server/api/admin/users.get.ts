export default defineEventHandler((event) => {
  requireAdmin(event);

  const users = db.getUsers();
  return users.map(u => ({
    id: u.id,
    username: u.username,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt
  }));
});
