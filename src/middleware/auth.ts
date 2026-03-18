import { authMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export default authMiddleware({
  publicRoutes: ['/', '/tools', '/tools/:id', '/sign-in', '/sign-up'],
  
  afterAuth(auth, req) {
    // 如果未登入，允許訪問公開路由
    if (!auth.userId && !auth.isPublicRoute) {
      return NextResponse.redirect(new URL('/sign-in', req.url));
    }

    // 管理員路由保護
    if (req.nextUrl.pathname.startsWith('/admin')) {
      const role = auth.sessionClaims?.metadata?.role;
      if (role !== 'admin') {
        return NextResponse.redirect(new URL('/', req.url));
      }
    }

    return NextResponse.next();
  },
});

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
};
