/**
 * Fragmentos reales de grabaciones de jazz, uno por intervalo (0 a 12 semitonos).
 *
 *  - videoId, start, end: video de YouTube y segundos del fragmento (se reproduce incrustado).
 *  - notes: las dos primeras notas que suenan en ese fragmento, tal como se escuchan en la grabación
 *    (no dependen de la raíz que se elija en el reloj).
 *  - direction: 1 si el intervalo sube, -1 si baja.
 *  - firstOctave: octava en la que se escribe la primera nota en el pentagrama.
 *  - instrument / by: quién toca esas notas ("saxofón", "del saxofón") para la descripción de la tarjeta.
 */
export const intervalExamples = [
	{ semitones: 0, song: "Cantaloupe Island", videoId: "8B1oIXGX0Io", start: 8, end: 10, instrument: "trompeta", by: "de la trompeta", notes: ["F", "F"], direction: 1, firstOctave: 4 },
	{ semitones: 1, song: "A Child Is Born", videoId: "-M2ADUgffFE", start: 0, end: 5, instrument: "piano", by: "del piano", notes: ["D", "Eb"], direction: 1, firstOctave: 4 },
	{ semitones: 2, song: "There Will Never Be Another You", videoId: "SsekKA-_FNw", start: 11, end: 15, instrument: "saxofón", by: "del saxofón", notes: ["Bb", "C"], direction: 1, firstOctave: 4 },
	{ semitones: 3, song: "Afternoon in Paris", videoId: "BiaTpTNoPa0", start: 5, end: 8, instrument: "saxofón alto", by: "del saxofón alto", notes: ["E", "G"], direction: 1, firstOctave: 4 },
	{ semitones: 4, song: "I Can't Get Started", videoId: "DFwWoXTMKrw", start: 11, end: 17, instrument: "voz", by: "de la voz", notes: ["G", "B"], direction: 1, firstOctave: 4 },
	{ semitones: 5, song: "All the Things You Are", videoId: "vav1CI1BfFM", start: 17, end: 20, instrument: "saxofón", by: "del saxofón", notes: ["Ab", "Db"], direction: 1, firstOctave: 4 },
	{ semitones: 6, song: "Blue 7", videoId: "59aXJ8GvMYE", start: 42, end: 45, instrument: "saxofón", by: "del saxofón", notes: ["D", "Ab"], direction: -1, firstOctave: 5 },
	{ semitones: 7, song: "Afro Blue", videoId: "YbE7jf_Hp5w", start: 27, end: 30, instrument: "flauta", by: "de la flauta", notes: ["D", "A"], direction: 1, firstOctave: 4 },
	{ semitones: 8, song: "Black Orpheus", videoId: "xr37QAAgzW8", start: 7, end: 10, instrument: "saxofón", by: "del saxofón", notes: ["D", "Bb"], direction: 1, firstOctave: 4 },
	{ semitones: 9, song: "Days of Wine and Roses", videoId: "RmHkaCAt9vM", start: 6, end: 9, instrument: "voz", by: "de la voz", notes: ["Bb", "G"], direction: 1, firstOctave: 4 },
	{ semitones: 10, song: "Somewhere (West Side Story)", videoId: "RMp1NkkFLgk", start: 0, end: 4, instrument: "cuerdas", by: "de las cuerdas", notes: ["B", "A"], direction: 1, firstOctave: 4 },
	{ semitones: 11, song: "Don't Know Why", videoId: "tO4dxvguQDk", start: 8, end: 12, instrument: "voz", by: "de la voz", notes: ["Bb", "A"], direction: 1, firstOctave: 4 },
	{ semitones: 12, song: "Blue Bossa", videoId: "EUxv3AAaK_Y", start: 12, end: 15, instrument: "saxofón", by: "del saxofón", notes: ["G", "G"], direction: 1, firstOctave: 4 },
];

/** Dirección del reproductor incrustado: solo suena el tramo start–end. */
export const getClipUrl = ({ videoId, start, end }) =>
	`https://www.youtube-nocookie.com/embed/${videoId}?start=${start}&end=${end}&autoplay=1&rel=0&playsinline=1&modestbranding=1`;
