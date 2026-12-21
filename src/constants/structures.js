// Fórmulas de grados (relativas a la escala mayor) de las escalas y acordes de Chromaclock.
// Sirven para mostrar la estructura sin nombres de nota en el panel del reloj.
export const scaleFormulas = {
	chromatic: ["1", "♭2", "2", "♭3", "3", "4", "♯4", "5", "♭6", "6", "♭7", "7"],
	major: ["1", "2", "3", "4", "5", "6", "7"],
	minor: ["1", "2", "♭3", "4", "5", "♭6", "♭7"],
	"melodic-minor": ["1", "2", "♭3", "4", "5", "6", "7"],
	"armonic-minor": ["1", "2", "♭3", "4", "5", "♭6", "7"],
	"armonic-major": ["1", "2", "3", "4", "5", "♭6", "7"],
	"pentatonic-major": ["1", "2", "3", "5", "6"],
	"pentatonic-minor": ["1", "♭3", "4", "5", "♭7"],
	st: ["1", "♭2", "♭3", "3", "♯4", "5", "6", "♭7"],
	ts: ["1", "2", "♭3", "4", "♭5", "♭6", "6", "7"],
	augmented: ["1", "2", "3", "♯4", "♯5", "♭7"],
};

export const chordFormulas = {
	major: ["1", "3", "5"],
	minor: ["1", "♭3", "5"],
	major6: ["1", "3", "6"],
	sus2: ["1", "2", "5"],
	sus4: ["1", "4", "5"],
	sus4sus2: ["1", "2", "4", "5"],
	diminished: ["1", "♭3", "♭5"],
	augmented: ["1", "3", "♯5"],
	major7: ["1", "3", "5", "7"],
	dominant7: ["1", "3", "5", "♭7"],
	minor7: ["1", "♭3", "5", "♭7"],
	minor7b5: ["1", "♭3", "♭5", "♭7"],
	diminished7: ["1", "♭3", "♭5", "♭♭7"],
	"augmented-maj7": ["1", "3", "♯5", "7"],
	augmented7: ["1", "3", "♯5", "♭7"],
};

// Sufijo del cifrado de cada acorde (se antepone la nota raíz: C + m7 = Cm7).
export const chordSymbols = {
	major: "",
	minor: "m",
	major6: "6",
	sus2: "sus2",
	sus4: "sus4",
	sus4sus2: "sus4sus2",
	diminished: "dim",
	augmented: "aug",
	major7: "maj7",
	dominant7: "7",
	minor7: "m7",
	minor7b5: "m7♭5",
	diminished7: "dim7",
	"augmented-maj7": "aug(maj7)",
	augmented7: "aug7",
};
