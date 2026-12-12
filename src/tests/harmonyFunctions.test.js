import { getDegreeChord, getScaleDegrees, getChordSymbol, getChordNotesLabel, HARMONIC_SCALES, DEGREE_DESCRIPTIONS } from "../utils/harmonyFunctions";
import { makeChromaticScale } from "../utils/musicFunctions";
import { describe, expect, it } from "vitest";

const triads = key => getScaleDegrees(key, 3).map(chord => chord.numeral);
const sevenths = key => getScaleDegrees(key, 4).map(chord => chord.numeral);

describe("tríadas de cada escala", () => {
	it("mayor natural", () => {
		expect(triads("major")).toEqual(["I", "ii", "iii", "IV", "V", "vi", "vii°"]);
	});
	it("menor armónica", () => {
		expect(triads("armonicMinor")).toEqual(["i", "ii°", "III+", "iv", "V", "VI", "vii°"]);
	});
	it("menor melódica", () => {
		expect(triads("melodicMinor")).toEqual(["i", "ii", "III+", "IV", "V", "vi°", "vii°"]);
	});
	it("mayor armónica", () => {
		expect(triads("armonicMajor")).toEqual(["I", "ii°", "iii", "iv", "V", "VI+", "vii°"]);
	});
});

describe("séptimas de cada escala", () => {
	it("mayor natural", () => {
		expect(sevenths("major")).toEqual(["Imaj7", "ii7", "iii7", "IVmaj7", "V7", "vi7", "viiø7"]);
	});
	it("menor armónica", () => {
		expect(sevenths("armonicMinor")).toEqual(["i(maj7)", "iiø7", "III+maj7", "iv7", "V7", "VImaj7", "vii°7"]);
	});
	it("menor melódica", () => {
		expect(sevenths("melodicMinor")).toEqual(["i(maj7)", "ii7", "III+maj7", "IV7", "V7", "viø7", "viiø7"]);
	});
	it("mayor armónica", () => {
		expect(sevenths("armonicMajor")).toEqual(["Imaj7", "iiø7", "iii7", "iv(maj7)", "V7", "VI+maj7", "vii°7"]);
	});
});

describe("getDegreeChord", () => {
	it("devuelve los índices de las notas del acorde, apilando terceras", () => {
		expect(getDegreeChord("major", 4, 3).indices).toEqual([7, 11, 2]); // G B D
		expect(getDegreeChord("major", 4, 4).indices).toEqual([7, 11, 2, 5]); // G B D F
	});
	it("nunca hay estructuras sin clasificar", () => {
		for (const { key } of HARMONIC_SCALES) {
			for (const size of [3, 4]) {
				getScaleDegrees(key, size).forEach(chord => expect(chord.quality).not.toBe("custom"));
			}
		}
	});
	it("arma el cifrado y las notas con la raíz elegida", () => {
		const notes = makeChromaticScale("C", "#");
		const chord = getDegreeChord("major", 1, 4);
		expect(getChordSymbol(chord, notes)).toBe("Dm7");
		expect(getChordNotesLabel(chord, notes)).toBe("D - F - A - C");
	});
	it("cada escala tiene los 7 textos de grado", () => {
		for (const { key } of HARMONIC_SCALES) expect(DEGREE_DESCRIPTIONS[key]).toHaveLength(7);
	});
});
