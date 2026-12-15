import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";
import { scales } from "../constants/constants";
import { getPointPosition, getPointCoords, buildPolygonFromIndices, ROOT_OFFSET_DEGREES } from "../utils/geometryFunctions";
import { getScaleDegrees, getChordSymbol, getChordNotesLabel, HARMONIC_SCALES } from "../utils/harmonyFunctions";
import {
	playNote,
	playChord,
	playSequence,
	playChordSequence,
	getPitch,
	getPitches,
	getAscendingPitches,
	stopAll,
	CHORD_STEP_MS,
} from "../utils/audioEngine";
import FlowLayer from "./FlowLayer";
import { useOctaveKeys } from "../hooks/useKeyboardPiano";
import { useSustainedPiano } from "../hooks/useSustainedPiano";
import { getNoteColor, isAccidental } from "../utils/noteColors";
import KeyCaps from "./KeyCaps";
import ClockStickers from "./ClockStickers";
import KeyHint from "./KeyHint";
import { useNoteGlow } from "../hooks/useNoteGlow";
import "../styles/dial.css";
import "../styles/clock.css";
import "../styles/scaleChord.css";

const OCTAVE_OPTIONS = [2, 3, 4, 5, 6];
const TOTAL_NOTES = 12;

/**
 * Un color por grado (I a VII). Son tonos vintage suavizados (mostaza, terracota, verde agua, azul polvo, lila,
 * lima y rosa) para que resalten sobre la figura oscura de la escala y sobre el papel.
 */
export const DEGREE_COLORS = ["#f2c14e", "#ec8468", "#7fcdbb", "#8fb6e6", "#c7a2de", "#b9cc6e", "#f2a7ba"];

// La figura de la escala ocupa el 95 % del reloj; los acordes se dibujan en el
// mismo marco para que sus vértices coincidan con los de la escala.
const frame = value => 2.5 + 0.95 * value;

/**
 * Reloj de la sección Relación Escala-Acorde.
 *
 *  - `scaleKey`: escala pintada en el reloj (major, armonicMinor...).
 *  - `degree`: "none" (solo la escala), 0-6 (un grado) o "all" (los siete a la vez).
 *  - `size`: 3 (tríadas) o 4 (séptimas).
 *  - `onSelectDegree(valor)`: "none", 0-6 o "all" (botones de grados bajo el reloj).
 *  - `onSelectScale(clave)` / `onChangeSize(3 | 4)`: selector de escala y botones Tríadas / Séptimas.
 *
 * Todo el panel (tipo de acorde, reloj, grados, selectores y reproducción) vive aquí.
 */
const ScaleChordClock = ({ scaleKey, degree, size, onSelectDegree, onSelectScale, onChangeSize }) => {
	const baseNotes = useStore(store => store.baseNotes);
	const baseAccidental = useStore(store => store.baseAccidental);
	const setBaseNotes = useStore(store => store.setBaseNotes);
	const setBaseAccidental = useStore(store => store.setBaseAccidental);
	const [octave, setOctave] = useState(4);
	const { isGlowing, press, release, flash, flashChord, flashSequence, flashChordSequence } = useNoteGlow();
	// Grado que está sonando en armónico: solo su insignia brilla y su numeral aparece en el centro.
	const [playingDegree, setPlayingDegree] = useState(null);
	const degreeTimers = useRef([]);
	const clearDegreeTimers = () => {
		degreeTimers.current.forEach(clearTimeout);
		degreeTimers.current = [];
		setPlayingDegree(null);
	};
	const showDegrees = degrees => {
		clearDegreeTimers();
		degrees.forEach((item, step) => {
			degreeTimers.current.push(setTimeout(() => setPlayingDegree(item), step * CHORD_STEP_MS));
		});
		degreeTimers.current.push(setTimeout(() => setPlayingDegree(null), degrees.length * CHORD_STEP_MS));
	};

	// Si cambia la figura o el tipo de acorde, se corta lo que se estaba mostrando.
	useEffect(() => clearDegreeTimers, [scaleKey, size, degree]);

	const scaleIndices = scales[scaleKey];
	const chords = getScaleDegrees(scaleKey, size);
	const visibleChords = degree === "all" ? chords : degree === "none" ? [] : [chords[degree]];
	const singleChord = typeof degree === "number" ? chords[degree] : null;

	const scalePolygon = buildPolygonFromIndices(scaleIndices, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
	const flowPoints = scaleIndices.map(index => {
		const { x, y } = getPointCoords(index, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
		return [x, y];
	});
	const chordPoints = chord =>
		chord.indices
			.map(index => {
				const { x, y } = getPointCoords(index, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
				return `${frame(x)},${frame(y)}`;
			})
			.join(" ");

	const outlinePoints = chordPoints({ indices: scaleIndices });
	// Dirección (desde el centro del reloj hacia la nota) para ubicar el numeral por fuera del círculo.
	const outwardOf = index => {
		const { x, y } = getPointCoords(index, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
		const length = Math.hypot(x - 50, y - 50) || 1;
		return { "--bx": (x - 50) / length, "--by": (y - 50) / length };
	};

	const isNoteDisabled = index => !scaleIndices.includes(index);
	const playNoteAtIndex = index => {
		if (!baseNotes[index] || isNoteDisabled(index)) return;
		if (playNote(getPitch(baseNotes, index, octave))) flash(index);
	};
	// Teclado: la nota suena mientras la tecla está pulsada (acordes de hasta 7 notas).
	useSustainedPiano({
		resolvePitch: index => (!baseNotes[index] || isNoteDisabled(index) ? null : getPitch(baseNotes, index, octave)),
		glow: { press, release },
	});
	useOctaveKeys(setOctave, OCTAVE_OPTIONS[0], OCTAVE_OPTIONS[OCTAVE_OPTIONS.length - 1]);

	// Al salir de la página no debe quedar nada sonando.
	useEffect(() => () => {
		stopAll();
		degreeTimers.current.forEach(clearTimeout);
	}, []);

	const chordPitches = chord => getAscendingPitches(baseNotes, chord.indices, octave);
	const sortedScale = [...scaleIndices].sort((a, b) => a - b);
	const scalePitches = () => getPitches(baseNotes, sortedScale, octave, { closeWithOctave: true });

	const playMelodic = () => {
		if (singleChord) {
			if (playSequence(chordPitches(singleChord))) flashSequence(singleChord.indices);
		} else if (playSequence(scalePitches())) {
			flashSequence([...sortedScale, 0]);
		}
	};
	const playHarmonic = () => {
		if (singleChord) {
			if (playChord(chordPitches(singleChord))) {
				flashChord(singleChord.indices);
				showDegrees([singleChord.degree]);
			}
		} else if (degree === "all") {
			if (playChordSequence(chords.map(chordPitches))) {
				flashChordSequence(chords.map(chord => chord.indices), CHORD_STEP_MS);
				showDegrees(chords.map(chord => chord.degree));
			}
		}
	};
	// Armónico solo tiene sentido cuando hay un acorde (un grado o todos los grados).
	const canPlayHarmonic = degree !== "none";

	const hint =
		degree === "all"
			? "Melódico: la escala nota a nota · Armónico: los siete acordes en orden."
			: singleChord
				? "Melódico: el acorde nota a nota · Armónico: el acorde completo."
				: "Melódico: la escala nota a nota · Armónico: se activa al elegir un grado.";

	const handleAccidental = e => {
		setBaseAccidental(e.target.value);
		setBaseNotes(baseNotes[0], e.target.value);
	};
	const handleRootNote = e => {
		setBaseNotes(e.target.value, baseAccidental);
		setBaseAccidental(baseAccidental);
	};

	return (
		<section className="clock-container scale-chord-clock">
			{singleChord && (
				<span
					key={`${scaleKey}-${size}-${singleChord.degree}`}
					className="degree-corner"
					role="status"
					aria-label={`Grado seleccionado: ${singleChord.numeral}`}
					style={{ "--degree-color": DEGREE_COLORS[singleChord.degree] }}
				>
					{singleChord.numeral}
				</span>
			)}
			<div className="chord-size-toggle" role="group" aria-label="Tipo de acorde">
				<button type="button" aria-pressed={size === 3} onClick={() => onChangeSize?.(3)}>
					Tríadas
				</button>
				<button type="button" aria-pressed={size === 4} onClick={() => onChangeSize?.(4)}>
					Séptimas
				</button>
			</div>

			<div className="clock-layout">
				<ClockStickers selector={<select name="scale" id="scale" onChange={e => onSelectScale?.(e.target.value)} value={scaleKey} aria-label="Escala">
							{HARMONIC_SCALES.map(scale => (
								<option key={scale.key} value={scale.key}>
									{scale.name}
								</option>
							))}
						</select>}>
				<div className="clock has-key-caps">
					<div className="music-scale-figure is-pastel" style={{ clipPath: scalePolygon }}>
						<FlowLayer points={flowPoints} palette="pastel" />
					</div>

					<svg className="degree-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
						<polygon className="scale-outline" points={outlinePoints} />
						{visibleChords.map(chord => (
						<g key={`${scaleKey}-${size}-${chord.degree}`}>
							{/* contorno oscuro fino debajo del borde de color, para distinguir cada figura */}
							<polygon className="degree-halo" points={chordPoints(chord)} />
							<polygon
								className="degree-polygon"
								points={chordPoints(chord)}
								fill={DEGREE_COLORS[chord.degree]}
								fillOpacity={degree === "all" ? 0.3 : 0.5}
								stroke={DEGREE_COLORS[chord.degree]}
							/>
						</g>
					))}
				</svg>

					{baseNotes.map((note, index) => {
						const disabled = isNoteDisabled(index);
						const { top, left } = getPointPosition(index, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
						const chordHere = singleChord && singleChord.indices.includes(index) ? singleChord : null;
						const badgeChord = visibleChords.find(chord => chord.rootIndex === index);
						const badgeActive =
							!!badgeChord &&
							(playingDegree === badgeChord.degree || (!!singleChord && isGlowing(index) && playingDegree === null));
						const classNames = ["note-point"];
						if (index === 0) classNames.push("is-root");
						if (disabled && index !== 0) classNames.push("is-disabled");
						if (chordHere) classNames.push("is-chord");
						if (singleChord && singleChord.rootIndex === index) classNames.push("is-degree-root");
						if (isGlowing(index)) classNames.push("is-glowing");
						return (
							<button
								key={note}
								className={classNames.join(" ")}
								onClick={() => playNoteAtIndex(index)}
								disabled={index === 0 ? false : disabled}
								style={{
									top,
									left,
									"--degree-color": chordHere ? DEGREE_COLORS[chordHere.degree] : undefined,
									"--note-color": getNoteColor(note),
								}}
							>
								{note}
								{badgeChord && (
									<span
										className={`degree-badge${badgeActive ? " is-active" : ""}`}
										style={{
										...outwardOf(index),
										background: DEGREE_COLORS[badgeChord.degree],
										"--badge-color": DEGREE_COLORS[badgeChord.degree],
									}}
									>
										{badgeChord.base}
									</span>
								)}
							</button>
						);
					})}
					{playingDegree !== null && chords[playingDegree] && (
						<span
							key={playingDegree}
							className="degree-center"
							aria-hidden="true"
							style={{ "--degree-color": DEGREE_COLORS[playingDegree], "--step-ms": `${CHORD_STEP_MS}ms` }}
						>
							{chords[playingDegree].numeral}
						</span>
					)}
					<KeyCaps
						isPressed={isGlowing}
						isMuted={index => index !== 0 && isNoteDisabled(index)}
						isSharp={index => isAccidental(baseNotes[index])}
						noteColor={index => getNoteColor(baseNotes[index])}
					/>
				</div>
				</ClockStickers>

				<div className="clock-side">
					<div className="degree-caption" aria-live="polite">
						{singleChord && (
							<div className="degree-detail">
								<p className="degree-title">{singleChord.qualityName}</p>
								<dl className="degree-fields">
									<div>
										<dt>Acorde</dt>
										<dd>{getChordSymbol(singleChord, baseNotes)}</dd>
									</div>
									<div>
										<dt>Notas</dt>
										<dd>{getChordNotesLabel(singleChord, baseNotes)}</dd>
									</div>
								</dl>
							</div>
						)}
						{degree === "none" && <p>Elige un grado para ver su acorde dentro de la figura.</p>}
						{degree === "all" && <p>Los siete acordes a la vez, cada uno con su color.</p>}
					</div>

					<ul className="degree-legend" aria-label="Grados de la escala">
						<li>
							<button
								type="button"
								className="legend-scale"
								aria-pressed={degree === "none"}
								onClick={() => onSelectDegree?.("none")}
							>
								<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
									<path d="M1.5 14.5h4v-4h4v-4h4v-4h1" />
								</svg>
								Escala
							</button>
						</li>
						{chords.map(chord => (
							<li key={chord.degree}>
								<button
									type="button"
									aria-pressed={degree === chord.degree}
									onClick={() => onSelectDegree?.(chord.degree)}
								>
									<i style={{ background: DEGREE_COLORS[chord.degree] }} />
									{chord.numeral}
									<span>{getChordSymbol(chord, baseNotes)}</span>
								</button>
							</li>
						))}
						<li>
							<button type="button" aria-pressed={degree === "all"} onClick={() => onSelectDegree?.("all")}>
								<i className="legend-all" />
								Todos
							</button>
						</li>
					</ul>

					<section className="controls">
						<label className="control-field">
							<span className="control-label">Raíz</span>
							<select name="musicNotes" id="music-notes" onChange={handleRootNote} value={baseNotes[0]} aria-label="Nota raíz">
								{baseNotes.map(note => (
									<option key={note}>{note}</option>
								))}
							</select>
						</label>
						<label className="control-field">
							<span className="control-label">Alteración</span>
							<select name="accidentals" id="accidentals" onChange={handleAccidental} value={baseAccidental} aria-label="Alteraciones">
								<option value="#/b">Enarmónicos (#/b)</option>
								<option value="#">Sostenidos (#)</option>
								<option value="b">Bemoles (b)</option>
							</select>
						</label>
						<select name="octave" id="octave" onChange={e => setOctave(Number(e.target.value))} value={octave} aria-label="Octava">
							{OCTAVE_OPTIONS.map(opt => (
								<option key={opt} value={opt}>
									Octava {opt}
								</option>
							))}
						</select>
					</section>


					<div className="play-controls">
						<button type="button" className="play-button" onClick={playMelodic} title={hint}>
							<span className="play-icon" aria-hidden="true" />Melódico
						</button>
						<button
							type="button"
							className="play-button"
							onClick={playHarmonic}
							disabled={!canPlayHarmonic}
							title={hint}
						>
							<span className="play-icon" aria-hidden="true" />Armónico
						</button>
					</div>
					<KeyHint />
				</div>
			</div>
		</section>
	);
};
export default ScaleChordClock;
