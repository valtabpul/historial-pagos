import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function POST(req: Request) {
    try {
        //obtener el id del header que vino del middleware de autentiación
        const userId = req.headers.get("x-user-id");

        // validacion de seguridad
        if (!userId) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 });
        }

        const { name, description, type, config } = await req.json();

        // creacion del agente con los datos recibidos y el userId del header
        const agent = await prisma.agent.create({
            data: {
                name,
                description,
                userId: userId, 
                isPublic: true,
                type,
                config
            }
        });

        return NextResponse.json({ success: true, agent }, { status: 201 });
    } catch (error) {
        console.error("Error Prisma:", error); // Esto te ayuda a ver qué falló en la terminal
        return NextResponse.json({ error: "Error al persistir agente" }, { status: 500 });
    }
}