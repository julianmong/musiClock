import { getPointPosition, getPointCoords, buildPolygonFromIndices, buildPetalPath, ROOT_OFFSET_DEGREES } from "../utils/geometryFunctions";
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

describe("getPointCoords", () => {
	it("devuelve los mismos valores que getPointPosition, pero como números", () => {
		const { top, left } = getPointPosition(5, 12, ROOT_OFFSET_DEGREES);
		const { x, y } = getPointCoords(5, 12, ROOT_OFFSET_DEGREES);
		expect(x).toBeCloseTo(parseFloat(left), 8);
		expect(y).toBeCloseTo(parseFloat(top), 8);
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

describe("buildPetalPath (no debe cruzar notas intermedias)", () => {
	// Reúne todos los puntos de un path "M x y Q cx cy x y Q cx cy x y Z"
	function sampleCurve(path, steps = 60) {
		const n = path.match(/-?\d+(\.\d+)?/g).map(Number);
		const [ax, ay, c1x, c1y, bx, by, c2x, c2y] = n;
		const q = (p0, p1, p2, t) => (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * p1 + t * t * p2;
		const pts = [];
		for (let i = 0; i <= steps; i++) {
			const t = i / steps;
			pts.push([q(ax, c1x, bx, t), q(ay, c1y, by, t)]);
			pts.push([q(bx, c2x, ax, t), q(by, c2y, ay, t)]);
		}
		return pts;
	}

	it("para cada intervalo de 1 a 11 semitonos, la curva no pasa por ninguna otra nota", () => {
		const noteRadius = 7.25; // los círculos miden 14.5% del reloj
		for (let target = 1; target <= 11; target++) {
			const pts = sampleCurve(buildPetalPath(0, target, 12, ROOT_OFFSET_DEGREES));
			for (let other = 1; other < 12; other++) {
				if (other === target) continue;
				const p = getPointPosition(other, 12, ROOT_OFFSET_DEGREES);
				const px = parseFloat(p.left);
				const py = parseFloat(p.top);
				const minDistance = Math.min(...pts.map(([x, y]) => Math.hypot(x - px, y - py)));
				expect(minDistance, `0 -> ${target} cruza la nota ${other}`).toBeGreaterThan(noteRadius);
			}
		}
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
