import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import prisma from "@/lib/db";
import { validateAccessToken } from "@/lib/jwt";

export async function POST(req: Request) {
    try {
        const { fecha, montoTotal } = await req.json();

        if (!fecha || montoTotal === undefined || montoTotal === null) {
            return NextResponse.json(
                { message: "la fecha y el montoTotal son requeridos" },
                { status: 400 }
            );
        }

        const parsedFecha = new Date(fecha);
        if (Number.isNaN(parsedFecha.getTime())) {
            return NextResponse.json(
                { message: "la fecha no es valida" },
                { status: 400 }
            );
        }

        const parsedMonto = Number(montoTotal);
        if (Number.isNaN(parsedMonto) || parsedMonto <= 0) {
            return NextResponse.json(
                { message: "el montoTotal debe ser un numero mayor a 0" },
                { status: 400 }
            );
        }

        // El userId se obtiene desde la cookie accessToken para evitar enviarlo desde cliente.
        const cookieStore = await cookies();
        const token = cookieStore.get("accessToken")?.value;

        if (!token) {
            return NextResponse.json(
                { message: "No autorizado" },
                { status: 401 }
            );
        }

        const payload = await validateAccessToken(token);
        if (!payload?.id) {
            return NextResponse.json(
                { message: "Token invalido o expirado" },
                { status: 401 }
            );
        }

        // mapeo de paylaod al shecma actual
        const reserva = await prisma.reserva.create({
            data: {
                initTime: parsedFecha,
                endTime: parsedFecha,
                totalAmount: parsedMonto,
                userId: payload.id,
            },
        });

        return NextResponse.json(
            { message: "Reserva creada", reserva },
            { status: 201 }
        );
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Error inesperado";
        return NextResponse.json({ message }, { status: 500 });
    }
}
