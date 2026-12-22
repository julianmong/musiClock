import { useEffect, useState } from "react";

const PHONE_QUERY = "(max-width: 639.98px)";
const hasMatchMedia = () => typeof window !== "undefined" && typeof window.matchMedia === "function";

/** true en pantallas de móvil (< 640 px): coincide con las reglas de mobileTool.css. */
export function useIsPhone() {
	const [isPhone, setIsPhone] = useState(() => hasMatchMedia() && window.matchMedia(PHONE_QUERY).matches);
	useEffect(() => {
		if (!hasMatchMedia()) return undefined;
		const query = window.matchMedia(PHONE_QUERY);
		const update = () => setIsPhone(query.matches);
		update();
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);
	return isPhone;
}
