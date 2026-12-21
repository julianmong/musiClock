/**
 * Configuración de la página "Sesiones guiadas" (/sesiones).
 * Todo lo que está aquí es editable sin tocar el diseño de la página.
 */

// Enlaces de reservas de Cal.com. Cada pestaña de la página usa uno:
//  - Colombia: pago en pesos (Nu), la reserva queda pendiente hasta que confirmes el pago.
//  - Otro país: pago automático en USD con PayPal.
// Si dejas uno vacío, esa pestaña muestra un botón de correo en su lugar.
export const SESSION_BOOKING_URL_CO = "https://cal.com/julian-m-gonzalez-8ftcfi/chromaclock-colombia";
export const SESSION_BOOKING_URL = "https://cal.com/julian-m-gonzalez-8ftcfi/chromaclock";

// Texto de pago de cada pestaña (cámbialo según cómo configures cada evento en Cal.com).
export const SESSION_PAYMENT_NOTE_CO =
	"Reserva tu horario y paga con el código QR de Nu que ves abajo. La reserva queda pendiente hasta que verifico el pago; entonces te llega la confirmación al correo.";
// QR de Nu para los pagos de sesiones (carpeta public). Las donaciones usan otro QR (Nequi), así se distinguen los pagos.
export const SESSION_QR_SRC = "/nu-qr.jpg";
// Llave Bre-B asociada a ese QR: alternativa para pagar desde cualquier banco sin escanear.
export const SESSION_BREB_KEY = "@BMG650";
// Canal directo por WhatsApp (enlace de wa.me con tu usuario) para enviar el comprobante de pago.
export const SESSION_WHATSAPP_URL = "https://wa.me/julianmgonzalez?s=t";
export const SESSION_PAYMENT_NOTE_INTL = "Pago en dólares con PayPal al reservar; el horario queda confirmado al pagar.";

// Si es true, la agenda se muestra incrustada en la página (si no, solo el botón para abrirla).
export const SESSION_EMBED_BOOKING = true;

export const SESSION_EMAIL = "bjulianmgonzalez@gmail.com";

export const SESSION_PRICE_USD = 20;
// Valor para Colombia (revisa que 69.000 COP sea lo que quieres cobrar).
export const SESSION_PRICE_COP = "69.000";
export const SESSION_DURATION_MIN = 60;
export const SESSION_TIMEZONE_LABEL = "hora de Colombia (GMT-5)";

export const SESSION_TOPICS = [
	"Intervalos, escalas y acordes en el mástil: dónde está cada figura del reloj en la guitarra.",
	"Arpegios y voicings: de la forma del acorde a las notas que realmente suenan.",
	"Improvisación: elegir escala y notas objetivo sobre una progresión.",
	"Ritmo, digitación y técnica aplicada a la música que ya estés trabajando.",
];

// Texto de "Sobre mí" (basado en tu hoja de vida; edítalo con libertad).
export const SESSION_ABOUT = [
	"Soy Brayan Julián Monroy González, Maestro en Música (UNINCCA, Bogotá) con más de cuatro años enseñando guitarra, piano, ukelele y teoría musical en colegios, academias y clases particulares.",
	"Creé Chromaclock porque creo que la armonía se entiende mejor cuando se ve: intervalos, escalas y acordes como figuras sobre un reloj de doce notas. Mi método lleva esas figuras al mástil de la guitarra para que dejes de memorizar posiciones y empieces a entender por qué funcionan.",
	"Cada sesión es personalizada: partimos de tu nivel y de la música que quieres tocar, y construimos juntos un mapa propio del mástil, con ejercicios, ejemplos y una práctica clara para la semana.",
];

// Ideas clave del método, mostradas como etiquetas en "Sobre mí".
export const SESSION_METHOD = ["Geometría aplicada a la guitarra", "Clases 1 a 1 personalizadas", "Teoría hecha visible", "Práctica guiada paso a paso"];

// Horarios en los que se abren sesiones (debe coincidir con tu disponibilidad en Cal.com).
export const SESSION_AVAILABILITY = [
	{ days: "Lunes a viernes", hours: "7:00 p. m. a 9:00 p. m." },
	{ days: "Sábado y domingo", hours: "9:00 a. m. a 5:00 p. m." },
];

export const SESSION_STEPS = [
	{ title: "Elige tu horario", text: "Escoge un espacio disponible en la agenda, en hora de Colombia." },
	{ title: "Confirma y paga", text: "Al confirmar el horario realizas el pago de la sesión; el espacio queda reservado cuando se acredita." },
	{ title: "Recibe el enlace", text: "Te llega la invitación al correo con el enlace de la videollamada (Google Meet)." },
	{ title: "Toca con guía", text: "Trabajamos en vivo sobre tus objetivos, con tu guitarra y el reloj cromático como mapa." },
];

export const SESSION_POLICY =
	"Puedes reprogramar con al menos 24 horas de anticipación. Si no puedes asistir, avísame por correo y buscamos otro horario.";
