import { useStore } from "../store";
import "../styles/dial.css";
import "../styles/clock.css";
import { playNote, playChord, playSequence, getPitch, getPitches, stopAll } from "../utils/audioEngine";
import { getPointPosition, getPointCoords, ROOT_OFFSET_DEGREES } from "../utils/geometryFunctions";
import FlowLayer from "./FlowLayer";
import ClockStickers from "./ClockStickers";
import PetalFigure from "./PetalFigure";
import { useOctaveKeys } from "../hooks/useKeyboardPiano";
import { useSustainedPiano } from "../hooks/useSustainedPiano";
import { getNoteColor, isAccidental } from "../utils/noteColors";
import { useNoteGlow } from "../hooks/useNoteGlow";
import { useEffect, useState } from "react";
import KeyCaps from "./KeyCaps";
import KeyHint from "./KeyHint";

const OCTAVE_OPTIONS = [2, 3, 4, 5, 6];
const TOTAL_NOTES = 12;

/**
 * Clock se usa en Intervalos, Escalas y Acordes.
 *
 * - Si se recibe `intervalSemitones` (0-12), se activa el "modo intervalo":
 *   en vez de rellenar un polígono se dibuja una curva (pétalo) entre la
 *   raíz y la nota destino, salvo casos especiales: 0 (unísono, un punto)
 *   y 12 (octava, un anillo completo).
 * - Si no, se usa el modo clásico de `polygon` (clip-path), para escalas
 *   y acordes de 3+ notas.
 */
const Clock = ({ polygon, notesAvailable, intervalSemitones, showHarmonic = true, stickers = true, selector, children }) => {
	const baseNotes = useStore(store => store.baseNotes);
	const baseAccidental = useStore(store => store.baseAccidental);
	const setBaseNotes = useStore(store => store.setBaseNotes);
	const setBaseAccidental = useStore(store => store.setBaseAccidental);
	const [octave, setOctave] = useState(4);
	const { isGlowing, flash, press, release, flashChord, flashSequence } = useNoteGlow();
	const isIntervalMode = intervalSemitones !== undefined && intervalSemitones !== null;

	// Puntos que recorre la animación en escalas y acordes: las notas de la estructura.
	const flowPoints =
		!isIntervalMode && polygon && notesAvailable
			? baseNotes
				.map((note, index) => (notesAvailable.includes(note) ? index : -1))
				.filter(index => index >= 0)
				.map(index => {
					const { x, y } = getPointCoords(index, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
					return [x, y];
				})
			: [];

	const handleAccidental = e => {
		setBaseAccidental(e.target.value);
		setBaseNotes(baseNotes[0], e.target.value);
	};
	const handleRootNote = e => {
		setBaseNotes(e.target.value, baseAccidental);
		setBaseAccidental(baseAccidental);
	};
	const handleOctave = e => setOctave(Number(e.target.value));

	// En modo intervalo solo suenan la raíz y la nota destino (12 semitonos
	// = la misma raíz, una octava arriba); en escalas y acordes, las notas
	// que pertenecen a la estructura.
	const intervalTargetIndex = isIntervalMode ? ((parseInt(intervalSemitones) % 12) + 12) % 12 : null;

	const isNoteDisabled = index => {
		if (index === 0) return false;
		if (isIntervalMode) return index !== intervalTargetIndex;
		if (!notesAvailable) return false;
		return !notesAvailable.includes(baseNotes[index]);
	};

	const playNoteAtIndex = index => {
		if (!baseNotes[index] || isNoteDisabled(index)) return;
		if (playNote(getPitch(baseNotes, index, octave))) flash(index);
	};

	// Notas que forman la figura actual: raíz + destino (intervalo) o las
	// notas de la escala/acorde. La octava justa se cierra una octava arriba.
	const structureIndices = isIntervalMode
		? [...new Set([0, intervalTargetIndex])]
		: baseNotes.map((note, index) => (notesAvailable?.includes(note) || index === 0 ? index : -1)).filter(i => i >= 0);
	const closesWithOctave = isIntervalMode && parseInt(intervalSemitones) === 12;
	const structurePitches = () => getPitches(baseNotes, structureIndices, octave, { closeWithOctave: closesWithOctave });
	const sequenceIndices = [...structureIndices].sort((a, b) => a - b).concat(closesWithOctave ? [0] : []);
	const playMelodic = () => {
		if (playSequence(structurePitches())) flashSequence(sequenceIndices);
	};
	const playHarmonic = () => {
		if (playChord(structurePitches())) flashChord(structureIndices);
	};

	// Al salir de la página no debe quedar nada sonando.
	useEffect(() => stopAll, []);

	// Teclado: la nota suena mientras la tecla está pulsada (acordes de hasta 7 notas).
	useSustainedPiano({
		resolvePitch: index => (!baseNotes[index] || isNoteDisabled(index) ? null : getPitch(baseNotes, index, octave)),
		glow: { press, release },
	});
	useOctaveKeys(setOctave, OCTAVE_OPTIONS[0], OCTAVE_OPTIONS[OCTAVE_OPTIONS.length - 1]);

	const renderIntervalFigure = () => {
		const semitones = parseInt(intervalSemitones);

		if (semitones === 0) {
			const p = getPointPosition(0, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
			return (
				<svg className="interval-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
					<circle cx={parseFloat(p.left)} cy={parseFloat(p.top)} r="5" className="interval-unison-dot" />
				</svg>
			);
		}

		if (semitones === 12) {
			return (
				<svg className="interval-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
					<circle cx="50" cy="50" r="47" className="interval-octave-ring" />
				</svg>
			);
		}

		return <PetalFigure indexA={0} indexB={intervalTargetIndex} />;
	};

	return (
		<section className="clock-container">
			<div className="clock-layout">
				<ClockStickers mode={stickers} selector={selector}>
				<div className="clock has-key-caps">
					{isIntervalMode ? (
						renderIntervalFigure()
					) : (
						<div
							className="music-scale-figure"
							style={{ clipPath: polygon ? polygon : "polygon(0% 0%, 0% 0%)" }}
						>
							<FlowLayer points={flowPoints} />
						</div>
					)}

					{baseNotes.map((note, index) => {
						const disabled = isNoteDisabled(index);
						const { top, left } = getPointPosition(index, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
						return (
							<button
								key={note}
								className={`note-point${index === 0 ? " is-root" : ""}${disabled && index !== 0 ? " is-disabled" : ""}${isGlowing(index) ? " is-glowing" : ""}`}
								onClick={() => playNoteAtIndex(index)}
								disabled={index === 0 ? false : disabled}
								style={{ top, left, "--note-color": getNoteColor(note) }}
							>
								{note}
							</button>
						);
					})}
					<KeyCaps
						isPressed={isGlowing}
						isMuted={index => index !== 0 && isNoteDisabled(index)}
						isSharp={index => isAccidental(baseNotes[index])}
						noteColor={index => getNoteColor(baseNotes[index])}
					/>
				</div>
				</ClockStickers>

				<div className="clock-side">
					<section className="controls">
						<label className="control-field">
							<span className="control-label">Raíz</span>
							<select name="musicNotes" id="music-notes" onChange={handleRootNote} value={baseNotes[0]}>
								{baseNotes.map(note => (
									<option key={note}>{note}</option>
								))}
							</select>
						</label>
						<label className="control-field">
							<span className="control-label">Alteración</span>
							<select name="accidentals" id="accidentals" onChange={handleAccidental} value={baseAccidental}>
								<option value="#/b">Enarmónicos (#/b)</option>
								<option value="#">Sostenidos (#)</option>
								<option value="b">Bemoles (b)</option>
							</select>
						</label>
						<select name="octave" id="octave" onChange={handleOctave} value={octave}>
							{OCTAVE_OPTIONS.map(opt => (
								<option key={opt} value={opt}>
									Octava {opt}
								</option>
							))}
						</select>
					</section>
					<div className="play-controls">
						<button type="button" className="play-button" onClick={playMelodic}>
							<span className="play-icon" aria-hidden="true" />Melódico
						</button>
						{showHarmonic && (
							<button type="button" className="play-button" onClick={playHarmonic}>
								<span className="play-icon" aria-hidden="true" />Armónico
							</button>
						)}
					</div>
					<KeyHint />
					{children}
				</div>
			</div>
		</section>
	);
};
export default Clock;
