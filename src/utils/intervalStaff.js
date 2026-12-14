/** Funciones puras para dibujar en el pentagrama las dos notas reales de un fragmento. */

const LETTERS = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
const NATURAL_PITCH_CLASS = [0, 2, 4, 5, 7, 9, 11]; // C D E F G A B

/** "C#/Db" -> "C#" (se usa el primer nombre). */
const firstName = note => String(note).split("/")[0];

/** "Bb" -> { letter: 6, accidental: -1 }; "F#" -> { letter: 3, accidental: 1 }. */
export function parseNote(note) {
	const name = firstName(note);
	const letter = LETTERS[name[0]];
	if (letter === undefined) return null;
	let accidental = 0;
	for (const symbol of name.slice(1)) accidental += symbol === "#" ? 1 : symbol === "b" ? -1 : 0;
	return { letter, accidental };
}

const midiOf = ({ letter, accidental }, octave) => 12 * (octave + 1) + NATURAL_PITCH_CLASS[letter] + accidental;

/**
 * Las dos notas del fragmento para el pentagrama (clave de sol). La segunda se coloca en la octava que
 * cumple la distancia `semitones` (positiva si sube, negativa si baja). `step` es la posición diatónica:
 * E4 (primera línea) = 30; cada línea o espacio suma 1.
 */
export function getStaffNotes([firstName_, secondName], semitones, firstOctave = 4) {
	const first = parseNote(firstName_);
	const second = parseNote(secondName);
	if (!first || !second) return null;
	const firstMidi = midiOf(first, firstOctave);
	const targetMidi = firstMidi + semitones;
	let secondOctave = firstOctave;
	for (let octave = firstOctave - 3; octave <= firstOctave + 3; octave++) {
		if (midiOf(second, octave) === targetMidi) {
			secondOctave = octave;
			break;
		}
	}
	return [
		{ ...first, octave: firstOctave },
		{ ...second, octave: secondOctave },
	].map(note => ({ ...note, midi: midiOf(note, note.octave), step: note.octave * 7 + note.letter }));
}
