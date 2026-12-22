import * as Tone from "tone";
export { toPlayableName, getPitch, getPitches, getAscendingPitches, getOctavePitch } from "./pitchFunctions";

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
let altSynth = null; // segundo timbre (unísono armónico)
let sharedLimiter = null;
const lastPlayedAt = new Map(); // pitch -> timestamp
let recentNotes = []; // timestamps de las últimas notas disparadas
let lastGestureAt = 0;
let sequenceTimers = [];
const heldPitches = new Set(); // notas que se están sosteniendo con el teclado

function getLimiter() {
	if (!sharedLimiter) sharedLimiter = new Tone.Limiter(-3).toDestination();
	return sharedLimiter;
}

function getSynth() {
	if (!synth) {
		synth = new Tone.PolySynth({
			voice: Tone.Synth,
			maxPolyphony: MAX_POLYPHONY,
			options: { envelope: { attack: 0.01, decay: 0.15, sustain: 0.35, release: 0.5 } },
		}).connect(getLimiter());
		synth.volume.value = -9;
	}
	return synth;
}

/** Segundo instrumento con otro timbre (onda cuadrada, más brillante) para distinguir dos sonidos iguales. */
function getAltSynth() {
	if (!altSynth) {
		altSynth = new Tone.PolySynth({
			voice: Tone.Synth,
			maxPolyphony: 4,
			options: {
				oscillator: { type: "square" },
				envelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release: 0.5 },
			},
		}).connect(getLimiter());
		altSynth.volume.value = -19;
	}
	return altSynth;
}

/**
 * iPhone y iPad (Safari) tienen dos reglas que dejan la app muda:
 *  1. El audio solo se activa dentro de un gesto del usuario (toque o tecla).
 *  2. El interruptor lateral de "silencio" también silencia el audio web, salvo que la página
 *     declare que reproduce "media". Para eso se usa `navigator.audioSession` (iOS 17+) y, en
 *     versiones anteriores, un audio silencioso en bucle, que hace que el audio web suene
 *     aunque el interruptor esté en silencio.
 */
let playbackModeEnabled = false;
let silentAudio = null;

function createSilentWavUrl() {
	// WAV mono de 8 kHz, 8 bits, 0,25 s de silencio (el valor 128 es silencio en 8 bits)
	const sampleRate = 8000;
	const samples = 2000;
	const buffer = new ArrayBuffer(44 + samples);
	const view = new DataView(buffer);
	const writeText = (offset, text) => [...text].forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)));
	writeText(0, "RIFF");
	view.setUint32(4, 36 + samples, true);
	writeText(8, "WAVE");
	writeText(12, "fmt ");
	view.setUint32(16, 16, true);
	view.setUint16(20, 1, true); // PCM
	view.setUint16(22, 1, true); // mono
	view.setUint32(24, sampleRate, true);
	view.setUint32(28, sampleRate, true);
	view.setUint16(32, 1, true);
	view.setUint16(34, 8, true);
	writeText(36, "data");
	view.setUint32(40, samples, true);
	for (let i = 0; i < samples; i += 1) view.setUint8(44 + i, 128);
	return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}

function enablePlaybackMode() {
	if (playbackModeEnabled || typeof navigator === "undefined") return;
	try {
		if (navigator.audioSession) {
			navigator.audioSession.type = "playback";
			playbackModeEnabled = true;
			return;
		}
	} catch {
		// se intenta con el audio silencioso
	}
	try {
		if (!silentAudio) {
			silentAudio = new Audio(createSilentWavUrl());
			silentAudio.loop = true;
			silentAudio.setAttribute("playsinline", "");
		}
		const playing = silentAudio.play();
		if (playing?.catch) playing.catch(() => {});
		playbackModeEnabled = true;
	} catch {
		// sin audio silencioso: el audio funciona igual, salvo con el interruptor en silencio
	}
}

/** Los navegadores solo dejan iniciar el audio tras un gesto del usuario. */
function whenAudioReady(callback) {
	enablePlaybackMode();
	if (Tone.getContext().state === "running") {
		callback();
		return;
	}
	Tone.start()
		.then(callback)
		.catch(() => {});
}

/**
 * Desbloquea el audio con el primer toque, click o tecla en cualquier parte de la página, para que
 * el sonido ya esté listo cuando el usuario toque una nota (y no se pierda la primera).
 */
function installAudioUnlock() {
	if (typeof document === "undefined") return;
	const events = ["touchend", "pointerup", "click", "keydown"];
	const unlock = () => {
		enablePlaybackMode();
		Tone.start()
			.then(() => {
				if (Tone.getContext().state === "running") events.forEach(name => document.removeEventListener(name, unlock, true));
			})
			.catch(() => {});
	};
	events.forEach(name => document.addEventListener(name, unlock, { capture: true, passive: true }));
	// Al volver a la pestaña (o tras una llamada) iOS puede dejar el audio en pausa: se reactiva con el siguiente toque
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "visible" && Tone.getContext().state !== "running") {
			events.forEach(name => document.addEventListener(name, unlock, { capture: true, passive: true }));
		}
	});
}

installAudioUnlock();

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
	if (altSynth) altSynth.releaseAll();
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

/**
 * Unísono armónico: la misma nota dos veces a la vez, cada una con un timbre distinto
 * (onda triangular + onda cuadrada) para que se note que son dos sonidos simultáneos.
 */
export function playUnison(pitch) {
	if (!pitch || !startGesture()) return false;
	registerNote(pitch, performance.now());
	whenAudioReady(() => {
		const now = Tone.now();
		const first = getSynth();
		first.releaseAll();
		getAltSynth().releaseAll();
		first.triggerAttackRelease(pitch, CHORD_SECONDS, now);
		getAltSynth().triggerAttackRelease(pitch, CHORD_SECONDS, now);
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
