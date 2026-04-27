"use client";

import { useState } from "react";

type ReservaFormProps = {
    onCreated?: () => void;
};

export default function ReservaForm({ onCreated }: ReservaFormProps) {
    const [fecha, setFecha] = useState("");
    const [montoTotal, setMontoTotal] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");
        setError("");

        // API protegida: toma userId desde cookie en backend.
        const res = await fetch("/api/reservas", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                fecha,
                montoTotal: Number(montoTotal),
            }),
        });

        const data = await res.json().catch(() => null);

        if (!res.ok) {
            setError(data?.message ?? "No se pudo crear la reserva");
            setLoading(false);
            return;
        }

        setMessage("Reserva creada correctamente");
        setFecha("");
        setMontoTotal("");
        setLoading(false);
        // Notifica al padre para refrescar tabla de historial.
        onCreated?.();
    };

    return (
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold text-slate-800">Crear Reserva</h2>
            <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-3 sm:items-end">
                <div className="sm:col-span-1">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Fecha</label>
                    <input
                        type="datetime-local"
                        value={fecha}
                        onChange={(e) => setFecha(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                        required
                    />
                </div>

                <div className="sm:col-span-1">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Monto Total</label>
                    <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={montoTotal}
                        onChange={(e) => setMontoTotal(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                        placeholder="150.00"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="rounded-lg bg-sky-600 px-4 py-2 text-white hover:bg-sky-700 disabled:opacity-50"
                >
                    {loading ? "Guardando..." : "Crear"}
                </button>
            </form>

            {message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}
            {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}
        </div>
    );
}
