import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

const PUBLIC_PATHS = ['/login', '/api/auth'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));
  if (isPublic) return NextResponse.next();

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Legacy redirects
  if (pathname === '/admin/ui') {
    return NextResponse.redirect(new URL('/admin/settings/ui', request.url));
  }

  // Dashboard role routing
  const role = token.role as string;
  if (pathname === '/dashboard') {
    if (role === 'admin') return NextResponse.redirect(new URL('/admin/companies', request.url));
    if (role === 'dokter') return NextResponse.redirect(new URL('/doctor/patients', request.url));
    if (role === 'management') return NextResponse.redirect(new URL('/management/reports', request.url));
  }

  // Role protection (admin has access to all portal sections)
  if (pathname.startsWith('/admin') && role !== 'admin') {
    return new NextResponse('Forbidden', { status: 403 });
  }
  if (pathname.startsWith('/doctor') && role !== 'dokter' && role !== 'admin') {
    return new NextResponse('Forbidden', { status: 403 });
  }
  if (pathname.startsWith('/management') && role !== 'management' && role !== 'admin') {
    return new NextResponse('Forbidden', { status: 403 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
