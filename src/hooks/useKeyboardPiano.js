import { useEffect } from "react";

/**
 * Mapeo clásico de "piano de una fila" sobre el teclado QWERTY: 12 teclas
 * consecutivas cubren los 12 semitonos, en el mismo orden que las notas
 * dentro de `baseNotes` (index 0 = raíz actual, igual que en el reloj).
 *
 *   a  w  s  e  d  f  t  g  y  h  u  j
 *   0  1  2  3  4  5  6  7  8  9  10 11
 */
const KEY_TO_INDEX = {
	a: 0,
	w: 1,
	s: 2,
	e: 3,
	d: 4,
	f: 5,
	t: 6,
	g: 7,
	y: 8,
	h: 9,
	u: 10,
	j: 11,
};

/**
 * Convierte el teclado del computador en un "piano": cada tecla dispara
 * `onPlayIndex(index)` con el índice de nota correspondiente (0-11).
 * Ignora repeticiones por tecla sostenida y se desactiva automáticamente
 * si `enabled` es false (útil para no capturar teclas cuando el
 * componente no está visible, p.ej. dentro de ClockWrapper colapsado).
 */
export function useKeyboardPiano(onPlayIndex, enabled = true) {
	useEffect(() => {
		if (!enabled || !onPlayIndex) return;

		const handleKeyDown = event => {
			if (event.repeat) return;
			const index = KEY_TO_INDEX[event.key.toLowerCase()];
			if (index === undefined) return;
			onPlayIndex(index);
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [onPlayIndex, enabled]);
}

export { KEY_TO_INDEX };
