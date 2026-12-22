import { useState } from "react";
import { useI18n } from "../i18n/I18nProvider";
import Clock from "../components/Clock";
import { useStore } from "../store";
import { makeScale, getStepPattern } from "../utils/musicFunctions";
import { drawAScale } from "../utils/polygonsFunctions";
import { scales, scaleNames } from "../constants/constants";
import { scaleFormulas } from "../constants/structures";
import StructureReadout from "../components/StructureReadout";
import { selectableCardProps, selectableCardClass } from "../utils/selectableCard";
import ClockWrapper from "../components/ClockWrapper";
import TopicQuiz from "../components/TopicQuiz";
import "../styles/cards/structure-card.css";

const scaleDescriptions = {
	"chromatic":
		"12 notas, todas separadas por 1 semitono. Fórmula: 1 ♭2 2 ♭3 3 4 ♯4 5 ♭6 6 ♭7 7. Reúne las 12 clases de altura del temperamento igual; no define centro tonal.",
	"major":
		"Heptatónica diatónica (7 notas). Fórmula: 1 2 3 4 5 6 7. Los semitonos caen entre los grados 3-4 y 7-8. Corresponde al modo jónico.",
	"minor":
		"Heptatónica diatónica (7 notas). Fórmula: 1 2 ♭3 4 5 ♭6 ♭7. Corresponde al modo eólico (6.º modo de la mayor); su tónica está 3 semitonos por debajo de la de su relativa mayor.",
	"melodic-minor":
		"Heptatónica (7 notas), forma ascendente. Fórmula: 1 2 ♭3 4 5 6 7: la menor natural con los grados 6 y 7 elevados 1 semitono. Su tríada de tónica es menor y su séptima es mayor (m(maj7)).",
	"armonic-minor":
		"Heptatónica (7 notas). Fórmula: 1 2 ♭3 4 5 ♭6 7: la menor natural con el grado 7 elevado 1 semitono. Contiene una segunda aumentada (3 semitonos) entre ♭6 y 7 y una sensible a 1 semitono de la tónica.",
	"armonic-major":
		"Heptatónica (7 notas). Fórmula: 1 2 3 4 5 ♭6 7: la mayor con el grado 6 bajado 1 semitono. Contiene una segunda aumentada (3 semitonos) entre ♭6 y 7.",
	"pentatonic-major":
		"Pentatónica (5 notas) sin semitonos. Fórmula: 1 2 3 5 6: omite los grados 4 y 7 de la escala mayor. Los intervalos entre grados son de 2 y 3 semitonos.",
	"pentatonic-minor":
		"Pentatónica (5 notas) sin semitonos. Fórmula: 1 ♭3 4 5 ♭7: omite los grados 2 y ♭6 de la menor natural. Es una rotación de la pentatónica mayor de su relativa.",
	"st":
		"Octatónica simétrica (8 notas) que alterna 1 y 2 semitonos, empezando por 1. Fórmula: 1 ♭2 ♭3 3 ♯4 5 6 ♭7. Se repite cada 3 semitonos: solo tiene 3 transposiciones distintas.",
	"ts":
		"Octatónica simétrica (8 notas) que alterna 2 y 1 semitonos, empezando por 2. Fórmula: 1 2 ♭3 4 ♭5 ♭6 6 7. Se repite cada 3 semitonos: solo tiene 3 transposiciones distintas.",
	"augmented":
		"Hexatónica simétrica (6 notas) formada solo por intervalos de 2 semitonos (escala de tonos enteros). Fórmula: 1 2 3 ♯4 ♯5 ♭7. Solo tiene 2 transposiciones distintas.",
};

const scaleOrder = [
	"chromatic",
	"major",
	"minor",
	"melodic-minor",
	"armonic-minor",
	"armonic-major",
	"pentatonic-major",
	"pentatonic-minor",
	"st",
	"ts",
	"augmented",
];

// scales/scaleNames en constants.js usan llaves camelCase (p.ej. "melodicMinor"),
// mientras que el <select> y el switch de makeScale usan guiones ("melodic-minor").
function normalizeScaleKey(key) {
	return key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}
function getScaleIndices(key) {
	return scales[normalizeScaleKey(key)];
}
function getScaleName(key) {
	return scaleNames[normalizeScaleKey(key)];
}

// La cromática queda fuera del cuestionario: tocar las 12 notas no evalúa nada.
function buildQuizQuestions(t, lang) {
	return scaleOrder
		.filter(key => key !== "chromatic")
		.map(key => {
			const indices = getScaleIndices(key);
			return {
				prompt: t('Construye la "{name}" a partir de la raíz (la nota naranja).', { name: t(getScaleName(key)) }),
				answerIndices: indices,
				explanation: `${t("Patrón")}: ${getStepPattern(indices, lang)}`,
			};
		});
}

const Escalas = () => {
	const { t, lang } = useI18n();
	const quizQuestions = buildQuizQuestions(t, lang);
	const baseNotes = useStore(store => store.baseNotes);
	const baseAccidental = useStore(store => store.baseAccidental);
	const [selectedScale, setSelectedScale] = useState("chromatic");
	const newScale = makeScale(baseNotes[0], baseAccidental, selectedScale);
	const newPolygonScale = drawAScale(selectedScale);
	const [openSignal, setOpenSignal] = useState(0);
	function handleSelectedScale(e) {
		setSelectedScale(e.target.value);
	}
	// Al elegir una tarjeta se muestra esa escala en el reloj (y en móvil se abre el panel).
	function selectFromCard(key) {
		setSelectedScale(key);
		setOpenSignal(count => count + 1);
	}

	return (
		<section className="topic-page scales">
			<ClockWrapper openSignal={openSignal}>
				<Clock polygon={newPolygonScale} notesAvailable={newScale} showHarmonic={false} closeMelodicWithOctave
					selector={<select aria-label={t("Escala")} name="scale" id="scale" onChange={handleSelectedScale} value={selectedScale}>
							{scaleOrder.map(key => (
								<option key={key} value={key}>
									{t(getScaleName(key))}
								</option>
							))}
						</select>}
				>
					<StructureReadout
						rows={[
							{ label: t("Fórmula"), value: scaleFormulas[selectedScale].join(" · ") },
							{ label: t("Patrón"), value: getStepPattern(getScaleIndices(selectedScale), lang) },
						]}
					/>
				</Clock>
			</ClockWrapper>
			<div className="topic-body">
			<div className="topic-content">
				<div className="topic-introduction">
					<h2>{t("Escalas")}</h2>
					<p>
						{t("Una escala es un conjunto ordenado de notas que se mueve, grado a grado, desde una nota fundamental hasta su octava. A diferencia de los acordes (donde las notas suenan juntas), en una escala pensamos las notas una tras otra, y lo que le da su carácter es el patrón de distancias entre grados consecutivos: tonos enteros (T) o semitonos (st).")}
					</p>
					<p>
						{t("A continuación tienes las 11 escalas disponibles en el reloj cromático de esta sección, con su patrón de tonos (T) y semitonos (st), su fórmula de grados y sus datos estructurales. Haz click en una tarjeta para ver esa escala en el reloj.")}
					</p>
				</div>
				<div className="structure-grid">
					{scaleOrder.map(key => (
						<div
							key={key}
							className={`structure-card ${selectableCardClass(key === selectedScale)}`}
							{...selectableCardProps(key === selectedScale, () => selectFromCard(key))}
						>
							<h3>{t(getScaleName(key))}</h3>
							<span className="structure-formula">{getStepPattern(getScaleIndices(key), lang)}</span>
							<span className="structure-notes">
								<strong>{t("Notas")}:</strong>{" "}
								{getScaleIndices(key)
									.map(index => baseNotes[index])
									.join(" - ")}
							</span>
							<p>{t(scaleDescriptions[key])}</p>
						</div>
					))}
				</div>
			</div>
			<TopicQuiz title="Escalas" questions={quizQuestions} />
			</div>
		</section>
	);
};
export default Escalas;
