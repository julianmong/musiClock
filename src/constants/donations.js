/**
 * Datos del sistema de donaciones (página /apoyar y aviso de la página principal).
 *
 * - El QR de Nequi / Bre-B es la imagen `public/nequi-qr.png`.
 * - Para recibir donaciones del exterior, pega aquí tu enlace de Ko-fi o PayPal.me.
 *   Mientras esté vacío, esa opción no se muestra.
 */
export const INTERNATIONAL_DONATION_URL = "https://ko-fi.com/julianmgonzalez";
export const INTERNATIONAL_DONATION_LABEL = "Donar desde el exterior";

/** Segundos que pasan en la página principal antes de mostrar el aviso. */
export const BANNER_DELAY_MS = 5000;
/** Días que el aviso no vuelve a salir después de cerrarlo o de ir a /apoyar. */
export const BANNER_SNOOZE_DAYS = 5;
export const BANNER_STORAGE_KEY = "chromaclock-support-banner";
