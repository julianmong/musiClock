import { closedPerimeter, arrivalFractions, toFigureFrame, buildFlowModel } from "../utils/flowFunctions";
import { describe, expect, it } from "vitest";

const square = [
	[0, 0],
	[10, 0],
	[10, 10],
	[0, 10],
];

describe("closedPerimeter", () => {
	it("suma los lados y vuelve al primer punto", () => {
		expect(closedPerimeter(square)).toBeCloseTo(40, 8);
	});
	it("con dos puntos recorre ida y vuelta", () => {
		expect(closedPerimeter([[0, 0], [10, 0]])).toBeCloseTo(20, 8);
	});
});

describe("arrivalFractions", () => {
	it("empieza en 0 y llega a cada punto según la distancia recorrida", () => {
		const f = arrivalFractions(square);
		expect(f[0]).toBe(0);
		expect(f[1]).toBeCloseTo(0.25, 8);
		expect(f[2]).toBeCloseTo(0.5, 8);
		expect(f[3]).toBeCloseTo(0.75, 8);
	});
	it("con puntos repetidos no divide entre cero", () => {
		expect(arrivalFractions([[1, 1], [1, 1]])).toEqual([0, 0]);
	});
});

describe("toFigureFrame", () => {
	it("con inset 0 no cambia los puntos", () => {
		expect(toFigureFrame([[10, 20]], 0)).toEqual([[10, 20]]);
	});
	it("con inset 2.5 el borde del reloj queda en -2.63 y el centro sigue en 50", () => {
		const [edge, center] = toFigureFrame([[0, 50], [50, 50]], 2.5);
		expect(edge[0]).toBeCloseTo(-2.5 / 0.95, 6);
		expect(center[0]).toBeCloseTo(50, 6);
	});
});

describe("buildFlowModel", () => {
	it("genera un recorrido cerrado que pasa por todos los puntos", () => {
		const model = buildFlowModel(square);
		expect(model.motionPath.startsWith("M 0 0 L 10 0")).toBe(true);
		expect(model.motionPath.endsWith("Z")).toBe(true);
		expect(model.points).toHaveLength(4);
	});
	it("la duración queda entre 5 y 16 segundos", () => {
		expect(buildFlowModel(square).duration).toBe(5);
		const big = [[0, 0], [100, 0], [100, 100], [0, 100], [50, 50]];
		const d = buildFlowModel(big).duration;
		expect(d).toBeGreaterThanOrEqual(5);
		expect(d).toBeLessThanOrEqual(16);
	});
	it("los instantes de llegada van de 0 a menos de una vuelta, en orden", () => {
		const { points, duration } = buildFlowModel(square);
		expect(points[0].arrival).toBe(0);
		for (let i = 1; i < points.length; i++) {
			expect(points[i].arrival).toBeGreaterThan(points[i - 1].arrival);
			expect(points[i].arrival).toBeLessThan(duration);
		}
	});
	it("usa el path recibido (p.ej. la curva de un intervalo) en vez de rectas", () => {
		const curve = "M 0 0 Q 5 5 10 0 Z";
		expect(buildFlowModel([[0, 0], [10, 0]], { path: curve }).motionPath).toBe(curve);
	});
});
