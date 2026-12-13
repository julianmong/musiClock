import "../styles/navbar.css";
import logo from "../assets/chromaclock.png";
import { Link } from "react-router-dom";
const Navbar = () => {
	return (
		<header className="header">
			<nav className="navbar">
				<Link to="/learn">
					<img src={logo} alt="chromaclock logo" />
					<h4>Chromaclock</h4>
				</Link>
				<Link className="navbar-support" to="/apoyar" aria-label="Apoyar Chromaclock">
					<span aria-hidden="true">♥</span>
					<span className="navbar-support-text">Apoyar</span>
				</Link>
			</nav>
		</header>
	);
};
export default Navbar;
