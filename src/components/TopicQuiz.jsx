import { useState } from "react";
import { useStore } from "../store";
import { getPointPosition, buildPolygonFromIndices, ROOT_OFFSET_DEGREES } from "../utils/geometryFunctions";
import "../styles/dial.css";
import "../styles/quiz.css";

const TOTAL_NOTES = 12;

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
 * notas correctas. La nota raíz (index 0, "baseNotes[0]") siempre viene
 * preseleccionada, ya que todas las estructuras de esta app se definen
 * en relación a ella.
 *
 * `questions`: [{ prompt, answerIndices: number[], explanation? }]
 */
const TopicQuiz = ({ title, questions }) => {
	const baseNotes = useStore(store => store.baseNotes);
	const [order, setOrder] = useState(() => shuffle(questions.map((_, index) => index)));
	const [step, setStep] = useState(0);
	const [selected, setSelected] = useState([0]);
	const [feedback, setFeedback] = useState(null);
	const [score, setScore] = useState(0);

	const currentQuestion = questions[order[step]];

	const togglePoint = index => {
		if (index === 0 || feedback) return;
		setSelected(prev => (prev.includes(index) ? prev.filter(item => item !== index) : [...prev, index]));
	};

	const checkAnswer = () => {
		const isCorrect = sameIndices(selected, currentQuestion.answerIndices);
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
		setFeedback(null);
	};

	const revealAnswer = () => currentQuestion.answerIndices;
	const figureIndices = feedback ? revealAnswer() : selected;
	const polygon = buildPolygonFromIndices(figureIndices, TOTAL_NOTES, ROOT_OFFSET_DEGREES);

	return (
		<section className="topic-quiz">
			<h2>Pon a prueba lo aprendido{title ? `: ${title}` : ""}</h2>
			<p className="quiz-score">
				Aciertos: {score} / {order.length}
			</p>
			<p className="quiz-prompt">{currentQuestion.prompt}</p>

			<div className="quiz-clock">
				<div
					className="quiz-clock-figure"
					style={{ clipPath: figureIndices.length >= 2 ? polygon : "polygon(0% 0%, 0% 0%)" }}
				></div>
				{baseNotes.map((note, index) => {
					const { top, left } = getPointPosition(index, TOTAL_NOTES, ROOT_OFFSET_DEGREES);
					const isSelected = selected.includes(index);
					const isPartOfAnswer = feedback && currentQuestion.answerIndices.includes(index);
					const classNames = ["quiz-note-point"];
					if (index === 0) classNames.push("root");
					if (isSelected) classNames.push("selected");
					if (feedback === "incorrect" && isSelected && !currentQuestion.answerIndices.includes(index)) {
						classNames.push("wrong");
					}
					if (isPartOfAnswer) classNames.push("answer");
					return (
						<button
							key={note}
							className={classNames.join(" ")}
							style={{ top, left }}
							onClick={() => togglePoint(index)}
							disabled={!!feedback}
						>
							{note}
						</button>
					);
				})}
			</div>

			{!feedback && (
				<button className="quiz-check-button" onClick={checkAnswer} disabled={selected.length < 2}>
					Comprobar
				</button>
			)}

			{feedback && (
				<div className={`quiz-feedback ${feedback}`}>
					<p className="quiz-feedback-title">{feedback === "correct" ? "¡Correcto! 🎉" : "No es correcto."}</p>
					{currentQuestion.explanation && <p className="quiz-explanation">{currentQuestion.explanation}</p>}
					<button className="quiz-next-button" onClick={nextQuestion}>
						{step + 1 >= order.length ? "Reiniciar cuestionario" : "Siguiente pregunta"}
					</button>
				</div>
			)}
		</section>
	);
};

export default TopicQuiz;
