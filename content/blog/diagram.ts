/** Drawing helpers for the inline SVG diagrams in posts: black lines on white, with the key steps as black boxes. */
const INK = "#0a0a0a";
const MUTED = "#565957";

/** `accent` fills the box black: use it for the steps the text is about. */
export const box = (x: number, y: number, w: number, h: number, lines: string[], accent = false) => {
  const [head, ...rest] = lines;
  const cx = x + w / 2;
  const top = y + h / 2 - (rest.length * 18) / 2 + 5;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${accent ? INK : "#fff"}" stroke="${accent ? INK : "#a9adaa"}" stroke-width="1.5"/>
<text x="${cx}" y="${top}" text-anchor="middle" font-size="16" font-weight="700" fill="${accent ? "#fff" : INK}">${head}</text>
${rest.map((l, i) => `<text x="${cx}" y="${top + 20 + i * 18}" text-anchor="middle" font-size="13" fill="${accent ? "#d9dcda" : MUTED}">${l}</text>`).join("\n")}`;
};

export const line = (x1: number, y1: number, x2: number, y2: number, extra = "") =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.5"${extra}/>`;

export const label = (x: number, y: number, text: string, anchor = "middle") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="12" fill="${MUTED}">${text}</text>`;

/** An arrow and its marker. Marker ids are page-wide, so every diagram passes its own prefix. */
export const arrows = (id: string) => ({
  marker: `<defs><marker id="${id}-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${INK}"/></marker></defs>`,
  arrow: (x1: number, y1: number, x2: number, y2: number) => line(x1, y1, x2, y2, ` marker-end="url(#${id}-arrow)"`),
});
