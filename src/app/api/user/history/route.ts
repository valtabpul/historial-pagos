import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET(req: Request) {
    try {
        const userId = req.headers.get("x-user-id");

        if (!userId) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 });
        }

        const historial = await prisma.reserva.findMany({
            where: { userId: userId },
            include: {
                pago: true // Traemos la info de la tabla Pago relacionada
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return NextResponse.json(historial);
    } catch (error) {
        return NextResponse.json({ error: "Error al obtener historial" }, { status: 500 });
    }
}