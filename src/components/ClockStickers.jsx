import logo from "../assets/chromaclock.png";
import NotationCard from "./NotationCard";
import "../styles/stickers.css";

/**
 * Rodea el reloj con sus "pegatinas":
 *  - Cinta superior: el ícono de Chromaclock y, a su lado, el selector de lo que se ve en el reloj
 *    (intervalo, escala o acorde), para que su nombre sea bien visible. En escritorio queda sobre el
 *    borde superior del rectángulo de la herramienta, mitad afuera y mitad adentro.
 *  - Ícono de la corchea + "C" (cifrado americano) en la esquina superior izquierda del rectángulo
 *    (solo en escritorio; en móvil y tablet se usa el botón fijo de la pantalla).
 *
 * `mode`: true = cinta + ícono del cifrado · "notation" = solo el ícono del cifrado (inicio) ·
 * false = nada. `selector` es el <select> que se muestra junto al ícono (opcional).
 */
const ClockStickers = ({ mode = true, selector = null, children }) => {
	if (!mode) return children;
	return (
		<div className="clock-stage">
			{mode !== "notation" && (
				<div className="clock-sticker brand-sticker">
					<img src={logo} alt="" aria-hidden="true" />
					{selector && <div className="brand-selector">{selector}</div>}
				</div>
			)}
			<NotationCard variant="corner" />
			{children}
		</div>
	);
};

export default ClockStickers;
