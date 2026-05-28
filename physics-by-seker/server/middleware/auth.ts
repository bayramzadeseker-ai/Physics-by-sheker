import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'physics_by_seker_secret_key_2026';

export default defineEventHandler((event) => {
  const url = event.node.req.url || '';

  // Parse cookies and decode JWT for API requests
  if (url.startsWith('/api/')) {
    const token = getCookie(event, 'token');
    
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as { id: string; role: string };
        const user = db.findUserById(decoded.id);
        
        if (user) {
          event.context.user = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role
          };
        }
      } catch (err) {
        // Token invalid or expired, clear cookie dynamically on request
        deleteCookie(event, 'token');
      }
    }
  }
});
