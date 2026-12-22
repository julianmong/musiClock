import { useT } from "../i18n/I18nProvider";

/** Selector de octava. Se usa en el panel lateral y, en el móvil, en el centro de la fila Raíz / Alteración. */
const OctaveSelect = ({ octave, setOctave, options, className, id, name }) => {
	const t = useT();
	return (
		<select className={className} name={name} id={id} onChange={e => setOctave(Number(e.target.value))} value={octave} aria-label={t("Octava")}>
			{options.map(opt => (
				<option key={opt} value={opt}>
					{t("Octava {n}", { n: opt })}
				</option>
			))}
		</select>
	);
};

export default OctaveSelect;
