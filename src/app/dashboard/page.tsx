"use client";
import { useEffect, useState } from "react";
import { Reserva } from "@/types/reserva";
import LogoutButton from "@/components/ui/Logout";
import ReservaForm from "@/components/ui/ReservaForm";

export default function HistoryPage() {
    const [history, setHistory] = useState<Reserva[]>([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    // carga historial inicial y tambien se reutiliza despues de crear reserva
    const loadHistory = () => {
        setLoading(true);
        setError("");

        fetch("/api/user/history")
            .then(async (res) => {
                const data = await res.json().catch(() => null);

                if (!res.ok) {
                    setError(data?.error ?? "No se pudo cargar el historial");
                    setHistory([]);
                    return;
                }

                setHistory(Array.isArray(data) ? data : []);
            })
            .catch(() => {
                setError("No se pudo cargar el historial");
                setHistory([]);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        // primera carga para entrar al dashoard
        loadHistory();
    }, []);

    return (
        <div
            className="min-h-screen px-4 py-8 sm:px-8"
            style={{
                background:
                    "radial-gradient(circle at 15% 20%, #e0f2fe 0%, #f8fafc 40%, #eef2ff 100%)",
                fontFamily: "'Nunito', 'Trebuchet MS', sans-serif",
            }}
        >
            <div className="mx-auto max-w-5xl rounded-2xl border border-sky-100 bg-white/90 p-6 shadow-lg backdrop-blur sm:p-8">
                <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold tracking-wide text-sky-600">TU RESUMEN</p>
                        <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
                            Historial de Reservas y Pagos
                        </h1>
                    </div>
                    <LogoutButton />
                </div>

                <ReservaForm onCreated={loadHistory} />

                {error && (
                    <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                        {error}
                    </p>
                )}

                <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
                    <table className="w-full border-collapse bg-white text-left text-sm text-slate-700">
                        <thead className="bg-slate-100 text-slate-700">
                        <tr>
                            <th className="p-4 border">Fecha Reserva</th>
                            <th className="p-4 border">Monto Total</th>
                            <th className="p-4 border">Estado Reserva</th>
                            <th className="p-4 border">ID Transacción</th>
                            <th className="p-4 border">Estado Pago</th>
                            <th className="p-4 border">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && (
                            <tr>
                                <td colSpan={6} className="p-6 text-center text-slate-500">
                                    Cargando historial...
                                </td>
                            </tr>
                        )}

                        {!loading && history.length === 0 && !error && (
                            <tr>
                                <td colSpan={6} className="p-6 text-center text-slate-500">
                                    Aun no tienes reservas registradas.
                                </td>
                            </tr>
                        )}

                        {!loading &&
                            history.map((reserva) => (
                            <tr key={reserva.id} className="border-b transition hover:bg-sky-50/60">
                                <td className="p-4">{new Date(reserva.createdAt).toLocaleDateString()}</td>
                                <td className="p-4 font-bold text-slate-900">${reserva.totalAmount}</td>
                                <td className="p-4 text-xs uppercase">
                                    <span
                                        className={`rounded-full px-2.5 py-1 font-semibold ${
                                            reserva.status === "CONFIRMADA"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : reserva.status === "CANCELADA"
                                                    ? "bg-rose-100 text-rose-700"
                                                    : "bg-amber-100 text-amber-700"
                                        }`}
                                    >
                                        {reserva.status}
                                    </span>
                                </td>
                                <td className="p-4 text-sm text-slate-500">
                                    {reserva.pago?.idTransaccion || "N/A"}
                                </td>
                                <td className="p-4 text-xs font-bold uppercase">
                                    {reserva.pago?.status || "SIN PAGO"}
                                </td>
                                <td className="p-4 text-center">
                                    {reserva.pago?.status && (
                                        <button
                                            onClick={() => {
                                                const element = document.createElement("a");
                                                element.href = `data:text/plain;charset=utf-8,Recibo de Pago%0A%0AReserva ID: ${reserva.id}%0AMonto: $${reserva.totalAmount}%0AID Transacción: ${reserva.pago?.idTransaccion}%0AEstado: ${reserva.pago?.status}%0AFecha: ${new Date(reserva.createdAt).toLocaleDateString()}`;
                                                element.setAttribute("download", `pago_${reserva.id}.txt`);
                                                document.body.appendChild(element);
                                                element.click();
                                                document.body.removeChild(element);
                                            }}
                                            className="rounded-lg bg-sky-100 px-2.5 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-200"
                                        >
                                            Descargar
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="mt-6 flex justify-center">
                <button
                    className="rounded-xl bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700"
                    onClick={() => window.print()}
                >
                    Descargar Reporte General PDF
                </button>
            </div>
            </div>
        </div>
    );
}