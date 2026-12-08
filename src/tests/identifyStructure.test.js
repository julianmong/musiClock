import { identifyStructure } from "../utils/musicFunctions";
import { describe, expect, it } from "vitest";

describe("identifyStructure", () => {
	it("returns null when fewer than 2 points are selected", () => {
		expect(identifyStructure([])).toBeNull();
		expect(identifyStructure([3])).toBeNull();
	});

	it("recognizes a perfect fifth interval (7 semitones)", () => {
		const result = identifyStructure([0, 7]);
		expect(result.type).toBe("interval");
		expect(result.key).toBe(7);
	});

	it("recognizes a major chord regardless of the order the non-root notes are clicked in", () => {
		// First click defines the root (0); the 3rd and 5th can come in any order after it.
		const result = identifyStructure([0, 7, 4]);
		expect(result.type).toBe("chord");
		expect(result.key).toBe("major");
	});

	it("recognizes a major scale built from the selected root", () => {
		// Root at index 2, offsets [0,2,4,5,7,9,11] -> absolute indices 2,4,6,7,9,11,1
		const result = identifyStructure([2, 4, 6, 7, 9, 11, 1]);
		expect(result.type).toBe("scale");
		expect(result.key).toBe("major");
	});

	it("returns a custom figure when the combination matches nothing known", () => {
		const result = identifyStructure([0, 1, 8]);
		expect(result.type).toBe("custom");
		expect(result.name).toBeNull();
	});
});
