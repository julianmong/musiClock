import { PIANO_KEYS, SHARP_INDICES } from "../hooks/useKeyboardPiano";
import { getPointCoords, ROOT_OFFSET_DEGREES } from "../utils/geometryFunctions";

/**
 * Teclas del computador dibujadas alrededor del reloj: junto a cada nota aparece la
 * tecla que la toca (a w s e d f t g y h u j), con forma de tecla de piano
 * (las "negras" w e t y u se dibujan oscuras). Va dentro del reloj, como hermano de los
 * botones de las notas. Solo se muestra en equipos con ratón y teclado (ver dial.css).
 *
 * - `isPressed(index)`: true mientras la nota suena, para hundir la tecla.
 * - `isMuted(index)`: true si esa nota no se puede tocar ahora (p. ej. fuera de la escala).
 * - `isSharp(index)`: true si la nota de ese punto es una alteración (tecla negra); así el color
 *   de la tecla sigue a la nota, sea cual sea la raíz del reloj.
 * - `noteColor(index)`: color de esa nota, que toma la tecla al hundirse.
 */
const TOTAL_NOTES = 12;

const KeyCaps = ({ isPressed, isMuted, isSharp, noteColor }) => (
	<div className="key-caps" aria-hidden="true">
		{PIANO_KEYS.map((key, index) => {
			// Misma dirección que la nota, pero más lejos del centro (--key-ring, en % del reloj).
			const { x, y } = getPointCoords(index, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
			const ux = (x - 50) / 50;
			const uy = (y - 50) / 50;
			const classNames = ["key-cap"];
			if (isSharp ? isSharp(index) : SHARP_INDICES.includes(index)) classNames.push("is-sharp");
			if (isPressed?.(index)) classNames.push("is-pressed");
			if (isMuted?.(index)) classNames.push("is-muted");
			return (
				<kbd
					key={key}
					className={classNames.join(" ")}
					style={{
						left: `calc(50% + ${ux} * var(--key-ring, 63%))`,
						top: `calc(50% + ${uy} * var(--key-ring, 63%))`,
						"--note-color": noteColor?.(index),
					}}
				>
					{key}
				</kbd>
			);
		})}
	</div>
);

export default KeyCaps;
