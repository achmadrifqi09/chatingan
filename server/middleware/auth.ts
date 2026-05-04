export default defineEventHandler(async (event) => {
  const url = getRequestURL(event);
  const path = url.pathname;

  // Protect /api/categories, /api/agents, /api/knowledge-base, /api/dashboard
  const protectedPaths = [
    '/api/categories',
    '/api/agents',
    '/api/knowledge-base',
    '/api/dashboard',
    '/api/users',
    '/api/admin',
  ];

  const isProtected = protectedPaths.some(p => path.startsWith(p));

  if (isProtected) {
    const token = getCookie(event, 'auth_token');
    if (!token) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized',
      });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Invalid or expired token',
      });
    }

    // Add user info to context for use in handlers
    event.context.auth = {
      userId: payload.id as string,
      tenantId: payload.tenantId as string,
      role: payload.role as string,
    };
  }
});
