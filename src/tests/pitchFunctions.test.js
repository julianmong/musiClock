import { toPlayableName, getPitch, getPitches } from "../utils/pitchFunctions";
import { makeChromaticScale } from "../utils/musicFunctions";
import { describe, expect, it } from "vitest";

describe("toPlayableName", () => {
	it("toma la primera grafía de un enarmónico", () => {
		expect(toPlayableName("C#/Db")).toBe("C#");
		expect(toPlayableName("Db")).toBe("Db");
		expect(toPlayableName("C")).toBe("C");
	});
});

describe("getPitch / getPitches", () => {
	it("con raíz C todo queda en la misma octava", () => {
		const notes = makeChromaticScale("C", "#");
		expect(getPitches(notes, [0, 4, 7], 3)).toEqual(["C3", "E3", "G3"]);
	});

	it("con raíz D las notas posteriores a C pasan a la octava siguiente (siempre asciende)", () => {
		const notes = makeChromaticScale("D", "#");
		expect(getPitches(notes, [0, 7, 10], 3)).toEqual(["D3", "A3", "C4"]);
	});

	it("ordena de grave a agudo y puede cerrar con la octava", () => {
		const notes = makeChromaticScale("A", "b");
		expect(getPitches(notes, [7, 0], 3, { closeWithOctave: true })).toEqual(["A3", "E4", "A4"]);
	});

	it("getPitch devuelve null para índices fuera del reloj", () => {
		expect(getPitch(makeChromaticScale("C", "#"), 20, 3)).toBeNull();
	});
});
