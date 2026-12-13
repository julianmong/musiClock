import { PIANO_KEYS } from "../hooks/useKeyboardPiano";

/**
 * Pista de que el reloj se toca con el teclado: un pequeño icono de dos manos sobre un
 * teclado junto a una viñeta con las teclas (a w s e d f t g y h u j) y, debajo, cómo cambiar
 * de octava ("-" más grave, "+" más aguda).
 * No se muestra en pantallas táctiles (ver dial.css).
 */
const KeyHint = () => {
	const keys = PIANO_KEYS.join(" ");
	return (
		<div className="key-hint" role="note" aria-label={`También puedes tocar con el teclado: ${keys}. La tecla menos baja una octava y la tecla más sube una octava.`}>
			<div className="key-hint-row">
			<svg className="key-hint-icon" viewBox="0 0 140 64" aria-hidden="true" focusable="false">
				{/* teclado */}
				<rect x="6" y="42" width="128" height="19" rx="3" className="kh-board" />
				{[22, 38, 54, 70, 86, 102, 118].map(x => (
					<line key={x} x1={x} y1="42" x2={x} y2="61" className="kh-line" />
				))}
				{[16, 32, 64, 80, 96].map(x => (
					<rect key={x} x={x} y="42" width="12" height="11" rx="1.5" className="kh-black" />
				))}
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
			<span className="key-hint-keys">{keys}</span>
			</div>
			<p className="key-hint-octave">
				<kbd>-</kbd> octava más grave · <kbd>+</kbd> octava más aguda
			</p>
		</div>
	);
};

export default KeyHint;
