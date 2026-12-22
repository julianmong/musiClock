import { useState } from "react";
import { useI18n } from "../i18n/I18nProvider";
import ScaleChordClock, { DEGREE_COLORS } from "../components/ScaleChordClock";
import ClockWrapper from "../components/ClockWrapper";
import { useStore } from "../store";
import { scaleNames } from "../constants/constants";
import {
	HARMONIC_SCALES,
	DEGREE_DESCRIPTIONS,
	DEGREE_MODES,
	getScaleDegrees,
	getChordNotesLabel,
	getChordSymbol,
	getModeLabel,
} from "../utils/harmonyFunctions";
import "../styles/cards/structure-card.css";
import "../styles/scaleChord.css";

/**
 * Relación Escala-Acorde: se elige una de 4 escalas, se pinta su figura en el
 * reloj y dentro de ella se muestran los acordes (tríadas o séptimas) que
 * nacen de cada grado, de uno en uno o todos a la vez.
 */
/**
 * El nombre de la calidad va en mayúsculas por CSS, pero el símbolo entre paréntesis
 * (m7, maj7, m(maj7)...) debe conservar su escritura: "m" minúscula, "M" mayúscula.
 */
const renderQuality = name => {
	const cut = name.indexOf(" (");
	if (cut === -1) return name;
	return (
		<>
			{name.slice(0, cut)} <span className="degree-quality-symbol">{name.slice(cut + 1)}</span>
		</>
	);
};

const ScaleChordRelation = () => {
	const { t, lang } = useI18n();
	const baseNotes = useStore(store => store.baseNotes);
	const [scaleKey, setScaleKey] = useState("major");
	const [degree, setDegree] = useState("none"); // "none" | 0-6 | "all"
	const [size, setSize] = useState(3);
	const [openSignal, setOpenSignal] = useState(0);

	// Desde una tarjeta: se cambia la escala/grado y (en móvil) se abre el panel del reloj.
	const selectFromCard = (key, newDegree) => {
		setScaleKey(key);
		setDegree(newDegree);
		setOpenSignal(count => count + 1);
	};

	return (
		<section className="topic-page scale-chord">
			<ClockWrapper openSignal={openSignal}>
				<ScaleChordClock
					scaleKey={scaleKey}
					degree={degree}
					size={size}
					onSelectDegree={setDegree}
					onSelectScale={setScaleKey}
					onChangeSize={setSize}
				/>
			</ClockWrapper>

			<div className="topic-body">
				<div className="topic-content">
					<div className="topic-introduction">
						<h2>{t("Relación Escala-Acorde")}</h2>
						<p>
							{t("Cada nota de una escala puede ser la fundamental de un acorde. Si desde cada grado apilas terceras usando únicamente las notas de la escala, obtienes siete acordes que «pertenecen» a ella: son los acordes diatónicos, y la escala determina su cualidad (mayor, menor, disminuido o aumentado).")}
						</p>
						<p>
							{t("Puedes armarlos con tres notas (tríadas: 1ª, 3ª y 5ª) o con cuatro (séptimas: 1ª, 3ª, 5ª y 7ª). Elige una escala en el reloj, escoge un grado para verlo pintado dentro de su figura o muestra todos los grados a la vez, cada uno con su color. En las tarjetas de abajo, haz click en un grado para verlo en el reloj.")}
						</p>
						<p>
							{t.rich("Los numerales romanos indican la cualidad: <b>mayúscula</b> para acordes con tercera mayor (I, IV, V), <b>minúscula</b> para los de tercera menor (ii, iii, vi), el símbolo <b>°</b> para disminuidos y <b>+</b> para aumentados.")}
						</p>
					</div>

					<div className="structure-grid scale-chord-grid">
						{HARMONIC_SCALES.map(scale => {
							const isScaleActive = scale.key === scaleKey;
							const scaleChords = getScaleDegrees(scale.key, size);
							return (
								<article
									key={scale.key}
									className={`structure-card scale-chord-card${isScaleActive ? " is-active" : ""}`}
								>
									<button
										type="button"
										className="scale-card-title"
										aria-pressed={isScaleActive && degree === "none"}
										onClick={() => selectFromCard(scale.key, "none")}
									>
										<h3>{t(scaleNames[scale.key])}</h3>
									</button>
									<p>{t(scale.intro)}</p>
									<ul className="degree-list">
										{scaleChords.map(chord => {
											const isActive = isScaleActive && degree === chord.degree;
											return (
												<li key={chord.degree}>
													<button
														type="button"
														className={`degree-row${isActive ? " is-active" : ""}`}
														style={{ "--degree-color": DEGREE_COLORS[chord.degree] }}
														aria-pressed={isActive}
														onClick={() => selectFromCard(scale.key, chord.degree)}
													>
														<span className="degree-numeral">{chord.numeral}</span>
														<span className="degree-quality">
															{renderQuality(t(chord.qualityName))}
															<span className="degree-mode"> - {getModeLabel(DEGREE_MODES[scale.key][chord.degree], lang)}</span>
														</span>
														<dl className="degree-fields">
															<div>
																<dt>{t("Acorde")}</dt>
																<dd>{getChordSymbol(chord, baseNotes)}</dd>
															</div>
															<div>
																<dt>{t("Notas")}</dt>
																<dd>{getChordNotesLabel(chord, baseNotes)}</dd>
															</div>
														</dl>
														<span className="degree-description">
															{t(DEGREE_DESCRIPTIONS[scale.key][chord.degree])}
														</span>
													</button>
												</li>
											);
										})}
									</ul>
									<button
										type="button"
										className={`degree-all-button${isScaleActive && degree === "all" ? " is-active" : ""}`}
										aria-pressed={isScaleActive && degree === "all"}
										onClick={() => selectFromCard(scale.key, "all")}
									>
										{t("Mostrar todos los grados")}
									</button>
								</article>
							);
						})}
					</div>
				</div>
			</div>
		</section>
	);
};

export default ScaleChordRelation;
