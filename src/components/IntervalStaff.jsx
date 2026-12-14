import { getStaffNotes } from "../utils/intervalStaff";

const LINE_BOTTOM_Y = 54; // E4, primera línea del pentagrama
const HALF_SPACE = 3.5;
const BOTTOM_STEP = 30;
const NOTE_XS = [78, 118];
const yOf = step => LINE_BOTTOM_Y - (step - BOTTOM_STEP) * HALF_SPACE;

// Clave de sol dibujada con trazos (no depende de ninguna fuente tipográfica).
const CLEF_PATH =
	"M16 66 C16 71 9 72 9 67.5 C9 64.5 13 64 14 67 C15.5 50 18.5 32 19 20 C19.5 11 15 9 13.5 14 C12 19 18 29 22 38 C26 47 25 56 17.5 56 C10 56 8 47 13 43 C18 39 24 43 22 48.5 C20.5 52 15.5 51 16 47";

const ledgerSteps = step => {
	const steps = [];
	if (step <= 28) for (let s = 28; s >= step; s -= 2) steps.push(s);
	if (step >= 40) for (let s = 40; s <= step; s += 2) steps.push(s);
	return steps;
};

/**
 * Pequeño fragmento de pentagrama (clave de sol) con las dos notas reales que suenan en el fragmento
 * de la canción. `noteNames` = ["D", "Eb"]; `direction` 1 sube y -1 baja.
 */
const IntervalStaff = ({ noteNames, semitones, direction = 1, firstOctave = 4, label }) => {
	const notes = getStaffNotes(noteNames, direction * semitones, firstOctave);
	if (!notes) return null;

	return (
		<svg
			className="interval-staff"
			viewBox="0 0 150 84"
			role="img"
			aria-label={label}
			preserveAspectRatio="xMidYMid meet"
		>
			<g className="staff-lines">
				{[0, 1, 2, 3, 4].map(line => (
					<line key={line} x1="3" x2="147" y1={LINE_BOTTOM_Y - line * 7} y2={LINE_BOTTOM_Y - line * 7} />
				))}
			</g>
			<path className="staff-clef" d={CLEF_PATH} />
			{notes.map((note, index) => {
				const x = NOTE_XS[index];
				const y = yOf(note.step);
				const stemUp = note.step < 34;
				const stemX = stemUp ? x + 4.6 : x - 4.6;
				return (
					<g key={index} className={`staff-note ${index === 0 ? "is-root" : "is-top"}`}>
						{ledgerSteps(note.step).map(step => (
							<line key={step} className="staff-ledger" x1={x - 9} x2={x + 9} y1={yOf(step)} y2={yOf(step)} />
						))}
						{note.accidental !== 0 && (
							<text className="staff-accidental" x={x - 15} y={y + 4.5}>
								{note.accidental > 0 ? "\u266F" : "\u266D"}
							</text>
						)}
						<ellipse className="staff-head" cx={x} cy={y} rx="5.2" ry="3.7" transform={`rotate(-20 ${x} ${y})`} />
						<line className="staff-stem" x1={stemX} x2={stemX} y1={y} y2={stemUp ? y - 24 : y + 24} />
					</g>
				);
			})}
		</svg>
	);
};

export default IntervalStaff;
