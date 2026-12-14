import { describe, it, expect } from "vitest";
import { parseNote, getStaffNotes } from "../utils/intervalStaff";
import { intervalExamples } from "../constants/intervalExamples";

describe("parseNote", () => {
	it("lee letra y alteración", () => {
		expect(parseNote("C")).toEqual({ letter: 0, accidental: 0 });
		expect(parseNote("Bb")).toEqual({ letter: 6, accidental: -1 });
		expect(parseNote("C#/Db")).toEqual({ letter: 0, accidental: 1 });
	});
});

describe("getStaffNotes", () => {
	it("una segunda menor sube una posición diatónica", () => {
		const [a, b] = getStaffNotes(["D", "Eb"], 1);
		expect(b.step - a.step).toBe(1);
		expect(b.midi - a.midi).toBe(1);
	});
	it("la octava queda una octava más arriba", () => {
		const [a, b] = getStaffNotes(["G", "G"], 12);
		expect(b.step - a.step).toBe(7);
	});
	it("el unísono repite la nota", () => {
		const [a, b] = getStaffNotes(["F", "F"], 0);
		expect(a.step).toBe(b.step);
	});
	it("un intervalo descendente coloca la segunda nota más abajo", () => {
		const [a, b] = getStaffNotes(["D", "Ab"], -6, 5);
		expect(b.midi - a.midi).toBe(-6);
		expect(b.step < a.step).toBe(true);
	});
});

describe("ejemplos de intervalos", () => {
	it("hay uno por cada intervalo de 0 a 12 semitonos, en orden", () => {
		expect(intervalExamples.map(example => example.semitones)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
	});
	it("las notas de cada ejemplo forman exactamente el intervalo de su tarjeta", () => {
		for (const example of intervalExamples) {
			const [a, b] = getStaffNotes(example.notes, example.direction * example.semitones, example.firstOctave);
			expect(b.midi - a.midi).toBe(example.direction * example.semitones);
		}
	});
	it("cada ejemplo tiene video y un fragmento válido", () => {
		for (const { videoId, start, end } of intervalExamples) {
			expect(videoId.length).toBe(11);
			expect(end > start).toBe(true);
		}
	});
});
