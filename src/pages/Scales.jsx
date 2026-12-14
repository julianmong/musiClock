import { useState } from "react";
import Clock from "../components/Clock";
import { useStore } from "../store";
import { makeScale, getStepPattern } from "../utils/musicFunctions";
import { drawAScale } from "../utils/polygonsFunctions";
import { scales, scaleNames } from "../constants/constants";
import { selectableCardProps, selectableCardClass } from "../utils/selectableCard";
import ClockWrapper from "../components/ClockWrapper";
import TopicQuiz from "../components/TopicQuiz";
import "../styles/cards/structure-card.css";

const scaleDescriptions = {
	chromatic:
		"Contiene las 12 notas posibles, es decir, todo el reloj cromático completo. No tiene un centro tonal propio: es la materia prima con la que se construyen todas las demás escalas y estructuras de esta herramienta.",
	major:
		"La escala más común de la música occidental. Su patrón de tonos y semitonos suena brillante y estable, y define lo que llamamos «tonalidad mayor».",
	minor:
		"También llamada escala menor eólica. Comparte el mismo patrón que la escala mayor pero empezando desde otro grado, y suena más oscura o melancólica.",
	"melodic-minor":
		"Es la escala menor natural con la 6ª y la 7ª subidas medio tono (en su forma ascendente). Elimina el salto de segunda aumentada de la menor armónica y es muy usada para improvisar en jazz.",
	"armonic-minor":
		"Es la escala menor natural con la 7ª subida medio tono, para poder formar un acorde de dominante (V7) dentro de la tonalidad menor. Esto genera un salto característico de segunda aumentada entre el 6º y el 7º grado, con un color muy reconocible («oriental» o dramático).",
	"armonic-major":
		"Es la escala mayor con la 6ª bajada medio tono. Mezcla el color brillante de la mayor con un giro inesperado hacia el modo menor, muy usada en bandas sonoras y en jazz para sorprender al oído.",
	"pentatonic-major":
		"Toma la escala mayor y le quita el 4º y el 7º grado (los dos más disonantes o «inestables»). El resultado son 5 notas muy consonantes entre sí, base del folk, el rock, el country y muchas músicas tradicionales del mundo.",
	"pentatonic-minor":
		"Toma la escala menor y le quita el 2º y el 6º grado. Es la escala más usada para improvisar en blues y rock, precisamente porque casi cualquier combinación de sus notas suena bien sobre el acorde base.",
	st: "Escala simétrica de 8 notas que alterna semitono y tono todo el tiempo (semitono-tono-semitono-tono...). Se usa principalmente para improvisar sobre acordes disminuidos con séptima.",
	ts: "Escala simétrica de 8 notas, hermana de la anterior pero alternando tono y semitono (tono-semitono-tono-semitono...). Es la escala típica para improvisar sobre acordes dominantes alterados (7♭9).",
	augmented:
		"Escala de 6 notas formada apilando solo tonos enteros (también se le llama escala por tonos enteros). Al ser completamente simétrica no tiene una nota que se sienta como «casa», lo que le da un sonido flotante y ambiguo, muy asociado al impresionismo de compositores como Debussy.",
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
const scaleQuizQuestions = scaleOrder
	.filter(key => key !== "chromatic")
	.map(key => {
		const indices = getScaleIndices(key);
		return {
			prompt: `Construye la "${getScaleName(key)}" a partir de la raíz (la nota amarilla).`,
			answerIndices: indices,
			explanation: `Patrón: ${getStepPattern(indices)}`,
		};
	});

const Escalas = () => {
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
				<Clock polygon={newPolygonScale} notesAvailable={newScale} showHarmonic={false}>
					<div className="controls">
						<select name="scale" id="scale" onChange={handleSelectedScale} value={selectedScale}>
							<option value="chromatic">Escala cromática</option>
							<option value="major">Escala mayor natural</option>
							<option value="minor">Escala menor natural</option>
							<option value="melodic-minor">Escala menor melódica</option>
							<option value="armonic-minor">Escala menor armónica</option>
							<option value="armonic-major">Escala mayor armónica</option>
							<option value="pentatonic-major">Escala pentatonica mayor</option>
							<option value="pentatonic-minor">Escala pentatónica menor</option>
							<option value="st">Escala simétrica dim(1s+2s) </option>
							<option value="ts">Escala simétrica dim(2s+1s)</option>
							<option value="augmented">Escala simétrica aumentada</option>
						</select>
					</div>
				</Clock>
			</ClockWrapper>
			<div className="topic-body">
			<div className="topic-content">
				<div className="topic-introduction">
					<h2>Escalas</h2>
					<p>
						Una escala es un conjunto ordenado de notas que se mueve, grado a grado, desde una nota fundamental
						hasta su octava. A diferencia de los acordes (donde las notas suenan juntas), en una escala pensamos
						las notas una tras otra, y lo que le da su carácter es el patrón de distancias entre grados
						consecutivos: tonos enteros (T) o semitonos (st).
					</p>
					<p>
						A continuación tienes las 11 escalas disponibles en el reloj cromático de esta sección, con su patrón
						de tonos y semitonos y una descripción de su sonoridad y su uso más habitual. Haz click en una tarjeta para ver esa escala en el reloj.
					</p>
				</div>
				<div className="structure-grid">
					{scaleOrder.map(key => (
						<div
							key={key}
							className={`structure-card ${selectableCardClass(key === selectedScale)}`}
							{...selectableCardProps(key === selectedScale, () => selectFromCard(key))}
						>
							<h3>{getScaleName(key)}</h3>
							<span className="structure-formula">{getStepPattern(getScaleIndices(key))}</span>
							<span className="structure-notes">
								<strong>Notas:</strong>{" "}
								{getScaleIndices(key)
									.map(index => baseNotes[index])
									.join(" - ")}
							</span>
							<p>{scaleDescriptions[key]}</p>
						</div>
					))}
				</div>
			</div>
			<TopicQuiz title="Escalas" questions={scaleQuizQuestions} />
			</div>
		</section>
	);
};
export default Escalas;
