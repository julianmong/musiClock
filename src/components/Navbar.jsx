import "../styles/navbar.css";
import logo from "../assets/chromaclock.png";
import { Link } from "react-router-dom";
const Navbar = () => {
	return (
		<header className="header">
			<nav className="navbar">
				<Link className="navbar-brand" to="/learn">
					<img src={logo} alt="chromaclock logo" />
					<h4>Chromaclock</h4>
				</Link>
				<div className="navbar-links">
					<Link className="navbar-link navbar-session" to="/sesiones" aria-label="Agenda una sesión guiada de guitarra" title="Agenda una sesión guiada de guitarra">
						<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
							<rect x="4" y="5.5" width="16" height="14.5" rx="2.5" />
							<path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
						</svg>
						<span className="navbar-link-text">Agenda una sesión</span>
					</Link>
					<Link className="navbar-link navbar-support" to="/apoyar" aria-label="Apoyar Chromaclock" title="Apoyar Chromaclock">
						<span aria-hidden="true">♥</span>
						<span className="navbar-link-text navbar-support-text">Apoyar</span>
					</Link>
				</div>
			</nav>
		</header>
	);
};
export default Navbar;
