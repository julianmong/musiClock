import { getPointPosition, buildPolygonFromIndices, buildPetalPath, ROOT_OFFSET_DEGREES } from "../utils/geometryFunctions";
import { describe, expect, it } from "vitest";

describe("getPointPosition", () => {
	it("places index 0 at 12 o'clock (top-center) with no offset", () => {
		const { top, left } = getPointPosition(0, 12);
		expect(parseFloat(top)).toBeCloseTo(0, 5);
		expect(parseFloat(left)).toBeCloseTo(50, 5);
	});

	it("places index 3 at 3 o'clock (right-center) with no offset", () => {
		const { top, left } = getPointPosition(3, 12);
		expect(parseFloat(top)).toBeCloseTo(50, 5);
		expect(parseFloat(left)).toBeCloseTo(100, 5);
	});

	it("works for a different total, e.g. a 4-point clock (for 4/4 rhythm)", () => {
		const { top, left } = getPointPosition(1, 4);
		expect(parseFloat(top)).toBeCloseTo(50, 5);
		expect(parseFloat(left)).toBeCloseTo(100, 5);
	});

	it("with ROOT_OFFSET_DEGREES (-60), places index 0 near the 10 o'clock position", () => {
		const { top, left } = getPointPosition(0, 12, ROOT_OFFSET_DEGREES);
		expect(parseFloat(top)).toBeCloseTo(25, 1);
		expect(parseFloat(left)).toBeCloseTo(6.7, 1);
	});
});

describe("buildPolygonFromIndices", () => {
	it("returns a placeholder polygon with fewer than 2 selected points", () => {
		expect(buildPolygonFromIndices([], 12)).toBe("polygon(0% 0%, 0% 0%)");
		expect(buildPolygonFromIndices([0], 12)).toBe("polygon(0% 0%, 0% 0%)");
	});

	it("builds one coordinate pair per selected index, in selection order", () => {
		const polygon = buildPolygonFromIndices([0, 4, 7], 12);
		const coordPairs = polygon.replace("polygon(", "").replace(")", "").split(", ");
		expect(coordPairs).toHaveLength(3);
	});
});

describe("buildPetalPath", () => {
	it("starts and ends the path at the first point (closed petal shape)", () => {
		const path = buildPetalPath(0, 7, 12, ROOT_OFFSET_DEGREES);
		expect(path.startsWith("M ")).toBe(true);
		expect(path.trim().endsWith("Z")).toBe(true);
	});

	it("degenerates to a single point when both indices are the same (unison)", () => {
		const path = buildPetalPath(0, 0, 12, ROOT_OFFSET_DEGREES);
		const point = getPointPosition(0, 12, ROOT_OFFSET_DEGREES);
		expect(path).toContain(`${parseFloat(point.left)} ${parseFloat(point.top)}`);
	});
});
