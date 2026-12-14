/**
 * Un color por cada una de las 12 notas (C, C#, D, ... B), sacado de la paleta de la app.
 * Se usa para el brillo de la nota cuando suena (click, teclado o reproducción), así cada
 * nota se reconoce por su color sin importar en qué raíz esté el reloj.
 */
export const NOTE_COLORS = [
	"#7ea8e8", // C  azul
	"#62bfc9", // C# verde azulado
	"#6fbf84", // D  verde
	"#b9cc6e", // D# oliva
	"#f2c14e", // E  mostaza
	"#ee9a4a", // F  naranja
	"#e8705a", // F# coral
	"#dc4f6c", // G  frambuesa
	"#e898b4", // G# rosa
	"#c7a2de", // A  lila
	"#9a8be0", // A# violeta
	"#6f7fd8", // B  añil
];

const LETTER_TO_SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "C#/Db" -> 1, "Db" -> 1, "E" -> 4. Devuelve null si el nombre no se reconoce. */
export function getPitchClass(note) {
	if (!note) return null;
	const name = note.split("/")[0];
	const base = LETTER_TO_SEMITONE[name[0]?.toUpperCase()];
	if (base === undefined) return null;
	const shift = name[1] === "#" ? 1 : name[1] === "b" ? -1 : 0;
	return (base + shift + 12) % 12;
}

/** Color de una nota por su nombre ("C", "C#", "Db", "C#/Db"...). */
export function getNoteColor(note) {
	const pitchClass = getPitchClass(note);
	return pitchClass === null ? undefined : NOTE_COLORS[pitchClass];
}

const NATURAL_PITCH_CLASSES = [0, 2, 4, 5, 7, 9, 11];

/**
 * ¿La nota es una alteración (tecla negra del piano)? Depende del nombre de la nota, no de su
 * posición en el reloj: en la raíz D, por ejemplo, la F# es alteración y la C no.
 */
export function isAccidental(note) {
	const pitchClass = getPitchClass(note);
	return pitchClass !== null && !NATURAL_PITCH_CLASSES.includes(pitchClass);
}
