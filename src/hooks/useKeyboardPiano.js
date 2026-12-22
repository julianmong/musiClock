import { useEffect, useRef } from "react";

/**
 * Mapeo clásico de "piano de una fila" sobre el teclado QWERTY: 12 teclas
 * consecutivas cubren los 12 semitonos, en el mismo orden que las notas
 * dentro de `baseNotes` (index 0 = raíz actual, igual que en el reloj).
 * La tecla "k" (index 12, OCTAVE_INDEX) toca la raíz una octava arriba.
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
	k: 12, // octava de la raíz: no es un punto del reloj
};

/** Teclas en el orden de las notas del reloj (índice 0 a 11): a w s e d f t g y h u j. */
export const OCTAVE_INDEX = 12;

export const PIANO_KEYS = Object.entries(KEY_TO_INDEX)
	.filter(([, index]) => index < OCTAVE_INDEX)
	.sort(([, a], [, b]) => a - b)
	.map(([key]) => key);

/** Índices del reloj que en un piano serían teclas negras (w, e, t, y, u). */
export const SHARP_INDICES = [1, 3, 6, 8, 10];

/**
 * Convierte el teclado del computador en un "piano": cada tecla dispara
 * `onPlayIndex(index)` con el índice de nota correspondiente (0-11).
 * Ignora repeticiones por tecla sostenida y se desactiva automáticamente
 * si `enabled` es false (útil para no capturar teclas cuando el
 * componente no está visible, p.ej. dentro de ClockWrapper colapsado).
 */
export function useKeyboardPiano(onPlayIndex, enabled = true, onReleaseIndex) {
	const pressed = useRef(new Set()); // teclas que están pulsadas ahora mismo

	useEffect(() => {
		if (!enabled || !onPlayIndex) return;

		const handleKeyDown = event => {
			if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
			const index = KEY_TO_INDEX[event.key.toLowerCase()];
			if (index === undefined) return;
			// Si un selector conserva el foco, la letra no debe cambiar su opción: se toca la nota y se le quita el foco.
			if (event.target instanceof HTMLSelectElement) {
				event.preventDefault();
				event.target.blur();
			}
			pressed.current.add(index);
			onPlayIndex(index);
		};

		const handleKeyUp = event => {
			const index = KEY_TO_INDEX[event.key.toLowerCase()];
			if (index === undefined || !pressed.current.delete(index)) return;
			onReleaseIndex?.(index);
		};

		// Si la ventana pierde el foco no llegan los "keyup": se sueltan todas las teclas para que no queden notas pegadas.
		const releaseAll = () => {
			pressed.current.forEach(index => onReleaseIndex?.(index));
			pressed.current.clear();
		};
		const handleVisibility = () => {
			if (document.hidden) releaseAll();
		};

		window.addEventListener("keydown", handleKeyDown);
		window.addEventListener("keyup", handleKeyUp);
		window.addEventListener("blur", releaseAll);
		document.addEventListener("visibilitychange", handleVisibility);
		return () => {
			window.removeEventListener("keydown", handleKeyDown);
			window.removeEventListener("keyup", handleKeyUp);
			window.removeEventListener("blur", releaseAll);
			document.removeEventListener("visibilitychange", handleVisibility);
		};
	}, [onPlayIndex, onReleaseIndex, enabled]);
}

/**
 * Cambia de octava con el teclado: "-" baja a una octava más grave y "+" sube a una más aguda
 * (también sirve "=", que comparte tecla con "+" en muchos teclados). Respeta los límites
 * [min, max] y no interfiere con los atajos del navegador (Ctrl/Cmd/Alt + "+" o "-" para el zoom).
 */
export function useOctaveKeys(setOctave, min, max, enabled = true) {
	useEffect(() => {
		if (!enabled || !setOctave) return;

		const handleKeyDown = event => {
			if (event.ctrlKey || event.metaKey || event.altKey) return;
			let delta = 0;
			if (event.key === "-" || event.key === "_") delta = -1;
			else if (event.key === "+" || event.key === "=") delta = 1;
			if (delta === 0) return;
			event.preventDefault();
			setOctave(current => Math.min(max, Math.max(min, current + delta)));
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [setOctave, min, max, enabled]);
}

export { KEY_TO_INDEX };
