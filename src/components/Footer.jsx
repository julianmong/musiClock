import { Link } from "react-router-dom";
import "../styles/footer.css";
import { useT } from "../i18n/I18nProvider";
export const Footer = () => {
	const t = useT();
	return (
		<footer className="footer">
			<p>{t("Desarrollado por")} <a href="https://www.linkedin.com/in/brayan-julian-monroy-gonzalez-desarrollador-de-videojuegos/" target="_blank">Julian Monroy 2026</a></p>
		</footer>
	);
};
