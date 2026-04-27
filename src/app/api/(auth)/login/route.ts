import { NextResponse } from "next/server";
import { LoginUser } from "@/services/loginUser";

//POST para el amnejo del login y devuelve los tokens en cookies httpOnly
export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();
        
        if (!email || !password) {
            return NextResponse.json({ message: "Campos requeridos" }, { status: 400 });
        }

        const authData = await LoginUser({ email, password });

        const res = NextResponse.json({
            message: "Login correcto",
            user: authData.user
        });

        // se guarda el acces token el que revisara el Middleware
        res.cookies.set("accessToken", authData.accessToken, {
            httpOnly: true,
            path: "/",
            maxAge: 60 * 15, // 15 minutos (o lo que hayas puesto en tu jwt.ts)
            sameSite: 'lax',
        });

        // se guarda el refresh token el que se usara para refrescar elaccess token
        res.cookies.set("refreshToken", authData.refreshToken, {
            httpOnly: true,
            path: "/",
            maxAge: 60 * 60 * 24 * 7, // 7 días
            sameSite: 'lax',
        });

        return res;

    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Error inesperado";
        const isAuthError =
            message === "Usuario no encontrado" ||
            message === "Contraseña incorrecta";

        return NextResponse.json({ message }, { status: isAuthError ? 401 : 500 });
    }
}