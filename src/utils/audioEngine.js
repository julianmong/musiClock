import * as Tone from "tone";
export { toPlayableName, getPitch, getPitches, getAscendingPitches } from "./pitchFunctions";

/**
 * Motor de audio compartido por todos los relojes de la app.
 *
 * Antes cada click creaba un `new Tone.Synth()` nuevo (y nunca lo liberaba),
 * así que al teclear muy rápido se acumulaban cientos de nodos de audio y el
 * navegador colapsaba. Ahora:
 *
 *  1. Existe UN solo PolySynth (con polifonía máxima) conectado a un Limiter,
 *     que evita la distorsión cuando suenan muchas notas a la vez.
 *  2. Cada nota tiene un "enfriamiento" (MIN_REPEAT_MS): repetir la misma nota
 *     más rápido que eso se ignora.
 *  3. Hay un tope global de notas por ventana de tiempo (MAX_NOTES_PER_WINDOW):
 *     si alguien aplasta el teclado, el exceso simplemente no suena.
 *  4. Notas sostenidas (teclado): se mantienen sonando mientras la tecla está pulsada, hasta
 *     MAX_HELD_NOTES a la vez, para poder tocar acordes.
 *  5. Las secuencias (melódico/armónico) no se pueden apilar: iniciar una
 *     nueva corta la anterior, y se ignoran las órdenes que llegan casi a la vez.
 */

const MAX_POLYPHONY = 16;
const MAX_HELD_NOTES = 7; // notas que se pueden mantener a la vez con el teclado
const MIN_REPEAT_MS = 70; // misma nota: mínimo entre disparos
const WINDOW_MS = 500;
const MAX_NOTES_PER_WINDOW = 24; // notas sueltas permitidas por ventana (da para repetir acordes de 7)
const MIN_GESTURE_GAP_MS = 150; // entre dos secuencias/acordes
const NOTE_SECONDS = 0.45;
const CHORD_SECONDS = 1.4;
export const ARPEGGIO_STEP_MS = 320;
export const CHORD_STEP_MS = 950;

let synth = null;
const lastPlayedAt = new Map(); // pitch -> timestamp
let recentNotes = []; // timestamps de las últimas notas disparadas
let lastGestureAt = 0;
let sequenceTimers = [];
const heldPitches = new Set(); // notas que se están sosteniendo con el teclado

function getSynth() {
	if (!synth) {
		const limiter = new Tone.Limiter(-3).toDestination();
		synth = new Tone.PolySynth({
			voice: Tone.Synth,
			maxPolyphony: MAX_POLYPHONY,
			options: { envelope: { attack: 0.01, decay: 0.15, sustain: 0.35, release: 0.5 } },
		}).connect(limiter);
		synth.volume.value = -9;
	}
	return synth;
}

/** Los navegadores solo dejan iniciar el audio tras un gesto del usuario. */
function whenAudioReady(callback) {
	if (Tone.getContext().state === "running") {
		callback();
		return;
	}
	Tone.start()
		.then(callback)
		.catch(() => {});
}

function isNoteAllowed(pitch, now) {
	const last = lastPlayedAt.get(pitch) ?? 0;
	if (now - last < MIN_REPEAT_MS) return false;
	recentNotes = recentNotes.filter(time => now - time < WINDOW_MS);
	if (recentNotes.length >= MAX_NOTES_PER_WINDOW) return false;
	return true;
}

function registerNote(pitch, now) {
	lastPlayedAt.set(pitch, now);
	recentNotes.push(now);
}

function clearSequence() {
	sequenceTimers.forEach(clearTimeout);
	sequenceTimers = [];
}

/** Corta cualquier sonido o secuencia en curso (p. ej. al salir de la página). */
export function stopAll() {
	clearSequence();
	heldPitches.clear();
	if (synth) synth.releaseAll();
}

/**
 * Una nota suelta, p. ej. al pulsar un círculo o una tecla. Devuelve true si
 * la nota realmente suena (false si se descartó por los límites anti-saturación).
 */
export function playNote(pitch) {
	if (!pitch) return false;
	const now = performance.now();
	if (!isNoteAllowed(pitch, now)) return false;
	registerNote(pitch, now);
	whenAudioReady(() => getSynth().triggerAttackRelease(pitch, NOTE_SECONDS, Tone.now()));
	return true;
}

/**
 * Empieza una nota y la mantiene sonando hasta `stopNote` (tecla pulsada). Se pueden sostener
 * hasta MAX_HELD_NOTES a la vez. Devuelve true si la nota empezó a sonar.
 */
export function startNote(pitch) {
	if (!pitch || heldPitches.has(pitch) || heldPitches.size >= MAX_HELD_NOTES) return false;
	const now = performance.now();
	if (!isNoteAllowed(pitch, now)) return false;
	registerNote(pitch, now);
	heldPitches.add(pitch);
	whenAudioReady(() => {
		// Si la tecla ya se soltó mientras arrancaba el audio, no suena.
		if (heldPitches.has(pitch)) getSynth().triggerAttack(pitch, Tone.now());
	});
	return true;
}

/** Suelta una nota empezada con `startNote`. */
export function stopNote(pitch) {
	if (!heldPitches.delete(pitch)) return;
	if (synth) synth.triggerRelease(pitch, Tone.now());
}

function startGesture() {
	const now = performance.now();
	if (now - lastGestureAt < MIN_GESTURE_GAP_MS) return false;
	lastGestureAt = now;
	clearSequence();
	return true;
}

/** Todas las notas a la vez (armónico). Devuelve true si empezó a sonar. */
export function playChord(pitches) {
	if (!pitches?.length || !startGesture()) return false;
	const now = performance.now();
	pitches.forEach(pitch => registerNote(pitch, now));
	whenAudioReady(() => {
		const instrument = getSynth();
		instrument.releaseAll();
		instrument.triggerAttackRelease(pitches, CHORD_SECONDS, Tone.now());
	});
	return true;
}

/** Una nota tras otra (melódico). Devuelve true si empezó a sonar. */
export function playSequence(pitches) {
	if (!pitches?.length || !startGesture()) return false;
	whenAudioReady(() => {
		const instrument = getSynth();
		instrument.releaseAll();
		pitches.forEach((pitch, step) => {
			const timer = setTimeout(() => {
				registerNote(pitch, performance.now());
				instrument.triggerAttackRelease(pitch, NOTE_SECONDS * 1.4, Tone.now());
			}, step * ARPEGGIO_STEP_MS);
			sequenceTimers.push(timer);
		});
	});
	return true;
}

/** Varios acordes seguidos (una progresión). Devuelve true si empezó a sonar. */
export function playChordSequence(chords) {
	if (!chords?.length || !startGesture()) return false;
	whenAudioReady(() => {
		const instrument = getSynth();
		instrument.releaseAll();
		chords.forEach((pitches, step) => {
			const timer = setTimeout(() => {
				const now = performance.now();
				pitches.forEach(pitch => registerNote(pitch, now));
				instrument.triggerAttackRelease(pitches, CHORD_STEP_MS / 1000 - 0.1, Tone.now());
			}, step * CHORD_STEP_MS);
			sequenceTimers.push(timer);
		});
	});
	return true;
}
