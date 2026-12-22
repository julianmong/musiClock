import { PIANO_KEYS } from "../hooks/useKeyboardPiano";
import { useT } from "../i18n/I18nProvider";

/**
 * Pista de que el reloj se toca con el teclado: un pequeño icono de dos manos sobre un
 * teclado de computador pegado como sticker en la esquina inferior izquierda del rectángulo de la herramienta; en la
 * esquina inferior derecha, cómo cambiar de octava ("+" más aguda arriba, "-" más grave debajo).
 * Las letras de las teclas ya se ven alrededor del reloj, así que no se repiten aquí.
 * No se muestra en pantallas táctiles (ver dial.css).
 */
const KeyHint = () => {
	const t = useT();
	const keys = PIANO_KEYS.join(" ");
	return (
		<div className="key-hint" role="note" aria-label={t("También puedes tocar con el teclado: {keys}. La tecla menos baja una octava y la tecla más sube una octava. La tecla k toca la raíz una octava arriba.", { keys })}>
			<div className="key-hint-sticker">
			<svg className="key-hint-icon" viewBox="0 0 140 64" aria-hidden="true" focusable="false">
				{/* teclado de computador: base, tres filas de teclas y barra espaciadora */}
				<rect x="4" y="30" width="132" height="32" rx="4" className="kh-board" />
				{[
					{ y: 33, x: 9, count: 12 },
					{ y: 41, x: 12, count: 11 },
					{ y: 49, x: 16, count: 10 },
				].map(row =>
					Array.from({ length: row.count }, (_, i) => (
						<rect key={`${row.y}-${i}`} x={row.x + i * 10.2} y={row.y} width="8" height="6.5" rx="1.4" className="kh-key" />
					))
				)}
				<rect x="38" y="57" width="64" height="4" rx="1.6" className="kh-key" />
				{/* mano izquierda */}
				<g className="kh-hand">
					<rect x="14" y="8" width="44" height="17" rx="8" />
					<rect x="14" y="21" width="7.5" height="19" rx="3.7" />
					<rect x="24" y="23" width="7.5" height="21" rx="3.7" />
					<rect x="34" y="23" width="7.5" height="21" rx="3.7" />
					<rect x="44" y="21" width="7.5" height="19" rx="3.7" />
					<rect x="54" y="17" width="7.5" height="15" rx="3.7" transform="rotate(-30 57 24)" />
				</g>
				{/* mano derecha */}
				<g className="kh-hand">
					<rect x="82" y="8" width="44" height="17" rx="8" />
					<rect x="88.5" y="21" width="7.5" height="19" rx="3.7" />
					<rect x="98.5" y="23" width="7.5" height="21" rx="3.7" />
					<rect x="108.5" y="23" width="7.5" height="21" rx="3.7" />
					<rect x="118.5" y="21" width="7.5" height="19" rx="3.7" />
					<rect x="78.5" y="17" width="7.5" height="15" rx="3.7" transform="rotate(30 82 24)" />
				</g>
			</svg>
			</div>
			<p className="key-hint-octave">
				<span><kbd>+</kbd> {t("octava aguda")}</span>
				<span><kbd>-</kbd> {t("octava grave")}</span>
				<span><kbd>k</kbd> {t("raíz una octava arriba")}</span>
			</p>
		</div>
	);
};

export default KeyHint;
