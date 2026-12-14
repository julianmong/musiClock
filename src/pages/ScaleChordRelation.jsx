import { useState } from "react";
import ScaleChordClock, { DEGREE_COLORS } from "../components/ScaleChordClock";
import ClockWrapper from "../components/ClockWrapper";
import { useStore } from "../store";
import { scaleNames } from "../constants/constants";
import {
	HARMONIC_SCALES,
	DEGREE_DESCRIPTIONS,
	getScaleDegrees,
	getChordNotesLabel,
	getChordSymbol,
} from "../utils/harmonyFunctions";
import "../styles/cards/structure-card.css";
import "../styles/scaleChord.css";

/**
 * Relación Escala-Acorde: se elige una de 4 escalas, se pinta su figura en el
 * reloj y dentro de ella se muestran los acordes (tríadas o séptimas) que
 * nacen de cada grado, de uno en uno o todos a la vez.
 */
const ScaleChordRelation = () => {
	const baseNotes = useStore(store => store.baseNotes);
	const [scaleKey, setScaleKey] = useState("major");
	const [degree, setDegree] = useState("none"); // "none" | 0-6 | "all"
	const [size, setSize] = useState(3);
	const [openSignal, setOpenSignal] = useState(0);

	const chords = getScaleDegrees(scaleKey, size);

	// Desde una tarjeta: se cambia la escala/grado y (en móvil) se abre el panel del reloj.
	const selectFromCard = (key, newDegree) => {
		setScaleKey(key);
		setDegree(newDegree);
		setOpenSignal(count => count + 1);
	};

	const handleScale = e => {
		setScaleKey(e.target.value);
	};
	const handleDegree = e => {
		const value = e.target.value;
		setDegree(value === "none" || value === "all" ? value : Number(value));
	};

	return (
		<section className="topic-page scale-chord">
			<ClockWrapper openSignal={openSignal}>
				<ScaleChordClock scaleKey={scaleKey} degree={degree} size={size} onSelectDegree={setDegree} />
				<div className="controls">
					<select name="scale" id="scale" onChange={handleScale} value={scaleKey} aria-label="Escala">
						{HARMONIC_SCALES.map(scale => (
							<option key={scale.key} value={scale.key}>
								{scale.name}
							</option>
						))}
					</select>
					<select name="degree" id="degree" onChange={handleDegree} value={degree} aria-label="Grado">
						<option value="none">Solo la escala</option>
						{chords.map(chord => (
							<option key={chord.degree} value={chord.degree}>
								{chord.numeral} grado ({chord.qualityName.toLowerCase()})
							</option>
						))}
						<option value="all">Mostrar todos los grados</option>
					</select>
					<div className="chord-size-toggle" role="group" aria-label="Tipo de acorde">
						<button type="button" aria-pressed={size === 3} onClick={() => setSize(3)}>
							Tríadas
						</button>
						<button type="button" aria-pressed={size === 4} onClick={() => setSize(4)}>
							Séptimas
						</button>
					</div>
				</div>
			</ClockWrapper>

			<div className="topic-body">
				<div className="topic-content">
					{/* Solo en móvil: arriba del todo (en escritorio este control está en el panel del reloj). */}
					<div className="size-toggle-row">
						<div className="chord-size-toggle" role="group" aria-label="Tipo de acorde">
							<button type="button" aria-pressed={size === 3} onClick={() => setSize(3)}>
								Tríadas
							</button>
							<button type="button" aria-pressed={size === 4} onClick={() => setSize(4)}>
								Séptimas
							</button>
						</div>
					</div>

					<div className="topic-introduction">
						<h2>Relación Escala-Acorde</h2>
						<p>
							Cada nota de una escala puede ser la fundamental de un acorde. Si desde cada grado apilas terceras
							usando únicamente las notas de la escala, obtienes siete acordes que «pertenecen» a ella: son los
							acordes diatónicos, y la escala determina su cualidad (mayor, menor, disminuido o aumentado).
						</p>
						<p>
							Puedes armarlos con tres notas (tríadas: 1ª, 3ª y 5ª) o con cuatro (séptimas: 1ª, 3ª, 5ª y 7ª).
							Elige una escala en el reloj, escoge un grado para verlo pintado dentro de su figura o muestra todos
							los grados a la vez, cada uno con su color. En las tarjetas de abajo, haz click en un grado para
							verlo en el reloj.
						</p>
						<p>
							Los numerales romanos indican la cualidad: <strong>mayúscula</strong> para acordes con tercera mayor
							(I, IV, V), <strong>minúscula</strong> para los de tercera menor (ii, iii, vi), el símbolo <strong>°</strong>
							para disminuidos y <strong>+</strong> para aumentados.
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
										<h3>{scaleNames[scale.key]}</h3>
									</button>
									<p>{scale.intro}</p>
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
														<span className="degree-quality">{chord.qualityName}</span>
														<dl className="degree-fields">
															<div>
																<dt>Acorde</dt>
																<dd>{getChordSymbol(chord, baseNotes)}</dd>
															</div>
															<div>
																<dt>Notas</dt>
																<dd>{getChordNotesLabel(chord, baseNotes)}</dd>
															</div>
														</dl>
														<span className="degree-description">
															{DEGREE_DESCRIPTIONS[scale.key][chord.degree]}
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
										Mostrar todos los grados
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
