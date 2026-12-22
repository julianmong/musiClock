/** Funciones puras para convertir índices del reloj en notas con octava (sin Tone.js). */

/** "C#/Db" -> "C#", "Db" -> "Db": el nombre que entiende Tone.js. */
export function toPlayableName(note) {
	return note.split("/")[0];
}

/**
 * Nombre con octava (p. ej. "D#4") de la nota en `index` dentro de la
 * escala cromática `notes` (index 0 = raíz). Las notas que quedan después
 * de la C, cuando la raíz no es C, pasan a la octava siguiente, para que
 * el sonido siempre ascienda desde la raíz.
 */
export function getPitch(notes, index, baseOctave) {
	const note = notes[index];
	if (!note) return null;
	const indexOfC = notes.indexOf("C");
	const wraps = notes[0] !== "C" && indexOfC !== -1 && index >= indexOfC;
	return `${toPlayableName(note)}${wraps ? baseOctave + 1 : baseOctave}`;
}

/**
 * Convierte índices en alturas, ordenados de grave a agudo. Con
 * `closeWithOctave` añade la raíz una octava arriba (octava justa).
 */
export function getPitches(notes, indices, baseOctave, { closeWithOctave = false } = {}) {
	const pitches = [...indices]
		.sort((a, b) => a - b)
		.map(index => getPitch(notes, index, baseOctave))
		.filter(Boolean);
	if (closeWithOctave) pitches.push(`${toPlayableName(notes[0])}${baseOctave + 1}`);
	return pitches;
}

/**
 * Alturas de un acorde dado en orden de apilamiento (fundamental, 3ª, 5ª...):
 * cada nota se coloca por encima de la anterior, aunque su índice "dé la
 * vuelta" al reloj (p. ej. La-Do-Mi en una escala de Do: 9, 0, 4).
 */
export function getAscendingPitches(notes, indices, baseOctave) {
	const pitches = [];
	let previous = -1;
	indices.forEach(index => {
		let semitone = index;
		while (semitone <= previous) semitone += 12;
		previous = semitone;
		pitches.push(getPitch(notes, semitone % 12, baseOctave + Math.floor(semitone / 12)));
	});
	return pitches;
}

/** Raíz actual una octava arriba (tecla "k" y círculo "8va"). */
export function getOctavePitch(notes, baseOctave) {
	return notes[0] ? `${toPlayableName(notes[0])}${baseOctave + 1}` : null;
}
