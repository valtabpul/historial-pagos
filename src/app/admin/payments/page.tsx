"use client";
import { useState } from "react";
import LogoutButton from "@/components/ui/Logout";

export default function AdminPaymentCreator() {
    // El estado del formulario para enviarlo al endpoint de pagos del admin
    const [form, setForm] = useState({ email: "", amount: "", idTransaccion: "", statusPago: "APROBADO" });
    // El loading va a desactivar el boton mientras se espera la respuesta dle backend 
    const [loading, setLoading] = useState(false);
    // message controla el feedback visual al usuario sobre el resultado que de su acción
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState<"success" | "error">("success");

    //funcion que s eejecuta cuando se envia le formulario,para enviar lod datos al backend y obtener la respuesta
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        // Envia datos del formulario al backend para crear el pago.
        const res = await fetch("/api/admin/payments", {
            method: "POST",
            body: JSON.stringify(form),
            headers: { "Content-Type": "application/json" }
        });

        const data = await res.json().catch(() => null);

        if (res.ok) {
            // Cuando el backend responda ok se mostrara mensajae de exito
            setMessageType("success");
            setMessage(data?.message || "✓ Pago con éxito");
            setForm({ email: "", amount: "", idTransaccion: "", statusPago: "APROBADO" });
        } else {
            // si saca error va a devolver el mensaje de error que va neviar el backend
            setMessageType("error");
            setMessage(data?.message || "Error al registrar el pago");
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Registrar Pago</h1>
                    <LogoutButton />
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* validar el correo del usuario que va a recibir el pago */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                            Correo del Usuario
                        </label>
                        <input
                            type="email"
                            placeholder="usuario@example.com"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-blue-500"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            required
                        />
                    </div>

                    {/* el monto del comprobante de pago*/}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                            Monto ($)
                        </label>
                        <input
                            type="number"
                            placeholder="150.00"
                            step="0.01"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-blue-500"
                            value={form.amount}
                            onChange={(e) => setForm({ ...form, amount: e.target.value })}
                            required
                        />
                    </div>

                    {/* identifiacdor de transacción */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                            ID de Transacción
                        </label>
                        <input
                            type="text"
                            placeholder="TX-2026-001"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-blue-500"
                            value={form.idTransaccion}
                            onChange={(e) => setForm({ ...form, idTransaccion: e.target.value })}
                            required
                        />
                    </div>

                    {/* Estado el que se registrara el pago */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                            Estado
                        </label>
                        <select
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-blue-500"
                            value={form.statusPago}
                            onChange={(e) => setForm({ ...form, statusPago: e.target.value })}
                        >
                            <option value="APROBADO">Aprobado</option>
                            <option value="PENDIENTE">Pendiente</option>
                            <option value="RECHAZADO">Rechazado</option>
                        </select>
                    </div>

                    {/* mensaje de error o exito enviado por el backend */}
                    {message && (
                        <div
                            className={`p-3 rounded-lg text-sm font-semibold ${
                                messageType === "success"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-red-100 text-red-700"
                            }`}
                        >
                            {message}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
                    >
                        {loading ? "Procesando..." : "Crear Pago"}
                    </button>
                </form>
            </div>
        </div>
    );
}