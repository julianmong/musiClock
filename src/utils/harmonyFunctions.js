import { scales } from "../constants/constants";

/**
 * Relación Escala-Acorde: arma los acordes que nacen de cada grado de una
 * escala heptatónica apilando terceras (tríadas: grados 1-3-5; séptimas:
 * 1-3-5-7) con las propias notas de la escala.
 */

/** Las 4 escalas de esta sección, en el orden en que se muestran. */
export const HARMONIC_SCALES = [
	{
		key: "major",
		name: "Escala mayor natural",
		intro:
			"Heptatónica diatónica (1 2 3 4 5 6 7). Genera tres tríadas mayores (I, IV, V), tres menores (ii, iii, vi) y una disminuida (vii°).",
	},
	{
		key: "armonicMinor",
		name: "Escala menor armónica",
		intro:
			"Menor natural con el grado 7 elevado (1 2 ♭3 4 5 ♭6 7). Genera las tríadas i, ii°, III+, iv, V, VI y vii°.",
	},
	{
		key: "melodicMinor",
		name: "Escala menor melódica",
		intro:
			"Menor con los grados 6 y 7 elevados, forma ascendente (1 2 ♭3 4 5 6 7). Genera las tríadas i, ii, III+, IV, V, vi° y vii°.",
	},
	{
		key: "armonicMajor",
		name: "Escala mayor armónica",
		intro:
			"Mayor con el grado 6 bajado (1 2 3 4 5 ♭6 7). Genera las tríadas I, ii°, iii, iv, V, VI+ y vii°.",
	},
];

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];

const TRIADS = {
	"0,4,7": "major",
	"0,3,7": "minor",
	"0,3,6": "diminished",
	"0,4,8": "augmented",
};
const SEVENTHS = {
	"0,4,7,11": "major7",
	"0,4,7,10": "dominant7",
	"0,3,7,10": "minor7",
	"0,3,6,10": "minor7b5",
	"0,3,6,9": "diminished7",
	"0,3,7,11": "minorMajor7",
	"0,4,8,11": "augmentedMaj7",
	"0,4,8,10": "augmented7",
};

/** Nombre en español, sufijo para el cifrado y sufijo para el numeral romano. */
const QUALITIES = {
	major: { name: "Mayor", symbol: "", numeral: "" },
	minor: { name: "Menor", symbol: "m", numeral: "" },
	diminished: { name: "Disminuido", symbol: "dim", numeral: "°" },
	augmented: { name: "Aumentado", symbol: "aug", numeral: "+" },
	major7: { name: "Mayor con séptima mayor (maj7)", symbol: "maj7", numeral: "maj7" },
	dominant7: { name: "Dominante con séptima (7)", symbol: "7", numeral: "7" },
	minor7: { name: "Menor con séptima (m7)", symbol: "m7", numeral: "7" },
	minor7b5: { name: "Semidisminuido (m7♭5)", symbol: "m7♭5", numeral: "ø7" },
	diminished7: { name: "Disminuido con séptima (dim7)", symbol: "dim7", numeral: "°7" },
	minorMajor7: { name: "Menor con séptima mayor (m(maj7))", symbol: "m(maj7)", numeral: "(maj7)" },
	augmentedMaj7: { name: "Aumentado con séptima mayor (aug maj7)", symbol: "aug(maj7)", numeral: "+maj7" },
	augmented7: { name: "Aumentado con séptima (aug7)", symbol: "aug7", numeral: "+7" },
	custom: { name: "Estructura especial", symbol: "", numeral: "" },
};

/** Acorde que nace del `degree` (0-6) de la escala: tríada (size 3) o con séptima (size 4). */
export function getDegreeChord(scaleKey, degree, size = 3) {
	const scale = scales[scaleKey];
	const steps = size === 4 ? [0, 2, 4, 6] : [0, 2, 4];
	const indices = steps.map(step => scale[(degree + step) % 7]);
	const rootIndex = indices[0];
	const intervals = indices.map(index => (((index - rootIndex) % 12) + 12) % 12);
	const table = size === 4 ? SEVENTHS : TRIADS;
	const quality = table[intervals.join(",")] ?? "custom";
	const info = QUALITIES[quality];
	const isMinorThird = intervals[1] === 3;
	const base = isMinorThird ? ROMAN[degree].toLowerCase() : ROMAN[degree];
	return {
		scaleKey,
		degree,
		size,
		indices,
		rootIndex,
		intervals,
		quality,
		qualityName: info.name,
		symbol: info.symbol, // sufijo del cifrado: "m", "dim", "maj7"...
		base, // numeral sin sufijo: "ii"
		numeral: `${base}${info.numeral}`, // numeral completo: "ii7", "vii°", "III+"
	};
}

/** Los 7 acordes de la escala, en orden de grado. */
export function getScaleDegrees(scaleKey, size = 3) {
	return Array.from({ length: 7 }, (_, degree) => getDegreeChord(scaleKey, degree, size));
}

/** Cifrado con la nota raíz: "Dm", "G7", "Bdim"... */
export function getChordSymbol(chord, notes) {
	return `${notes[chord.rootIndex]}${chord.symbol}`;
}

/** Notas del acorde unidas: "C - E - G". */
export function getChordNotesLabel(chord, notes) {
	return chord.indices.map(index => notes[index]).join(" - ");
}

/**
 * Función armónica y datos técnicos de cada grado en cada escala. Es el mismo texto para
 * tríadas y séptimas: la tarjeta añade la cualidad calculada del acorde.
 */
export const DEGREE_DESCRIPTIONS = {
	major: [
		"Función de tónica (T). Tríada mayor; con séptima, maj7. Modo jónico. Es el centro tonal: las cadencias resuelven aquí.",
		"Función de subdominante (SD). Tríada menor; con séptima, m7. Modo dórico. Precede al V en la cadencia ii–V–I.",
		"Función de tónica (T). Tríada menor; con séptima, m7. Modo frigio. Comparte dos notas con el acorde de I.",
		"Función de subdominante (SD). Tríada mayor; con séptima, maj7. Modo lidio (4.º grado ♯4 respecto a su raíz). Resuelve a I en la cadencia plagal IV–I.",
		"Función de dominante (D). Tríada mayor; con séptima, 7. Modo mixolidio. Con séptima contiene un tritono entre su 3.ª y su 7.ª que resuelve a I.",
		"Función de tónica (T). Tríada menor; con séptima, m7. Modo eólico: es la relativa menor. Comparte dos notas con I y se usa en la cadencia rota V–vi.",
		"Función de dominante (D). Tríada disminuida; con séptima, m7♭5. Modo locrio. Contiene el tritono entre los grados 4 y 7 de la escala.",
	],
	armonicMinor: [
		"Función de tónica (T). Tríada menor; con séptima, m(maj7), por la séptima mayor (grado 7 elevado).",
		"Función de subdominante (SD). Tríada disminuida; con séptima, m7♭5. Precede al V en la cadencia ii°–V–i.",
		"Función de tónica (T). Única tríada aumentada de la escala (4 + 4 semitonos), generada por el grado 7 elevado; con séptima, aug(maj7).",
		"Función de subdominante (SD). Tríada menor; con séptima, m7. Cadencia plagal menor iv–i.",
		"Función de dominante (D). Tríada mayor; con séptima, 7. Existe gracias al grado 7 elevado, que actúa como sensible a 1 semitono de la tónica.",
		"Función de tónica (T) como sustituto en la cadencia rota V–VI. Tríada mayor; con séptima, maj7.",
		"Función de dominante (D). Tríada disminuida; con séptima, dim7 (3 + 3 + 3 semitonos). Su raíz es la sensible, a 1 semitono de la tónica.",
	],
	melodicMinor: [
		"Función de tónica (T). Tríada menor; con séptima, m(maj7) (3 + 4 + 4 semitonos), por la séptima mayor.",
		"Función de subdominante (SD). Tríada menor; con séptima, m7.",
		"Función de tónica (T). Tríada aumentada (4 + 4 semitonos); con séptima, aug(maj7).",
		"Función de subdominante (SD). Tríada mayor; con séptima, 7 (dominante). Corresponde al modo lidio dominante.",
		"Función de dominante (D). Tríada mayor; con séptima, 7. Resuelve a i con el grado 7 a 1 semitono de la tónica.",
		"Función de paso o subdominante (SD). Tríada disminuida; con séptima, m7♭5. Modo locrio ♮2.",
		"Función de dominante (D). Tríada disminuida; con séptima, m7♭5. Modo alterado (7.º modo de la menor melódica).",
	],
	armonicMajor: [
		"Función de tónica (T). Tríada mayor; con séptima, maj7. El grado ♭6 de la escala no forma parte del acorde.",
		"Función de subdominante (SD). Tríada disminuida; con séptima, m7♭5.",
		"Función de tónica (T). Tríada menor; con séptima, m7.",
		"Función de subdominante (SD). Tríada menor, tomada del modo menor; con séptima, m(maj7).",
		"Función de dominante (D). Tríada mayor; con séptima, 7. Resuelve a I.",
		"Función de paso. Tríada aumentada (4 + 4 semitonos), generada por el grado ♭6; con séptima, aug(maj7).",
		"Función de dominante (D). Tríada disminuida; con séptima, dim7 (3 + 3 + 3 semitonos).",
	],
};

export const DEGREE_MODES = {
	major: ["Jónico", "Dórico", "Frigio", "Lidio", "Mixolidio", "Eólico", "Locrio"],
	armonicMinor: [
		"Eólico ♮7",
		"Locrio ♮6",
		"Jónico ♯5",
		"Dórico ♯4",
		"Mixolidio ♭2 ♭6",
		"Lidio ♯2",
		"Locrio ♭4 ♭♭7",
	],
	melodicMinor: [
		"Dórico ♮7",
		"Frigio ♮6",
		"Lidio ♯5",
		"Mixolidio ♯4",
		"Mixolidio ♭6",
		"Locrio ♮2",
		"Locrio ♭4",
	],
	armonicMajor: [
		"Jónico ♭6",
		"Locrio ♮2 ♮6",
		"Frigio b4",
		"Dórico #4 ♮7",
		"Mixolidio ♭2",
		"Lidio #2 #5",
		"Locrio ♭♭7",
	],
};

const MODE_WORDS_EN = {
	Jónico: "Ionian",
	Dórico: "Dorian",
	Frigio: "Phrygian",
	Lidio: "Lydian",
	Mixolidio: "Mixolydian",
	Eólico: "Aeolian",
	Locrio: "Locrian",
};

/** Nombre del modo en el idioma pedido ("es" lo deja igual; "en" traduce el nombre y conserva las alteraciones). */
export function getModeLabel(mode, lang = "es") {
	if (lang !== "en") return mode;
	return mode.replace(/[A-Za-zÁ-ú]+/g, word => MODE_WORDS_EN[word] ?? word);
}
