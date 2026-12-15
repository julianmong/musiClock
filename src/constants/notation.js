// Cifrado americano: letra -> nombre en solfeo
export const NOTATION = [
	["A", "La"],
	["B", "Si"],
	["C", "Do"],
	["D", "Re"],
	["E", "Mi"],
	["F", "Fa"],
	["G", "Sol"],
];

// Alteraciones que acompañan a las letras (C♯ = Do sostenido, B♭ = Si bemol, C♮ = Do natural)
export const ACCIDENTALS = [
	["♯", "Sostenido", "sube un semitono"],
	["♭", "Bemol", "baja un semitono"],
	["♮", "Becuadro", "cancela la alteración"],
];
