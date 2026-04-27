import { NextResponse } from "next/server";

export async function POST() {
    const res = NextResponse.json({ message: "Sesión cerrada" });

    // eliminar el accces token que revisa le guardian el Middleware
    res.cookies.set("accessToken", "", {
        httpOnly: true,
        path: "/",
        expires: new Date(0) // Fecha en el pasado para que el navegador lo borre
    });

    // elimminar el refresh token para que no se pueda usar para generar nuevos access token
    res.cookies.set("refreshToken", "", {
        httpOnly: true,
        path: "/",
        expires: new Date(0)
    });

    return res;
}