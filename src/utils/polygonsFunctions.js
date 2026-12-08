import { polygonScales, polygonChords } from "../constants/constants";

export function drawAScale(scale) {
	switch (scale) {
		case "major":
			return polygonScales.major;
		case "minor":
			return polygonScales.minor;
		case "melodic-minor":
			return polygonScales.melodicMinor;
		case "armonic-minor":
			return polygonScales.armonicMinor;
		case "armonic-major":
			return polygonScales.armonicMajor;
		case "pentatonic-major":
			return polygonScales.pentatonicMajor;
		case "pentatonic-minor":
			return polygonScales.pentatonicMinor;
		case "st":
			return polygonScales.st;
		case "ts":
			return polygonScales.ts;
		case "augmented":
			return polygonScales.augmented;
		case "chromatic":
			return polygonScales.chromatic;
	}
}

export function drawAChord(scale) {
	switch (scale) {
		case "major":
			return polygonChords.major;
		case "minor":
			return polygonChords.minor;

		case "major6":
			return polygonChords.major6;

		case "sus2":
			return polygonChords.sus2;

		case "sus4":
			return polygonChords.sus4;

		case "sus4sus2":
			return polygonChords.sus4sus2;

		case "diminished":
			return polygonChords.diminished;

		case "augmented":
			return polygonChords.augmented;
		case "major7":
			return polygonChords.major7;
		case "dominant7":
			return polygonChords.dominant7;
		case "minor7":
			return polygonChords.minor7;
		case "minor7b5":
			return polygonChords.minor7b5;
		case "diminished7":
			return polygonChords.diminished7;
		case "augmented-maj7":
			return polygonChords.augmentedMaj7;
		case "augmented7":
			return polygonChords.augmented7;
	}
}
