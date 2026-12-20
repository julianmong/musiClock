import "../styles/navbar.css";
import logo from "../assets/chromaclock.png";
import { Link } from "react-router-dom";
import LanguageSwitch from "./LanguageSwitch";
import { useT } from "../i18n/I18nProvider";
const Navbar = () => {
	const t = useT();
	return (
		<header className="header">
			<nav className="navbar">
				<LanguageSwitch />
				<Link className="navbar-brand" to="/learn">
					<img src={logo} alt="chromaclock logo" />
					<h4>Chromaclock</h4>
				</Link>
				<div className="navbar-links">
					<Link className="navbar-link navbar-session" to="/sesiones" aria-label={t("Agenda una sesión guiada de guitarra")} title={t("Agenda una sesión guiada de guitarra")}>
						<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
							<rect x="4" y="5.5" width="16" height="14.5" rx="2.5" />
							<path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
						</svg>
						<span className="navbar-link-text">{t("Agenda una sesión")}</span>
					</Link>
					<Link className="navbar-link navbar-support" to="/apoyar" aria-label={t("Apoyar Chromaclock")} title={t("Apoyar Chromaclock")}>
						<span aria-hidden="true">♥</span>
						<span className="navbar-link-text navbar-support-text">{t("Apoyar")}</span>
					</Link>
				</div>
			</nav>
		</header>
	);
};
export default Navbar;
