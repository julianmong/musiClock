import { useT } from "../i18n/I18nProvider";

/**
 * Datos de la escala o el acorde que se ve en el reloj (parte inferior del panel), con el mismo estilo
 * que el resultado de la sección de intervalos y las etiquetas de Relación Escala-Acorde:
 * pares etiqueta pequeña / valor, centrados.
 */
const StructureReadout = ({ rows }) => {
	const t = useT();
	return (
		<div className="result-container structure-readout" aria-label={t("Estructura")}>
			<dl className="structure-fields">
				{rows.map(row => (
					<div key={row.label}>
						<dt>{row.label}</dt>
						<dd>{row.value}</dd>
					</div>
				))}
			</dl>
		</div>
	);
};

export default StructureReadout;
