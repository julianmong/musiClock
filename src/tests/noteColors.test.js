import { NOTE_COLORS, getPitchClass, getNoteColor } from "../utils/noteColors";
import { makeChromaticScale } from "../utils/musicFunctions";
import { describe, expect, it } from "vitest";

describe("getPitchClass", () => {
	it("reconoce las notas naturales", () => {
		expect(["C", "D", "E", "F", "G", "A", "B"].map(getPitchClass)).toEqual([0, 2, 4, 5, 7, 9, 11]);
	});
	it("trata sostenidos y bemoles como la misma nota", () => {
		expect(getPitchClass("C#")).toBe(1);
		expect(getPitchClass("Db")).toBe(1);
		expect(getPitchClass("C#/Db")).toBe(1);
		expect(getPitchClass("Bb")).toBe(10);
		expect(getPitchClass("A#")).toBe(10);
	});
	it("devuelve null para nombres desconocidos", () => {
		expect(getPitchClass("")).toBeNull();
		expect(getPitchClass("X")).toBeNull();
	});
});

describe("getNoteColor", () => {
	it("hay 12 colores distintos", () => {
		expect(new Set(NOTE_COLORS).size).toBe(12);
	});
	it("una nota tiene siempre el mismo color, sea cual sea la raíz del reloj", () => {
		const onC = makeChromaticScale("C", "#");
		const onD = makeChromaticScale("D", "#");
		expect(getNoteColor(onC[2])).toBe(getNoteColor(onD[0])); // la D
		expect(getNoteColor("C#")).toBe(getNoteColor("Db"));
	});
	it("cada una de las 12 notas del reloj recibe un color diferente", () => {
		for (const accidental of ["#", "b", "#/b"]) {
			const colors = makeChromaticScale("F", accidental).map(getNoteColor);
			expect(new Set(colors).size).toBe(12);
		}
	});
});
