export type Reserva = {
    id: string;
    createdAt: string;
    totalAmount: number;
    status: "PENDIENTE" | "CONFIRMADA" | "CANCELADA";
    pago?: {
        idTransaccion?: string;
        status?: "PENDIENTE" | "APROBADO" | "RECHAZADO";
    } | null;
};