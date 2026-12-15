import { describe, it, expect } from "vitest";
import { HARMONIC_SCALES, DEGREE_MODES } from "../utils/harmonyFunctions";

describe("DEGREE_MODES", () => {
	it("tiene un modo por cada grado de cada escala de la sección", () => {
		HARMONIC_SCALES.forEach(scale => {
			expect(DEGREE_MODES[scale.key]).toHaveLength(7);
			DEGREE_MODES[scale.key].forEach(mode => expect(mode.length > 0).toBe(true));
		});
	});

	it("la escala mayor natural usa los siete modos griegos en orden", () => {
		expect(DEGREE_MODES.major).toEqual(["Jónico", "Dórico", "Frigio", "Lidio", "Mixolidio", "Eólico", "Locrio"]);
	});
});
