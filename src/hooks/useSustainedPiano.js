import { useEffect, useRef } from "react";
import { useKeyboardPiano } from "./useKeyboardPiano";
import { startNote, stopNote } from "../utils/audioEngine";

/**
 * Piano con el teclado del computador: cada tecla mantiene su nota sonando mientras está
 * pulsada y se suelta al levantarla, así se pueden tocar acordes (hasta 7 notas a la vez).
 *
 *  - resolvePitch(index): nota con octava que suena para ese punto del reloj, o null si
 *    ese punto no se puede tocar ahora (p. ej. está deshabilitado).
 *  - onPress(index): acción extra al pulsar la tecla (p. ej. marcar el punto en Exploración libre).
 *  - glow: { press, release } del hook useNoteGlow, para que la nota brille mientras suena.
 *
 * Se recuerda qué nota empezó cada tecla, así cambiar de octava con la tecla pulsada
 * no deja notas pegadas.
 */
export function useSustainedPiano({ resolvePitch, onPress, glow }) {
	const held = useRef(new Map()); // index -> nota con octava que está sonando

	const press = index => {
		if (held.current.has(index)) return;
		onPress?.(index);
		const pitch = resolvePitch(index);
		if (!pitch || !startNote(pitch)) return;
		held.current.set(index, pitch);
		glow.press(index);
	};

	const release = index => {
		const pitch = held.current.get(index);
		if (!pitch) return;
		held.current.delete(index);
		stopNote(pitch);
		glow.release(index);
	};

	useKeyboardPiano(press, true, release);

	// Al salir de la página no debe quedar ninguna nota sostenida.
	useEffect(() => {
		const heldNotes = held.current;
		return () => {
			heldNotes.forEach(pitch => stopNote(pitch));
			heldNotes.clear();
		};
	}, []);
}
