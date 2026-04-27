import { Html } from "next/document";
import nodemailer from "nodemailer";

//configuracion que es el moto de envio de correos
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

//funicon para el envio del correo
export const sendEmail = async (sendEmail: string, clientName: string, amount: number) =>{
  const mailOptions = {
    from: `"appReserva"<${process.env.EMAIL_USER}>`,
    to: sendEmail,
    subject: 'Pago confirmado - tu reserva esta lista',
    html: `
      <div style="font-family: sans-serif; color: #333;">
        <h2>¡Hola, ${clientName}!</h2>
        <p>Te confirmamos que hemos recibido tu pago por un valor de:</p>
        <h1 style="color: #059669;">$${amount}</h1>
        <p>Tu reserva ahora está en estado <strong>CONFIRMADA</strong>.</p>
        <p>Ya puedes ingresar a tu panel para descargar tu recibo en PDF.</p>
        <hr />
        <p style="font-size: 0.8rem; color: #666;">Este es un correo automático, por favor no respondas.</p>
      </div>
    `,
  };
  try{
    await transporter.sendMail(mailOptions);
    alert("Correo enviado con exito");
  } catch (error) {
    console.error("Error al enviar el correo:", error);
    alert("Error al enviar el correo");
    throw new Error("No se logro enviar el correo");
  }
}