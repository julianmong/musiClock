import { useCallback, useEffect, useRef, useState } from "react";
import { ARPEGGIO_STEP_MS, CHORD_STEP_MS } from "../utils/audioEngine";

const GLOW_MS = 380;
const HOLD_RELEASE_MS = 140;

/**
 * Hace "brillar" las notas del reloj mientras suenan.
 *  - flash(index): una nota.
 *  - press(index) / release(index): la nota brilla mientras la tecla está pulsada.
 *  - flashChord(indices): todas a la vez.
 *  - flashSequence(indices): una tras otra, al mismo ritmo del audio.
 * `isGlowing(index)` indica si esa nota debe llevar la clase de brillo.
 */
export function useNoteGlow() {
	const [active, setActive] = useState([]);
	const offTimers = useRef(new Map()); // index -> timeout que apaga el brillo
	const pendingOn = useRef([]); // brillos programados de una secuencia

	const flash = useCallback(index => {
		clearTimeout(offTimers.current.get(index));
		setActive(previous => (previous.includes(index) ? previous : [...previous, index]));
		offTimers.current.set(
			index,
			setTimeout(() => setActive(previous => previous.filter(item => item !== index)), GLOW_MS)
		);
	}, []);

	// Nota sostenida con el teclado: brilla hasta que se suelta (con un mínimo para que se alcance a ver).
	const press = useCallback(index => {
		clearTimeout(offTimers.current.get(index));
		setActive(previous => (previous.includes(index) ? previous : [...previous, index]));
	}, []);

	const release = useCallback(index => {
		clearTimeout(offTimers.current.get(index));
		offTimers.current.set(
			index,
			setTimeout(() => setActive(previous => previous.filter(item => item !== index)), HOLD_RELEASE_MS)
		);
	}, []);

	const cancelPending = () => {
		pendingOn.current.forEach(clearTimeout);
		pendingOn.current = [];
	};

	const flashChord = useCallback(
		indices => {
			cancelPending();
			indices.forEach(flash);
		},
		[flash]
	);

	const flashSequence = useCallback(
		indices => {
			cancelPending();
			indices.forEach((index, step) => {
				pendingOn.current.push(setTimeout(() => flash(index), step * ARPEGGIO_STEP_MS));
			});
		},
		[flash]
	);

	// Varios acordes seguidos: cada paso ilumina todas las notas de un acorde.
	const flashChordSequence = useCallback(
		(groups, stepMs = CHORD_STEP_MS) => {
			cancelPending();
			groups.forEach((indices, step) => {
				pendingOn.current.push(setTimeout(() => indices.forEach(flash), step * stepMs));
			});
		},
		[flash]
	);

	useEffect(() => {
		const timers = offTimers.current;
		return () => {
			cancelPending();
			timers.forEach(clearTimeout);
		};
	}, []);

	const isGlowing = useCallback(index => active.includes(index), [active]);
	return { isGlowing, flash, press, release, flashChord, flashSequence, flashChordSequence };
}
