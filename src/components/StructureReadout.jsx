import { useT } from "../i18n/I18nProvider";

/**
 * Estructura (sin notas) de la escala o el acorde que se ve en el reloj: fórmula de grados y
 * patrón de tonos/semitonos (escalas) o intervalos desde la fundamental (acordes).
 * Se muestra en la parte inferior del panel del reloj.
 */
const StructureReadout = ({ rows }) => {
	const t = useT();
	return (
		<dl className="structure-readout" aria-label={t("Estructura")}>
			{rows.map(row => (
				<div className="structure-readout-row" key={row.label}>
					<dt>{row.label}</dt>
					<dd>{row.value}</dd>
				</div>
			))}
		</dl>
	);
};

export default StructureReadout;
