import { registerUser } from "@/services/registerUser";
import { NextResponse } from "next/server";


export async function POST(req: Request) {
    try {
        const { email, password, name, nombre } = await req.json();
        if (!email || !password) {
            return NextResponse.json(
                { message: "Email y password requeridos" },
                { status: 400 }
            );
        }

        await registerUser({ email, password, name: name ?? nombre ?? undefined });
        return NextResponse.json(
            { message: "Registrado" },
            { status: 201 }
        );

    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Error inesperado";

        const statusCode = message.includes("existente") ? 409 : 500;

        return NextResponse.json(
            { message },
            { status: statusCode }
        );
    }
}