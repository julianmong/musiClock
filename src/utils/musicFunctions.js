import { musicNotes } from "../constants/constants";
import { scales, chords, intervalsNames, scaleNames, chordNames } from "../constants/constants";

// BASE NOTES

export function makeChromaticScale(note, accidental = "#/b") {
	let indexNoteWithAccidental = 0;
	note = note.length > 2 ? note[0] + note[1] : note;
	for (let item in musicNotes) {
		if (Array.isArray(musicNotes[item]) && musicNotes[item].includes(note)) {
			indexNoteWithAccidental = item;
		}
	}

	const indexNote = note.length > 1 ? indexNoteWithAccidental : musicNotes.indexOf(note);

	let newChromaticScale = [...musicNotes.slice(indexNote, musicNotes.length).concat(musicNotes.slice(0, indexNote))];

	if (accidental === "#") {
		const newChromaticScaleWithSharps = [...newChromaticScale.map(note => (Array.isArray(note) ? note[0] : note))];
		return newChromaticScaleWithSharps;
	} else if (accidental === "b") {
		const newChromaticScaleWithFlats = [...newChromaticScale.map(note => (Array.isArray(note) ? note[1] : note))];
		return newChromaticScaleWithFlats;
	} else {
		newChromaticScale = newChromaticScale.map(note => (Array.isArray(note) ? note.join("/") : note));
	}
	return newChromaticScale;
}

export function makeMajorScale(note, accidental = "#/b") {
	const newChromaticScale = makeChromaticScale(note, accidental);
	const mayorScale = newChromaticScale.filter((note, index) => {
		if (index === 0 || index === 2 || index === 4 || index === 5 || index === 7 || index === 9 || index === 11) {
			return note;
		}
	});
	return mayorScale;
}
export function makeAnInterval(note, accidental = "#/b", interval) {
	const newChromaticScale = makeChromaticScale(note, accidental);
	const newInterval = newChromaticScale.filter((note, index) => {
		if (index === 0 || index === parseInt(interval)) {
			return note;
		}
	});
	return newInterval.length === 1 ? newInterval.concat(newInterval) : newInterval;
}

export function makeChord(note, accidental = "#/b", chord) {
	const newChromaticScale = makeChromaticScale(note, accidental);
	const newScale = newChromaticScale.filter((note, index) => {
		switch (chord) {
			case "major":
				return chords.major.includes(index);
			case "minor":
				return chords.minor.includes(index);
			case "major6":
				return chords.major6.includes(index);
			case "sus2":
				return chords.sus2.includes(index);
			case "sus4":
				return chords.sus4.includes(index);
			case "sus4sus2":
				return chords.sus4sus2.includes(index);
			case "diminished":
				return chords.diminished.includes(index);
			case "augmented":
				return chords.augmented.includes(index);
			case "major7":
				return chords.major7.includes(index);
			case "dominant7":
				return chords.dominant7.includes(index);
			case "minor7":
				return chords.minor7.includes(index);
			case "minor7b5":
				return chords.minor7b5.includes(index);
			case "diminished7":
				return chords.diminished7.includes(index);
			case "augmented-maj7":
				return chords.augmentedMaj7.includes(index);
			case "augmented7":
				return chords.augmented7.includes(index);
		}
	});
	return newScale;
}

function arraysHaveSameValues(a, b) {
	return a.length === b.length && a.every((value, index) => value === b[index]);
}

/**
 * Dada una secuencia de índices seleccionados sobre el reloj (posiciones
 * dentro de la escala cromática rotada, 0-11), intenta reconocer si la
 * figura resultante corresponde a un intervalo, acorde o escala ya
 * definidos, tomando el primer índice seleccionado como nota fundamental.
 *
 * Devuelve { type: "interval"|"chord"|"scale"|"custom", key, name }.
 */
export function identifyStructure(selectedIndices) {
	if (!selectedIndices || selectedIndices.length < 2) {
		return null;
	}

	const root = selectedIndices[0];
	const offsets = [...new Set(selectedIndices.map(index => ((index - root) % 12 + 12) % 12))].sort(
		(a, b) => a - b
	);

	if (offsets.length === 2) {
		const semitones = offsets[1];
		return { type: "interval", key: semitones, name: intervalsNames[semitones] };
	}

	for (const [key, indices] of Object.entries(chords)) {
		if (arraysHaveSameValues(offsets, [...indices].sort((a, b) => a - b))) {
			return { type: "chord", key, name: chordNames[key] };
		}
	}

	for (const [key, indices] of Object.entries(scales)) {
		if (arraysHaveSameValues(offsets, [...indices].sort((a, b) => a - b))) {
			return { type: "scale", key, name: scaleNames[key] };
		}
	}

	return { type: "custom", key: null, name: null };
}

export function makeScale(note, accidental = "#/b", scale) {
	const newChromaticScale = makeChromaticScale(note, accidental);
	const newScale = newChromaticScale.filter((note, index) => {
		switch (scale) {
			case "major":
				return scales.major.includes(index);
			case "minor":
				return scales.minor.includes(index);
			case "melodic-minor":
				return scales.melodicMinor.includes(index);
			case "armonic-minor":
				return scales.armonicMinor.includes(index);
			case "armonic-major":
				return scales.armonicMajor.includes(index);
			case "pentatonic-major":
				return scales.pentatonicMajor.includes(index);
			case "pentatonic-minor":
				return scales.pentatonicMinor.includes(index);
			case "st":
				return scales.st.includes(index);
			case "ts":
				return scales.ts.includes(index);
			case "augmented":
				return scales.augmented.includes(index);
			case "chromatic":
				return scales.chromatic.includes(index);
		}
	});
	return newScale;
}

/**
 * Devuelve la etiqueta corta de un intervalo dado su número de semitonos
 * (0-12), tomando solo la parte antes del guion en intervalsNames
 * (p.ej. "3M - Tercera Mayor" -> "3M").
 */
export function getIntervalShortLabel(semitones) {
	// En fórmulas de acordes, el grado 0 es la fundamental (raíz), no un "unísono".
	if (semitones === 0) return "R";
	const label = intervalsNames[semitones];
	if (!label) return "";
	return label.includes(" - ") ? label.split(" - ")[0] : label;
}

/**
 * Dada una lista ordenada de índices (0-11) que forman una escala,
 * devuelve su patrón de tonos (T) y semitonos (st) entre grados
 * consecutivos, p.ej. la escala mayor -> "T - T - st - T - T - T - st".
 */
export function getStepPattern(indices, lang = "es") {
	// En español: T = tono, st = semitono. En inglés: W = whole step, H = half step.
	const stepLabels = lang === "en" ? { 1: "H", 2: "W", 3: "W+H" } : { 1: "st", 2: "T", 3: "T+st" };
	const unit = lang === "en" ? "H" : "st";
	const withWrap = [...indices, indices[0] + 12];
	const diffs = withWrap.slice(1).map((value, index) => value - withWrap[index]);
	return diffs.map(diff => stepLabels[diff] || `${diff}${unit}`).join(" - ");
}
