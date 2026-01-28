const functions = require("firebase-functions");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

admin.initializeApp();

// Configura tu correo
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "ermereregildo@gmail.com",
    pass: "fzon chmd xabu coth",
  },
});

// Convierte "03:00 PM" → "15:00:00"
function convertirHora(horaStr) {
  const [hora, minuto] = horaStr.split(":");
  const esPM = horaStr.toLowerCase().includes("pm");
  let h = parseInt(hora);
  if (esPM && h < 12) h += 12;
  if (!esPM && h === 12) h = 0;
  return `${h.toString().padStart(2, "0")}:${minuto.split(" ")[0]}:00`;
}

// Función programada cada hora
exports.notificarCitas = functions.pubsub.schedule("every 1 hours").onRun(async () => {
  const ahora = new Date();
  const en24h = new Date(ahora.getTime() + 24 * 60 * 60 * 1000);

  const citasRef = admin.firestore().collection("citas");
  const snapshot = await citasRef.get();

  snapshot.forEach(doc => {
    const cita = doc.data();

    const fechaCita = new Date(`${cita.fecha}T${convertirHora(cita.hora)}`);

    if (fechaCita >= ahora && fechaCita <= en24h) {
      const mailOptions = {
        from: "TU_CORREO@gmail.com",
        to: cita.pacienteEmail,
        subject: "Recordatorio de cita médica",
        text: `Hola, tienes una cita médica con ${cita.doctor} (${cita.especialidad}) el ${cita.fecha} a las ${cita.hora}.`,
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error("Error al enviar correo:", error);
        } else {
          console.log("Correo enviado:", info.response);
        }
      });
    }
  });

  return null;
});
