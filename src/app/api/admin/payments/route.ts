import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function POST(req: Request) {
    try {
        const { email, amount, idTransaccion, statusPago } = await req.json();

        // validacion de los comapos requeridos
        if (!email || !amount || !idTransaccion || !statusPago) {
            return NextResponse.json(
                { message: "Todos los campos son requeridos (email, amount, idTransaccion, statusPago)" },
                { status: 400 }
            );
        }

        // buscar el usuario ṕor su email para tener el id
        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase().trim() }
        });

        if (!user) {
            return NextResponse.json(
                { message: `No se encontró usuario con correo: ${email}` },
                { status: 404 }
            );
        }

        //buscar la primera reserva del usuario que no tenga pago regsitrado
        const reserva = await prisma.reserva.findFirst({
            where: {
                userId: user.id,
                pago: null // Solo reservas sin pago
            },
            include: { pago: true }
        });

        if (!reserva) {
            return NextResponse.json(
                { message: `No hay reservas pendientes de pago para ${email}` },
                { status: 404 }
            );
        }

        // validacion del monto
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) {
            return NextResponse.json(
                { message: "El monto debe ser un número válido mayor a 0" },
                { status: 400 }
            );
        }

        // validar que el idtransation sea unicopara evitar los registros duplicados
        const existingPago = await prisma.pago.findUnique({
            where: { idTransaccion }
        });
        if (existingPago) {
            return NextResponse.json(
                { message: `Ya existe un pago con ID de transacción: ${idTransaccion}` },
                { status: 400 }
            );
        }

        //creaion del pago asociado a la reserva encontrada
        const nuevoPago = await prisma.pago.create({
            data: {
                reservaId: reserva.id,
                amount: parsedAmount,
                idTransaccion: idTransaccion,
                status: statusPago,
            }
        });

        // si el pago se regsitro bien y su status fue aprobado se actualiza el estado de la reserva
        const reservaActualizada = await prisma.reserva.update({
            where: { id: reserva.id },
            data: { status: "CONFIRMADA" }
        });


        return NextResponse.json({
            message: `Pago registrado para ${user.email}. Reserva confirmada.`,
            pago: nuevoPago,
            reserva: reservaActualizada
        }, { status: 201 });
    } catch (error: any) {
        console.error("Error en registro de pago:", error);
        return NextResponse.json(
            { message: error.message || "Error inesperado al registrar el pago" },
            { status: 500 }
        );
    }
    
}