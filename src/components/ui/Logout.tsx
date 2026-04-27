import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    // Pedimos al backend que borre las cookies de sesión.
    await fetch("/api/auth/logout", { method: "POST" });

    // También limpiamos los datos guardados localmente en el navegador.
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    // Volvemos al login para cerrar completamente la sesión visualmente.
    router.push("/login");
  };

  return (
    <button onClick={handleLogout} className="px-4 py-2 bg-red-600 text-white rounded">
      Cerrar sesión
    </button>
  );
}