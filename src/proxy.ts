import { NextRequest, NextResponse } from 'next/server';
import { validateAccessToken } from './lib/jwt';

export async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;
    const method = req.method;

    // El token de acceso viaja en cookie httpOnly y se valida en cada ruta protegida.
    const token = req.cookies.get('accessToken')?.value;

    if (!token) {
        // Redirige a login si no hay token
        if (pathname.startsWith('/dashboard') || pathname.startsWith('/admin')) {
            return NextResponse.redirect(new URL('/login', req.url));
        }
        return NextResponse.json({ message: 'No autorizado' }, { status: 401 });
    }

    const user = await validateAccessToken(token);
    if (!user) {
        // Redirige a login si el token es inválido
        if (pathname.startsWith('/dashboard') || pathname.startsWith('/admin')) {
            return NextResponse.redirect(new URL('/login', req.url));
        }
        return NextResponse.json({ message: 'Sesión expirada' }, { status: 401 });
    }

    // Proteger rutas de página por rol
    if (pathname.startsWith('/dashboard')) {
        // Dashboard es solo para usuarios normales
        if (user.role === 'ADMIN') {
            return NextResponse.redirect(new URL('/admin/payments', req.url));
        }
    }

    if (pathname.startsWith('/admin')) {
        // Admin es solo para administradores
        if (user.role !== 'ADMIN') {
            return NextResponse.redirect(new URL('/dashboard', req.url));
        }
    }

    // Reglas de escritura para APIs especificas.
    const isWriteAction = ['POST', 'PUT', 'DELETE'].includes(method);

    if (pathname.startsWith('/api/agents')) {
        if (isWriteAction && user.role !== 'ADMIN') {
            return NextResponse.json({ message: 'Acceso restringido a administradores' }, { status: 403 });
        }
    }

    const requestHeaders = new Headers(req.headers);
    // Estos headers permiten identificar usuario/rol dentro de APIs internas.
    requestHeaders.set('x-user-id', user.id.toString());
    requestHeaders.set('x-user-role', user.role);

    return NextResponse.next({
        request: { headers: requestHeaders },
    });
}

export const config = {
    matcher: ['/api/agents/:path*', '/api/admin/:path*', '/api/user/:path*', '/dashboard/:path*', '/admin/:path*'],
};