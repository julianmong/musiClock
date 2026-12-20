import { Link } from "react-router-dom";
import { REFERENCES } from "../constants/references";
import "../styles/references.css";
import { useT } from "../i18n/I18nProvider";

/** Página /learn/referencias: bibliografía en formato APA 7. */
const References = () => {
	const t = useT();
	return (
		<main className="references-page">
			<h1>{t("Referencias")}</h1>
			<p className="references-lead">
				{t("Chromaclock se inspira en el trabajo de músicos y teóricos que han pensado la música como geometría. Estas son las fuentes que sirven de base y de lectura complementaria.")}
			</p>

			<ul className="references-list">
				{REFERENCES.map(ref => (
					<li key={ref.id} className="reference-item">
						<p className="reference-apa">
							{ref.parts.map((part, i) =>
								typeof part === "string" ? <span key={i}>{part}</span> : <em key={i}>{part.i}</em>
							)}
							{ref.doi && (
								<a href={ref.doi} target="_blank" rel="noreferrer">
									{ref.doi}
								</a>
							)}
						</p>
						{ref.note && <p className="reference-note">{t(ref.note)}</p>}
					</li>
				))}
			</ul>

			<Link className="support-back" to="/learn">
				{t("← Volver a aprender")}
			</Link>
		</main>
	);
};

export default References;
