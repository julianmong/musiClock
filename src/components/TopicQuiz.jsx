import { useEffect, useState } from "react";
import { useStore } from "../store";
import { getPointPosition, getPointCoords, buildPolygonFromIndices, ROOT_OFFSET_DEGREES } from "../utils/geometryFunctions";
import FlowLayer from "./FlowLayer";
import PetalFigure from "./PetalFigure";
import { useNoteGlow } from "../hooks/useNoteGlow";
import { makeChromaticScale } from "../utils/musicFunctions";
import { getNoteColor } from "../utils/noteColors";
import { playNote, playChord, playSequence, getPitch, getPitches, stopAll } from "../utils/audioEngine";
import { useT } from "../i18n/I18nProvider";
import "../styles/dial.css";
import "../styles/quiz.css";

const TOTAL_NOTES = 12;
const QUIZ_OCTAVE = 4;
const REFERENCE_SCALE = makeChromaticScale("C", "#/b"); // C, C#/Db, D, ...

/** Clase de altura (0 = C ... 11 = B) de un nombre como "C#/Db", "C#" o "Db". */
function pitchClassOf(noteName) {
	const first = noteName.split("/")[0];
	return REFERENCE_SCALE.findIndex(entry => entry.split("/").includes(first));
}

/** Raíz al azar (0-11) que no coincida con ninguna de las clases a evitar. */
function pickRandomRoot(avoid) {
	const candidates = Array.from({ length: TOTAL_NOTES }, (_, pc) => pc).filter(pc => !avoid.includes(pc));
	return candidates[Math.floor(Math.random() * candidates.length)];
}

function shuffle(array) {
	const copy = [...array];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

function sameIndices(a, b) {
	const sortedA = [...a].sort((x, y) => x - y);
	const sortedB = [...b].sort((x, y) => x - y);
	return sortedA.length === sortedB.length && sortedA.every((value, index) => value === sortedB[index]);
}

/**
 * Cuestionario interactivo genérico: cada pregunta pide construir una
 * figura (intervalo/acorde/escala) sobre el reloj cromático, tocando las
 * notas correctas. La raíz (index 0 de este reloj) siempre viene
 * preseleccionada y se sortea en cada pregunta, siempre distinta de la
 * raíz que el usuario tenga elegida en la herramienta.
 *
 * Sonido: solo suena al pulsar ▶ Melódico / ▶ Armónico o al tocar una
 * nota que ya está seleccionada (que además la quita de la figura).
 *
 * `questions`: [{ prompt, answerIndices: number[], answerOctave?: boolean, explanation? }]
 *
 * Con `octaveButton` aparece el botón "+8va", que sube la raíz una octava. Sirve para preguntar la
 * octava justa, que en el reloj cae en el mismo punto que la raíz: la pregunta lleva
 * `answerOctave: true` y se acierta pulsando "+8va". En las demás preguntas no debe estar pulsado.
 */
const TopicQuiz = ({ title, questions, octaveButton = false }) => {
	const t = useT();
	const { isGlowing, flash, flashChord, flashSequence } = useNoteGlow();
	const toolNotes = useStore(store => store.baseNotes);
	const baseAccidental = useStore(store => store.baseAccidental);
	const toolRootPc = pitchClassOf(toolNotes[0]);
	const [rootPc, setRootPc] = useState(() => pickRandomRoot([toolRootPc]));
	const baseNotes = makeChromaticScale(REFERENCE_SCALE[rootPc], baseAccidental);
	const [order, setOrder] = useState(() => shuffle(questions.map((_, index) => index)));
	const [step, setStep] = useState(0);
	const [selected, setSelected] = useState([0]);
	const [octaveUp, setOctaveUp] = useState(false);
	const [feedback, setFeedback] = useState(null);
	const [score, setScore] = useState(0);

	const currentQuestion = questions[order[step]];

	// Si el usuario cambia la raíz de la herramienta y coincide con la de la
	// pregunta, se sortea otra distinta.
	useEffect(() => {
		if (rootPc === toolRootPc) setRootPc(pickRandomRoot([toolRootPc]));
	}, [rootPc, toolRootPc]);

	// Al salir de la página no debe quedar nada sonando.
	useEffect(() => stopAll, []);

	const figureIndices = feedback ? currentQuestion.answerIndices : selected;
	// Con "+8va" la raíz se repite una octava más arriba, al final de la figura.
	const showsOctave = feedback ? !!currentQuestion.answerOctave : octaveUp;
	const canPlay = figureIndices.length >= 2 || showsOctave;

	const pitchesToPlay = () => {
		const pitches = getPitches(baseNotes, figureIndices, QUIZ_OCTAVE);
		return showsOctave ? [...pitches, getPitch(baseNotes, 0, QUIZ_OCTAVE + 1)] : pitches;
	};
	const glowOrder = () => {
		const ordered = [...figureIndices].sort((a, b) => a - b);
		return showsOctave ? [...ordered, 0] : ordered;
	};
	const playMelodic = () => {
		if (playSequence(pitchesToPlay())) flashSequence(glowOrder());
	};
	const playHarmonic = () => {
		if (playChord(pitchesToPlay())) flashChord(glowOrder());
	};

	const togglePoint = index => {
		// Tocar una nota ya seleccionada la hace sonar (la raíz solo suena).
		if (selected.includes(index) || feedback) {
			if (figureIndices.includes(index) && playNote(getPitch(baseNotes, index, QUIZ_OCTAVE))) flash(index);
			if (index === 0 || feedback) return;
		}
		setSelected(prev => (prev.includes(index) ? prev.filter(item => item !== index) : [...prev, index]));
	};

	const checkAnswer = () => {
		const isCorrect = sameIndices(selected, currentQuestion.answerIndices) && octaveUp === !!currentQuestion.answerOctave;
		setFeedback(isCorrect ? "correct" : "incorrect");
		if (isCorrect) setScore(previous => previous + 1);
	};

	const nextQuestion = () => {
		const isLastQuestion = step + 1 >= order.length;
		if (isLastQuestion) {
			setOrder(shuffle(questions.map((_, index) => index)));
			setStep(0);
			setScore(0);
		} else {
			setStep(previous => previous + 1);
		}
		setSelected([0]);
		setOctaveUp(false);
		setFeedback(null);
		stopAll();
		setRootPc(previous => pickRandomRoot([toolRootPc, previous]));
	};

	const polygon = buildPolygonFromIndices(figureIndices, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
	const flowPoints = figureIndices.map(index => {
		const { x, y } = getPointCoords(index, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
		return [x, y];
	});

	return (
		<section className="topic-quiz">
			<h2>{t("Pon a prueba lo aprendido")}{title ? `: ${t(title)}` : ""}</h2>
			<p className="quiz-score">
				{t("Aciertos")}: {score} / {order.length}
			</p>
			<p className="quiz-prompt">{t(currentQuestion.prompt)}</p>
			<p className="quiz-root">
				{t("Raíz de esta pregunta")}: <strong>{baseNotes[0]}</strong>
			</p>

			<div className="quiz-clock">
				<div
					className="quiz-clock-figure"
					style={{ clipPath: figureIndices.length >= 2 ? polygon : "polygon(0% 0%, 0% 0%)" }}
				>
					<FlowLayer points={flowPoints} />
				</div>
				{baseNotes.map((note, index) => {
					const { top, left } = getPointPosition(index, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
					const isSelected = selected.includes(index);
					const isPartOfAnswer = feedback && currentQuestion.answerIndices.includes(index);
					const classNames = ["quiz-note-point"];
					if (index === 0) classNames.push("root");
					if (index === 0 && showsOctave) classNames.push("has-octave");
					if (isSelected) classNames.push("selected");
					if (feedback === "incorrect" && isSelected && !currentQuestion.answerIndices.includes(index)) {
						classNames.push("wrong");
					}
					if (isPartOfAnswer) classNames.push("answer");
					return (
						<button
							key={note}
							className={classNames.join(" ")}
							style={{ top, left, "--note-color": getNoteColor(note) }}
							onClick={() => togglePoint(index)}
							disabled={!!feedback}
						>
							{note}
						</button>
					);
				})}
			</div>

			{octaveButton && (
				<button
					type="button"
					className={`quiz-octave-button${octaveUp ? " is-on" : ""}`}
					onClick={() => setOctaveUp(previous => !previous)}
					aria-pressed={octaveUp}
					disabled={!!feedback}
				>
					+8va
				</button>
			)}

			<div className="play-controls">
				<button type="button" className="play-button" onClick={playMelodic} disabled={!canPlay}>
					<span className="play-icon" aria-hidden="true" />{t("Melódico")}
				</button>
				<button type="button" className="play-button" onClick={playHarmonic} disabled={!canPlay}>
					<span className="play-icon" aria-hidden="true" />{t("Armónico")}
				</button>
			</div>

			{!feedback && (
				<button className="quiz-check-button" onClick={checkAnswer} disabled={selected.length < 2 && !octaveUp}>
					{t("Comprobar")}
				</button>
			)}

			{feedback && (
				<div className={`quiz-feedback ${feedback}`}>
					<p className="quiz-feedback-title">{feedback === "correct" ? t("¡Correcto! 🎉") : t("No es correcto.")}</p>
					<p className="quiz-explanation">
							{t("Notas de la respuesta")}: {currentQuestion.answerIndices.map(index => baseNotes[index]).join(" · ")}
							{currentQuestion.answerOctave ? ` · ${baseNotes[0]} ${t("(una octava arriba)")}` : ""}
						</p>
						{currentQuestion.explanation && <p className="quiz-explanation">{t(currentQuestion.explanation)}</p>}
					<button className="quiz-next-button" onClick={nextQuestion}>
						{step + 1 >= order.length ? t("Reiniciar cuestionario") : t("Siguiente pregunta")}
					</button>
				</div>
			)}
		</section>
	);
};

export default TopicQuiz;
