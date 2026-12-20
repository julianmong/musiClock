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
			"La escala base de la armonía tonal. Sus siete grados producen tres acordes mayores (I, IV y V), tres menores (ii, iii y vi) y uno disminuido (vii°). De aquí salen la mayoría de las progresiones que conoces.",
	},
	{
		key: "armonicMinor",
		name: "Escala menor armónica",
		intro:
			"Es la menor natural con la 7ª elevada. Esa única nota lo cambia todo: aparece una dominante mayor (V), una sensible disminuida (vii°) y una tríada aumentada en el III.",
	},
	{
		key: "melodicMinor",
		name: "Escala menor melódica",
		intro:
			"Menor con la 6ª y la 7ª elevadas (forma ascendente). Es una escala «mezclada»: tiene tónica menor pero también acordes mayores en el IV y el V, y dos disminuidos al final.",
	},
	{
		key: "armonicMajor",
		name: "Escala mayor armónica",
		intro:
			"Es la escala mayor con la 6ª bajada. Conserva I y V mayores, pero se «presta» colores oscuros del modo menor, como el iv menor y el VI aumentado.",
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
 * Funciones y carácter de cada grado en cada escala. Es el mismo texto para
 * tríadas y séptimas: la tarjeta añade la cualidad calculada del acorde.
 */
export const DEGREE_DESCRIPTIONS = {
	major: [
		"Tónica. Es el centro de la tonalidad: transmite reposo y llegada. Casi toda progresión empieza o termina aquí.",
		"Supertónica. Acorde menor de preparación que conduce con naturalidad al V (el clásico ii–V–I del jazz).",
		"Mediante. Menor y de color suave; comparte dos notas con la tónica y puede sustituirla o llevar al vi o al IV.",
		"Subdominante. Mayor y abierto: aleja de la tónica y suele preceder al V o resolver directo a I (cadencia plagal).",
		"Dominante. Crea tensión que pide resolver a la tónica; con séptima es máxima por el tritono entre la 3ª y la 7ª.",
		"Superdominante, el relativo menor. Suena melancólico, comparte notas con el I y sirve de tónica alterna o de cadencia rota (V–vi).",
		"Sensible. Disminuido e inestable: su nota raíz tiende a subir a la tónica. Con séptima es semidisminuido y funciona como un V7 sin fundamental.",
	],
	armonicMinor: [
		"Tónica menor. Centro de reposo de la tonalidad menor; con séptima mayor suena misterioso y tenso, color típico de esta escala.",
		"Supertónica disminuida. Prepara la dominante en menor (ii°–V–i); con séptima es semidisminuido.",
		"Mediante aumentada. La única tríada aumentada de la escala: simétrica, ambigua y sin reposo, nace de la 7ª elevada.",
		"Subdominante menor. Oscuro y expresivo; la cadencia plagal menor (iv–i) es muy dramática.",
		"Dominante mayor. Es la razón de ser de esta escala: gracias a la 7ª elevada hay un V (o V7) mayor que resuelve con fuerza a i.",
		"Superdominante mayor. Aporta brillo inesperado dentro de la tonalidad menor; típico en la cadencia rota V–VI.",
		"Sensible disminuida. Con séptima es el acorde disminuido simétrico (dim7), muy inestable, que funciona como dominante y resuelve a i.",
	],
	melodicMinor: [
		"Tónica menor. Con séptima mayor, m(maj7), es el acorde más característico de la escala: menor pero luminoso, muy usado en jazz y bandas sonoras.",
		"Supertónica menor. Suena como el ii de una tonalidad mayor, lo que da un color más abierto que en la menor natural.",
		"Mediante aumentada. Tríada aumentada, flotante y sin reposo; con séptima mayor es un acorde muy etéreo.",
		"Subdominante mayor. Con séptima se vuelve dominante (IV7), el famoso «lidio dominante» del jazz.",
		"Dominante mayor. Como en la tonalidad mayor, resuelve con fuerza a la tónica menor sin necesidad de alterar nada.",
		"Disminuido. Con séptima es semidisminuido y corresponde al modo locrio ♮2, usado para improvisar sobre acordes m7♭5.",
		"Disminuido. Con séptima es semidisminuido y es la base de la escala alterada, que se toca sobre dominantes con tensiones (V7alt).",
	],
	armonicMajor: [
		"Tónica mayor. Reposo y estabilidad como en la mayor natural, pero con la 6ª bajada que da un matiz agridulce.",
		"Supertónica disminuida. Prepara la dominante con un color más tenso que el ii menor de la mayor natural.",
		"Mediante menor. Suave y ambiguo; comparte dos notas con la tónica.",
		"Subdominante menor. Es un «préstamo» del modo menor: la cadencia iv–I es nostálgica y muy usada en baladas y cine.",
		"Dominante mayor. Resuelve a la tónica con la misma fuerza que en la escala mayor natural.",
		"Submediante aumentada. Aparece por la 6ª bajada: tríada aumentada, inestable y soñadora, que suele resolver al V.",
		"Sensible disminuida. Con séptima es el acorde disminuido simétrico (dim7), que tensa y resuelve hacia el I.",
	],
};

/**
 * Modo que corresponde a cada grado de cada escala (el mismo orden que los acordes: grado I a VII).
 * Es el modo que se obtiene al tocar la escala empezando en ese grado.
 */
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
