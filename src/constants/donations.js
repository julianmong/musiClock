/**
 * Datos del sistema de donaciones (página /apoyar y aviso de la página principal).
 *
 * - El QR de Nequi / Bre-B es la imagen `public/nequi-qr.png`.
 * - Para recibir donaciones del exterior, pega aquí tu enlace de Ko-fi o PayPal.me.
 *   Mientras esté vacío, esa opción no se muestra.
 */
export const INTERNATIONAL_DONATION_URL = "https://ko-fi.com/julianmgonzalez";
export const INTERNATIONAL_DONATION_LABEL = "Donar desde el exterior";

/** Milisegundos que pasan, desde que se entra a la página, antes de mostrar el aviso por primera vez. */
export const BANNER_DELAY_MS = 5000;
/** El aviso vuelve a salir cada tanto mientras la persona siga en la página (40 minutos). */
export const BANNER_REPEAT_MS = 40 * 60 * 1000;
