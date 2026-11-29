/* The glyph layer: one fixed canvas behind the page.

   - The field: sparse Greek letters and square specks of dust drifting on a
     slow current, pushed aside and lit up by the cursor. Dimmed where they
     pass behind text, so they never compete with it.
   - The intro (home page, once per visit): the first name is written in
     glyphs across the screen, crumbles into dust, and characters fly out of
     the dust into the name in the identity column, each real letter lighting
     up as they land. What dust lingers becomes the field. Any scroll, click
     or key hurries it; scrolling away ends it.
   - Hover: section and link labels decode through Greek letters.

   Adapted from the glyph engine I wrote for laracons.ro. Characters are drawn
   once into an atlas and copied out of it each frame, never typeset per frame.
   Under reduced motion the field is drawn once and nothing moves. */

type RGB = [number, number, number];

const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const darkScheme = matchMedia("(prefers-color-scheme: dark)");
const params = new URLSearchParams(location.search);

/* ---------------------------------------------------------------- utils */

function hash(a: number, b = 0): number {
	let h =
		Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^
		Math.imul((b | 0) + 0x632be5ab, 0xc2b2ae35);
	h ^= h >>> 15;
	h = Math.imul(h, 0x2c1b3c6d);
	h ^= h >>> 12;
	h = Math.imul(h, 0x297a2d39);
	h ^= h >>> 15;
	return (h >>> 0) / 4294967296;
}

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const smoothstep = (a: number, b: number, v: number) => {
	const t = clamp((v - a) / (b - a), 0, 1);
	return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/* -------------------------------------------------------------- palette */

const probe = document.createElement("canvas").getContext("2d")!;

function cssColor(name: string): RGB {
	probe.fillStyle = "#000";
	probe.fillStyle = getComputedStyle(root).getPropertyValue(name).trim() || "#888";
	const c = probe.fillStyle;
	if (c.startsWith("#"))
		return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as RGB;
	const m = c.match(/[\d.]+/g) ?? ["128", "128", "128"];
	return [Number(m[0]), Number(m[1]), Number(m[2])];
}

const cssFont = (name: string, fallback: string) =>
	getComputedStyle(root).getPropertyValue(name).trim() || fallback;

const TONES = 10;

/* Tone 0 is the colour at its faintest, tone TONES-1 the colour leaning
   towards the text colour, so the brightest glyphs read in either theme. */
function toneColor(k: number, from: RGB, to: RGB): string {
	const t = k / (TONES - 1);
	if (t <= 0.7) {
		const a = 0.16 + 0.84 * (t / 0.7);
		return `rgba(${from[0]},${from[1]},${from[2]},${a.toFixed(3)})`;
	}
	const m = ((t - 0.7) / 0.3) * 0.55;
	const c = from.map((v, i) => Math.round(v + (to[i] - v) * m));
	return `rgb(${c[0]},${c[1]},${c[2]})`;
}

/* ---------------------------------------------------------------- atlas */

/* A density ramp, light to heavy. Every character is in the Meslo subset. */
const RAMP = [
	["·", ".", "·", ","],
	["·", ":", "ι", ","],
	["ι", "τ", "ν", "ο", "1", "ς"],
	["ε", "λ", "ρ", "γ", "υ", "7", "2"],
	["α", "σ", "δ", "π", "μ", "κ", "3", "5"],
	["Λ", "Γ", "Δ", "Π", "Τ", "4", "6", "9"],
	["Σ", "Ξ", "Θ", "Φ", "Η", "0", "8"],
	["Ω", "Ψ", "Φ", "Θ", "Β", "8"],
];
const SCRAMBLE = "ΑΒΓΔΕΖΗΘΚΛΜΝΞΠΡΣΤΥΦΧΨΩαβγδεζηθκλμνξπρστφχψω0123456789";

interface Atlas {
	canvas: HTMLCanvasElement;
	cellW: number;
	cellH: number;
	boxW: number;
	boxH: number;
	pw: number;
	ph: number;
	ramp: number[][];
	scramble: number[];
}

function buildAtlas(
	fontPx: number,
	cellW: number,
	cellH: number,
	dpr: number,
	from: RGB,
	to: RGB,
	family: string,
): Atlas {
	const set = new Set<string>();
	RAMP.forEach((r) => r.forEach((c) => set.add(c)));
	for (const c of SCRAMBLE) set.add(c);
	const chars = [...set];
	const index = new Map(chars.map((c, i) => [c, i] as const));

	const pad = Math.ceil(fontPx * 0.35);
	const boxW = cellW + pad * 2;
	const boxH = cellH + pad * 2;
	const pw = Math.ceil(boxW * dpr);
	const ph = Math.ceil(boxH * dpr);

	const canvas = document.createElement("canvas");
	canvas.width = pw * chars.length;
	canvas.height = ph * TONES;
	const g = canvas.getContext("2d")!;
	g.font = `${fontPx * dpr}px ${family}`;
	g.textAlign = "center";
	g.textBaseline = "middle";
	for (let t = 0; t < TONES; t++) {
		g.fillStyle = toneColor(t, from, to);
		for (let i = 0; i < chars.length; i++)
			g.fillText(chars[i], i * pw + pw / 2, t * ph + ph / 2);
	}
	return {
		canvas,
		cellW,
		cellH,
		boxW,
		boxH,
		pw,
		ph,
		ramp: RAMP.map((r) => r.map((c) => index.get(c)!)),
		scramble: [...SCRAMBLE].map((c) => index.get(c)!),
	};
}

function drawGlyph(
	g: CanvasRenderingContext2D,
	at: Atlas,
	ci: number,
	tone: number,
	x: number,
	y: number,
	scale = 1,
) {
	const dw = at.boxW * scale;
	const dh = at.boxH * scale;
	g.drawImage(
		at.canvas,
		ci * at.pw,
		tone * at.ph,
		at.pw,
		at.ph,
		x + (at.cellW - dw) / 2,
		y + (at.cellH - dh) / 2,
		dw,
		dh,
	);
}

const rampGlyph = (at: Atlas, v: number, seed: number) => {
	const row = at.ramp[clamp(Math.floor(v * RAMP.length), 0, RAMP.length - 1)];
	return row[Math.floor(hash(seed, 17) * row.length)];
};

/* Paints `paint` offscreen at 2× and averages the alpha under each cell. */
function sampleGrid(
	w: number,
	h: number,
	cellW: number,
	cellH: number,
	paint: (g: CanvasRenderingContext2D) => void,
) {
	const ss = 2;
	const cols = Math.max(1, Math.floor(w / cellW));
	const rows = Math.max(1, Math.floor(h / cellH));
	const cw = Math.ceil(w * ss);
	const ch = Math.ceil(h * ss);
	const cv = document.createElement("canvas");
	cv.width = cw;
	cv.height = ch;
	const g = cv.getContext("2d", { willReadFrequently: true })!;
	g.setTransform(ss, 0, 0, ss, 0, 0);
	paint(g);
	const data = g.getImageData(0, 0, cw, ch).data;
	const v = new Float32Array(cols * rows);
	for (let r = 0; r < rows; r++) {
		const y0 = Math.floor(r * cellH * ss);
		const y1 = Math.min(ch, Math.floor((r + 1) * cellH * ss));
		for (let c = 0; c < cols; c++) {
			const x0 = Math.floor(c * cellW * ss);
			const x1 = Math.min(cw, Math.floor((c + 1) * cellW * ss));
			let sum = 0;
			let n = 0;
			for (let y = y0; y < y1; y++)
				for (let x = x0, p = (y * cw + x0) * 4; x < x1; x++, p += 4) {
					sum += data[p + 3];
					n++;
				}
			v[r * cols + c] = n ? sum / n / 255 : 0;
		}
	}
	return { cols, rows, v };
}

/* Weak devices get fewer glyphs. ?quality=low|high forces one. */
function highQuality(): boolean {
	const forced = params.get("quality");
	if (forced) return forced !== "low";
	const nav = navigator as Navigator & {
		deviceMemory?: number;
		connection?: { saveData?: boolean };
	};
	if (nav.connection?.saveData) return false;
	if ((nav.deviceMemory ?? 8) <= 4) return false;
	return (nav.hardwareConcurrency ?? 8) > 4;
}

/* ---------------------------------------------------------------- state */

const canvas = document.querySelector<HTMLCanvasElement>("#glyph-field");
const ctx = canvas?.getContext("2d");
const hi = highQuality();

let W = 0;
let H = 0;
let dpr = 1;
let accent: RGB = [217, 119, 87];
let text: RGB = [29, 28, 26];
let mono = "monospace";
let sans = "sans-serif";
let atField: Atlas | null = null;

const mouse = { x: -9999, y: -9999 };
let lastInput = 0;
let clock = 0;
let raf = 0;
let timer = 0;
let last = 0;
let running = false;

/* Where text sits; the field fades to a third behind it. */
let dim: DOMRect[] = [];
let dimAt = 0;
function measureDim() {
	dim = [...document.querySelectorAll<HTMLElement>(".id, .pane > *")].map((e) =>
		e.getBoundingClientRect(),
	);
}
function dimAtPoint(x: number, y: number): number {
	for (const r of dim)
		if (x > r.left - 12 && x < r.right + 12 && y > r.top - 8 && y < r.bottom + 8)
			return 0.3;
	return 1;
}

interface Mote {
	x: number;
	y: number;
	vx: number;
	vy: number;
	g: number;
	tone: number;
	seed: number;
	born: number;
	a: number;
}
interface Speck {
	x: number;
	y: number;
	vx: number;
	vy: number;
	size: number;
	seed: number;
	born: number;
	a: number;
}

let motes: Mote[] = [];
let specks: Speck[] = [];

function readTheme() {
	accent = cssColor("--accent");
	text = cssColor("--text");
	mono = cssFont("--font-mono", "monospace");
	sans = cssFont("--font-sans", "sans-serif");
	const px = 9;
	atField = buildAtlas(px, px * 0.62, px * 1.05, dpr, accent, text, mono);
}

function resize() {
	if (!canvas || !ctx) return;
	W = innerWidth;
	H = innerHeight;
	dpr = Math.min(2, devicePixelRatio || 1);
	canvas.width = Math.round(W * dpr);
	canvas.height = Math.round(H * dpr);
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	measureDim();
}

function seedField(bornFrom: number, bornSpread: number) {
	const area = W * H;
	const nMotes = Math.round(clamp(area / 9500, 36, 190) * (hi ? 1 : 0.45));
	const nSpecks = Math.round(nMotes * 1.8);
	const at = atField!;
	const k = motes.length;
	for (let i = 0; i < nMotes; i++) {
		const q = k + i;
		motes.push({
			x: W * hash(q, 1),
			y: H * hash(q, 2),
			vx: 0,
			vy: 0,
			g: rampGlyph(at, 0.15 + 0.85 * hash(q, 3) ** 1.6, q),
			tone: clamp(Math.round(1 + 6 * hash(q, 4) ** 1.4), 0, TONES - 1),
			seed: hash(q, 5),
			born: bornFrom + bornSpread * hash(q, 6),
			a: 0.35 + 0.45 * hash(q, 7),
		});
	}
	const s0 = specks.length;
	for (let i = 0; i < nSpecks; i++) {
		const q = s0 + i + 7919;
		specks.push({
			x: W * hash(q, 1),
			y: H * hash(q, 2),
			vx: 0,
			vy: 0,
			size: 1 + 1.4 * hash(q, 3),
			seed: hash(q, 4),
			born: bornFrom + bornSpread * hash(q, 5),
			a: 0.2 + 0.4 * hash(q, 6),
		});
	}
}

/* ---------------------------------------------------------------- field */

const R = 120;
const ALPHAS = [0.14, 0.3, 0.5, 0.8];
const buckets = [0, 1, 2, 3].map(() => [] as number[]);

function stepField(g: CanvasRenderingContext2D, dt: number, still: boolean) {
	const at = atField!;
	const T = clock;
	const nScr = at.scramble.length;

	for (let i = 0; i < motes.length; i++) {
		const p = motes[i];
		if (!still && T < p.born) continue;
		let lit = 0;
		if (!still) {
			const s = p.seed;
			let fx = 5 + 9 * Math.sin(s * 6.283 + T * 0.33 + p.y * 0.004);
			let fy = -2.5 + 7 * Math.cos(s * 5.1 + T * 0.29 + p.x * 0.004);
			const dx = p.x - mouse.x;
			const dy = p.y - mouse.y;
			const d2 = dx * dx + dy * dy;
			if (d2 < R * R) {
				const d = Math.sqrt(d2) || 1;
				const f = (1 - d / R) ** 2;
				fx += (dx / d) * 1100 * f;
				fy += (dy / d) * 1100 * f;
				lit = f;
			}
			p.vx += fx * dt;
			p.vy += fy * dt;
			const drag = 1 - Math.min(0.5, 1.5 * dt);
			p.vx *= drag;
			p.vy *= drag;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			if (p.x > W + 20) p.x = -20;
			else if (p.x < -20) p.x = W + 20;
			if (p.y > H + 20) p.y = -20;
			else if (p.y < -20) p.y = H + 20;
		}
		const fade = still ? 1 : smoothstep(0, 1.6, T - p.born);
		g.globalAlpha = clamp(p.a * fade * dimAtPoint(p.x, p.y) + lit * 0.55, 0, 1);
		const ci =
			lit > 0.15 && hash(i, Math.floor(T / 0.09)) < 0.35
				? at.scramble[Math.floor(hash(i + 31, Math.floor(T / 0.09)) * nScr)]
				: p.g;
		drawGlyph(g, at, ci, clamp(Math.round(p.tone + lit * 6), 0, TONES - 1), p.x, p.y);
	}
	g.globalAlpha = 1;

	for (const b of buckets) b.length = 0;
	for (let i = 0; i < specks.length; i++) {
		const p = specks[i];
		if (!still && T < p.born) continue;
		if (!still) {
			const s = p.seed;
			let fx = 3 + 8 * Math.sin(s * 9.1 + T * 0.45 + p.y * 0.006);
			let fy = -2 + 7 * Math.cos(s * 7.3 + T * 0.4 + p.x * 0.006);
			const dx = p.x - mouse.x;
			const dy = p.y - mouse.y;
			const d2 = dx * dx + dy * dy;
			if (d2 < 100 * 100) {
				const d = Math.sqrt(d2) || 1;
				const f = (1 - d / 100) ** 2;
				fx += (dx / d) * 1300 * f;
				fy += (dy / d) * 1300 * f;
			}
			p.vx += fx * dt;
			p.vy += fy * dt;
			const drag = 1 - Math.min(0.5, 1.8 * dt);
			p.vx *= drag;
			p.vy *= drag;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			if (p.x > W + 10) p.x = -10;
			else if (p.x < -10) p.x = W + 10;
			if (p.y > H + 10) p.y = -10;
			else if (p.y < -10) p.y = H + 10;
		}
		const fade = still ? 1 : smoothstep(0, 1.6, T - p.born);
		const a = p.a * fade * dimAtPoint(p.x, p.y);
		const bk = a > 0.5 ? 3 : a > 0.3 ? 2 : a > 0.15 ? 1 : 0;
		buckets[bk].push(p.x, p.y, p.size);
	}
	g.fillStyle = `rgb(${accent[0]},${accent[1]},${accent[2]})`;
	for (let bk = 0; bk < 4; bk++) {
		const arr = buckets[bk];
		if (!arr.length) continue;
		g.globalAlpha = ALPHAS[bk];
		g.beginPath();
		for (let k = 0; k < arr.length; k += 3) {
			const s = arr[k + 2];
			g.rect(Math.round(arr[k] - s / 2), Math.round(arr[k + 1] - s / 2), s, s);
		}
		g.fill();
	}
	g.globalAlpha = 1;
}

/* ---------------------------------------------------------------- intro */

interface Intro {
	step: (g: CanvasRenderingContext2D, dt: number) => boolean;
	finish: () => void;
}
let intro: Intro | null = null;

interface Letter {
	ch: string;
	x: number;
	y: number;
	w: number;
	h: number;
}

/* Each letter of `el` in viewport coordinates, ignoring the entrance
   transform its column is held at while the page waits. */
function measureLetters(el: HTMLElement, lift: number): Letter[] {
	const out: Letter[] = [];
	const range = document.createRange();
	const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		const t = node as Text;
		for (const m of t.data.matchAll(/\P{M}\p{M}*/gu)) {
			const ch = m[0];
			if (/\s/.test(ch)) continue;
			const i = m.index ?? 0;
			range.setStart(t, i);
			range.setEnd(t, i + ch.length);
			const r = range.getClientRects()[0];
			if (!r || r.width <= 0) continue;
			out.push({ ch, x: r.left, y: r.top - lift, w: r.width, h: r.height });
		}
	}
	return out;
}

const WORD = "HORAȚIU";
const WRITE = 1.1;
const SCRAMBLE_T = 0.3;
const HOLD = 0.45;
const T_DISSOLVE = WRITE + SCRAMBLE_T + HOLD;
const DISSOLVE_SPREAD = 0.9;
const T_REVEAL = T_DISSOLVE + 0.25;

function startIntro(nameEl: HTMLElement): Intro {
	try {
		sessionStorage.setItem("intro", "1");
	} catch {}
	const reveal = () => delete root.dataset.loading;

	const PER_LETTER = hi ? 5 : 2;
	const LINGER_MAX = hi ? 420 : 120;
	const SPECKS_PER = hi ? 2 : 1;

	const wordW = Math.min(W * 0.86, 1100);
	const fontPx = hi ? clamp(wordW / 150, 4.2, 8) : clamp(wordW / 115, 5.2, 9.5);
	const cellW = fontPx * 0.62;
	const cellH = fontPx * 1.05;
	const at = buildAtlas(fontPx, cellW, cellH, dpr, accent, text, mono);
	const atW = buildAtlas(fontPx * 1.5, cellW * 1.5, cellH * 1.5, dpr, text, text, mono);

	/* The word, letter-spaced, fitted to wordW. */
	const tracking = 0.06;
	probe.font = `600 100px ${sans}`;
	const letterW = [...WORD].map((ch) => probe.measureText(ch).width);
	const total100 =
		letterW.reduce((a, b) => a + b, 0) + tracking * 100 * (WORD.length - 1);
	const size = (100 * wordW) / total100;
	const k = size / 100;
	const m = probe.measureText(WORD);
	const ascent = m.actualBoundingBoxAscent * k;
	const descent = Math.max(0, m.actualBoundingBoxDescent * k);
	const pad = fontPx * 2;
	const rx = (W - wordW) / 2 - pad;
	const ry = H * 0.46 - (ascent + descent) / 2 - pad;
	const rw = wordW + pad * 2;
	const rh = ascent + descent + pad * 2;

	const grid = sampleGrid(rw, rh, cellW, cellH, (g) => {
		g.font = `600 ${size}px ${sans}`;
		g.fillStyle = "#000";
		let x = pad;
		for (let i = 0; i < WORD.length; i++) {
			g.fillText(WORD[i], x, pad + ascent);
			x += letterW[i] * k + tracking * size;
		}
	});

	/* ---- the word's glyphs ---- */
	const cells: number[] = [];
	for (let i = 0; i < grid.v.length; i++) if (grid.v[i] > 0.14) cells.push(i);
	const n = cells.length;
	const hx = new Float32Array(n);
	const hy = new Float32Array(n);
	const ci = new Uint16Array(n);
	const tone = new Uint8Array(n);
	const tA = new Float32Array(n);
	const tR = new Float32Array(n);
	const life = new Float32Array(n);
	const px = new Float32Array(n);
	const py = new Float32Array(n);
	const vx = new Float32Array(n);
	const vy = new Float32Array(n);
	const ax = new Float32Array(n);
	const ay = new Float32Array(n);
	const seed = new Float32Array(n);
	const linger = new Uint8Array(n);
	const state = new Uint8Array(n); // 0 placed, 1 flying, 2 gone

	let lingerCount = 0;
	const lingerP = Math.min(0.2, LINGER_MAX / Math.max(1, n));
	for (let j = 0; j < n; j++) {
		const cell = cells[j];
		const c = cell % grid.cols;
		const r = (cell / grid.cols) | 0;
		const v = grid.v[cell];
		hx[j] = rx + c * cellW;
		hy[j] = ry + r * cellH;
		seed[j] = hash(cell, 1);
		ci[j] = rampGlyph(at, 0.25 + v * 0.75, cell);
		tone[j] = clamp(Math.round(4 + v * 4 + (hash(cell, 2) - 0.5) * 2), 2, TONES - 1);
		const fx = (hx[j] - rx) / rw;
		const fy = (hy[j] - ry) / rh;
		tA[j] = WRITE * fx + 0.1 * fy + 0.05 * hash(cell, 3);
		/* 4×3 clumps leave together, so it crumbles rather than evaporates. */
		const clump = hash(((c / 4) | 0) * 131 + ((r / 3) | 0), 9);
		tR[j] = T_DISSOLVE + DISSOLVE_SPREAD * fx * 0.85 + 0.28 * clump + 0.1 * hash(cell, 4);
		const isLinger = lingerCount < LINGER_MAX && hash(cell, 5) < lingerP;
		linger[j] = isLinger ? 1 : 0;
		if (isLinger) lingerCount++;
		life[j] = 1.1 + 1.1 * hash(cell, 6);
		vx[j] = isLinger ? 12 + 30 * hash(cell, 7) : 35 + 120 * hash(cell, 7);
		vy[j] = isLinger ? -6 - 22 * hash(cell, 8) : -15 - 70 * hash(cell, 8);
		ax[j] = isLinger ? 18 : 120 + 140 * hash(cell, 10);
		ay[j] = isLinger ? -10 : -40 - 110 * hash(cell, 11);
	}

	/* ---- fine dust shed by the glyphs as they go ---- */
	const NS = n * SPECKS_PER;
	const sx = new Float32Array(NS);
	const sy = new Float32Array(NS);
	const svx = new Float32Array(NS);
	const svy = new Float32Array(NS);
	const sborn = new Float32Array(NS);
	const slife = new Float32Array(NS);
	const ssize = new Float32Array(NS);
	const sseed = new Float32Array(NS);
	const sdead = new Uint8Array(NS);
	for (let q = 0; q < NS; q++) {
		const j = (q / SPECKS_PER) | 0;
		sseed[q] = hash(q, 21);
		ssize[q] = 0.9 + 1.4 * hash(q, 24);
		sborn[q] = tR[j] + 0.02 + 0.22 * hash(q, 22);
		slife[q] = 0.7 + 1.2 * hash(q, 23);
		sx[q] = hx[j] + cellW * hash(q, 26);
		sy[q] = hy[j] + cellH * hash(q, 27);
		svx[q] = 20 + 170 * hash(q, 28);
		svy[q] = -10 - 120 * hash(q, 29);
	}

	/* ---- the name's letters: an overlay, and the characters that bring them ---- */
	const holder = nameEl.closest<HTMLElement>(".s") ?? nameEl;
	const lift = new DOMMatrixReadOnly(getComputedStyle(holder).transform).m42 || 0;
	const letters = measureLetters(nameEl, lift);
	const nL = letters.length;
	const cs = getComputedStyle(nameEl);
	nameEl.classList.add("glyph-hide");
	const layer = document.createElement("div");
	layer.className = "glyph-letters";
	layer.setAttribute("aria-hidden", "true");
	const spans = letters.map((L) => {
		const s = document.createElement("span");
		s.textContent = L.ch;
		Object.assign(s.style, {
			left: `${L.x}px`,
			top: `${L.y}px`,
			height: `${L.h}px`,
			lineHeight: `${L.h}px`,
			fontFamily: cs.fontFamily,
			fontSize: cs.fontSize,
			fontWeight: cs.fontWeight,
			letterSpacing: cs.letterSpacing,
		});
		layer.appendChild(s);
		return s;
	});
	document.body.appendChild(layer);

	const NQ = nL * PER_LETTER;
	const qsx = new Float32Array(NQ);
	const qsy = new Float32Array(NQ);
	const qcx = new Float32Array(NQ);
	const qcy = new Float32Array(NQ);
	const qtx = new Float32Array(NQ);
	const qty = new Float32Array(NQ);
	const qt0 = new Float32Array(NQ);
	const qdur = new Float32Array(NQ);
	const qdone = new Uint8Array(NQ);
	const letterAt = new Float32Array(nL);
	const letterOn = new Uint8Array(nL);
	let lettersOn = 0;

	if (nL && n) {
		/* Left of the word feeds the left of the name. */
		const srcOrder = Array.from({ length: n }, (_, i) => i).sort((a, b) => hx[a] - hx[b]);
		for (let l = 0; l < nL; l++) {
			const L = letters[l];
			const rank = l / Math.max(1, nL - 1);
			for (let kq = 0; kq < PER_LETTER; kq++) {
				const q = l * PER_LETTER + kq;
				const pick = clamp(rank + (hash(q, 1) - 0.5) * 0.12, 0, 1);
				const src = srcOrder[Math.round(pick * (n - 1))];
				const x0 = hx[src] + (hash(q, 2) - 0.5) * 6;
				const y0 = hy[src] + (hash(q, 3) - 0.5) * 6;
				const tx = L.x + L.w * (0.2 + 0.6 * hash(q, 4)) - atW.cellW / 2;
				const ty = L.y + L.h * (0.3 + 0.45 * hash(q, 5)) - atW.cellH / 2;
				const dx = tx - x0;
				const dy = ty - y0;
				const bend = (hash(q, 8) - 0.5) * 0.8;
				qsx[q] = x0;
				qsy[q] = y0;
				qtx[q] = tx;
				qty[q] = ty;
				qcx[q] = (x0 + tx) / 2 - dy * bend + 60;
				qcy[q] = (y0 + ty) / 2 + dx * bend - 50;
				qt0[q] = tR[src] + 0.03 + 0.18 * hash(q, 6);
				qdur[q] = 0.75 + 0.35 * hash(q, 7);
				letterAt[l] = Math.max(letterAt[l], qt0[q] + qdur[q] * 0.92);
			}
		}
	}

	/* ---- hurrying and skipping ---- */
	let speed = 1;
	const hurry = () => {
		speed = 3.6;
	};
	const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
	for (const ev of events) addEventListener(ev, hurry, { passive: true });

	let ended = false;
	let T = 0;

	function showName() {
		nameEl.classList.remove("glyph-hide");
		setTimeout(() => layer.remove(), 150);
	}

	/* Lingering dust carries on as part of the field. */
	function handOver() {
		for (let j = 0; j < n; j++) {
			if (!linger[j] || state[j] !== 1) continue;
			motes.push({
				x: px[j],
				y: py[j],
				vx: vx[j] * 0.3,
				vy: vy[j] * 0.3,
				g: ci[j],
				tone: Math.min(tone[j], 6),
				seed: seed[j],
				born: clock - 2,
				a: 0.5,
			});
		}
	}

	function finish() {
		if (ended) return;
		ended = true;
		for (const ev of events) removeEventListener(ev, hurry);
		reveal();
		showName();
	}

	const step = (g: CanvasRenderingContext2D, dt: number): boolean => {
		if (ended) return false;
		const sdt = dt * speed;
		T += sdt;
		if (T >= T_REVEAL) reveal();
		if (scrollY > 60) {
			finish();
			return false;
		}
		/* Work still in flight. Lingering glyphs stop counting once they've
		   settled; they're handed to the field when everything else is done. */
		let busy = 0;
		const nScr = at.scramble.length;

		for (let j = 0; j < n; j++) {
			if (state[j] === 2) continue;
			if (!linger[j] || T < tR[j] + 1.8) busy++;
			if (T < tA[j]) continue;
			if (T < tR[j]) {
				/* written, then held */
				const a = T - tA[j];
				let gl = ci[j];
				let tn = tone[j];
				let oy = 0;
				if (a < SCRAMBLE_T) {
					const kk = a / SCRAMBLE_T;
					if (kk < 0.82) gl = at.scramble[Math.floor(hash(j, Math.floor(a / 0.045)) * nScr)];
					tn = Math.round(TONES - 1 - (TONES - 1 - tone[j]) * easeOutCubic(kk));
					oy = -5 * (1 - easeOutCubic(kk));
					g.globalAlpha = Math.min(1, a / 0.06);
				} else g.globalAlpha = 1;
				drawGlyph(g, at, gl, tn, hx[j], hy[j] + oy);
				continue;
			}
			/* carried off */
			if (state[j] === 0) {
				state[j] = 1;
				px[j] = hx[j];
				py[j] = hy[j];
			}
			const b = T - tR[j];
			const s = seed[j];
			const Lg = linger[j] === 1;
			const settled = Lg && b > 1.8;
			const turb = settled ? 14 : 55 * (1 + b * 1.4);
			let fx = (settled ? 4 : ax[j]) + turb * Math.sin(s * 6.283 + T * 1.9 + py[j] * 0.017);
			let fy = (settled ? -3 : ay[j]) + turb * Math.cos(s * 5.1 + T * 1.6 + px[j] * 0.013);
			const ddx = px[j] - mouse.x;
			const ddy = py[j] - mouse.y;
			const d2 = ddx * ddx + ddy * ddy;
			let lit = 0;
			if (d2 < R * R) {
				const d = Math.sqrt(d2) || 1;
				const f = (1 - d / R) ** 2;
				fx += (ddx / d) * 1600 * f;
				fy += (ddy / d) * 1600 * f;
				lit = f;
			}
			vx[j] += fx * sdt;
			vy[j] += fy * sdt;
			const drag = settled ? 1.6 : 0.35;
			vx[j] *= 1 - Math.min(0.5, drag * sdt);
			vy[j] *= 1 - Math.min(0.5, drag * sdt);
			px[j] += vx[j] * sdt;
			py[j] += vy[j] * sdt;
			let alpha: number;
			let scale: number;
			if (Lg) {
				alpha = 1 - 0.55 * smoothstep(0, 1.6, b);
				scale = 1 - 0.15 * smoothstep(0, 1.6, b);
			} else {
				alpha = 1 - smoothstep(0.12, life[j], b);
				scale = 1 - 0.4 * smoothstep(0, life[j], b);
				if (alpha <= 0.01) {
					state[j] = 2;
					continue;
				}
			}
			const flash = 4 * Math.exp(-b * 5);
			const fade = Lg ? 1 - 0.3 * smoothstep(0, 1.5, b) : 1 - 0.45 * Math.min(1, b);
			const tn = clamp(Math.round(tone[j] * fade + flash + lit * 6), 0, TONES - 1);
			const gl =
				hash(j, Math.floor(b / 0.11)) < (settled ? 0.04 : 0.28)
					? at.scramble[Math.floor(hash(j + 31, Math.floor(b / 0.11)) * nScr)]
					: ci[j];
			g.globalAlpha = clamp(alpha + lit * 0.6, 0, 1);
			drawGlyph(g, at, gl, tn, px[j], py[j], scale);
		}

		/* fine dust */
		for (const bk of buckets) bk.length = 0;
		for (let q = 0; q < NS; q++) {
			if (sdead[q]) continue;
			busy++;
			if (T < sborn[q]) continue;
			const b = T - sborn[q];
			const s = sseed[q];
			const turb = 90 * (1 + b);
			const fx = 150 + turb * Math.sin(s * 9.1 + T * 2.3 + sy[q] * 0.021);
			const fy = -90 + turb * Math.cos(s * 7.3 + T * 2.0 + sx[q] * 0.019);
			svx[q] += fx * sdt;
			svy[q] += fy * sdt;
			svx[q] *= 1 - Math.min(0.5, 0.6 * sdt);
			svy[q] *= 1 - Math.min(0.5, 0.6 * sdt);
			sx[q] += svx[q] * sdt;
			sy[q] += svy[q] * sdt;
			const a = 0.85 * (1 - smoothstep(0.1, slife[q], b));
			if (a <= 0.02) {
				sdead[q] = 1;
				continue;
			}
			const bk = a > 0.6 ? 3 : a > 0.4 ? 2 : a > 0.2 ? 1 : 0;
			buckets[bk].push(sx[q], sy[q], ssize[q]);
		}
		g.fillStyle = `rgb(${accent[0]},${accent[1]},${accent[2]})`;
		for (let bk = 0; bk < 4; bk++) {
			const arr = buckets[bk];
			if (!arr.length) continue;
			g.globalAlpha = ALPHAS[bk];
			g.beginPath();
			for (let kk = 0; kk < arr.length; kk += 3) {
				const s = arr[kk + 2];
				g.rect(arr[kk] - s / 2, arr[kk + 1] - s / 2, s, s);
			}
			g.fill();
		}
		g.globalAlpha = 1;

		/* the characters that bring the name's letters */
		const nScrW = atW.scramble.length;
		for (let q = 0; q < NQ; q++) {
			if (qdone[q]) continue;
			busy++;
			if (T < qt0[q]) continue;
			const p = (T - qt0[q]) / qdur[q];
			if (p >= 1) {
				qdone[q] = 1;
				continue;
			}
			const e = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
			const u = 1 - e;
			const x = u * u * qsx[q] + 2 * u * e * qcx[q] + e * e * qtx[q];
			const y = u * u * qsy[q] + 2 * u * e * qcy[q] + e * e * qty[q];
			const gl = atW.scramble[Math.floor(hash(q, Math.floor((T - qt0[q]) / 0.07)) * nScrW)];
			g.globalAlpha = smoothstep(0, 0.15, p) * (1 - smoothstep(0.8, 1, p));
			drawGlyph(g, atW, gl, Math.round(5 + 4 * smoothstep(0, 0.6, p)), x, y, 1 - 0.35 * smoothstep(0.7, 1, p));
		}
		g.globalAlpha = 1;

		/* real letters light up as their characters land */
		if (lettersOn < nL) {
			for (let l = 0; l < nL; l++) {
				if (letterOn[l] || T < letterAt[l]) continue;
				letterOn[l] = 1;
				lettersOn++;
				spans[l].classList.add("on");
			}
			if (lettersOn === nL) setTimeout(showName, 650);
		}

		if (busy === 0 && lettersOn === nL) {
			handOver();
			finish();
			return false;
		}
		return true;
	};

	return { step, finish };
}

/* ----------------------------------------------------------------- loop */

function frame(now: number) {
	raf = 0;
	if (!ctx || document.hidden) {
		running = false;
		return;
	}
	const dt = Math.min(0.1, (now - last) / 1000);
	last = now;
	clock += dt;
	if (performance.now() - dimAt > 250) {
		measureDim();
		dimAt = performance.now();
	}
	ctx.clearRect(0, 0, W, H);
	stepField(ctx, dt, false);
	if (intro && !intro.step(ctx, dt)) intro = null;
	schedule();
}

/* Full rate while something is happening; about 30 fps when the page sits
   idle, since the drift is slow. */
function schedule() {
	if (raf || timer) return;
	running = true;
	const idle = !intro && performance.now() - lastInput > 3000;
	if (idle)
		timer = window.setTimeout(() => {
			timer = 0;
			raf = requestAnimationFrame(frame);
		}, 18);
	else raf = requestAnimationFrame(frame);
}

function drawStill() {
	if (!ctx) return;
	ctx.clearRect(0, 0, W, H);
	measureDim();
	stepField(ctx, 0, true);
}

/* ---------------------------------------------------------------- hover */

/* Labels decode through Greek letters, left to right. Only mono labels opt
   in (data-scramble), so the width never moves. */
const scrambling = new WeakSet<HTMLElement>();
function scramble(el: HTMLElement) {
	if (scrambling.has(el) || reduced.matches) return;
	const target = el.dataset.label ?? el.textContent ?? "";
	el.dataset.label = target;
	if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", target);
	scrambling.add(el);
	const start = performance.now();
	const dur = 320;
	const tick = (now: number) => {
		const p = (now - start) / dur;
		if (p >= 1) {
			el.textContent = target;
			scrambling.delete(el);
			return;
		}
		let out = "";
		for (let i = 0; i < target.length; i++) {
			const ch = target[i];
			const settle = (i + 1) / target.length;
			out +=
				ch === " " || p > settle
					? ch
					: SCRAMBLE[Math.floor(hash(i, Math.floor(now / 45)) * SCRAMBLE.length)];
		}
		el.textContent = out;
		requestAnimationFrame(tick);
	};
	requestAnimationFrame(tick);
}

const scrambleTarget = (e: Event) =>
	e.target instanceof Element ? e.target.closest<HTMLElement>("[data-scramble]") : null;
document.addEventListener("pointerover", (e) => {
	const el = scrambleTarget(e);
	if (el) scramble(el);
});
document.addEventListener("focusin", (e) => {
	const el = scrambleTarget(e);
	if (el?.matches(":focus-visible")) scramble(el);
});

/* ---------------------------------------------------------------- start */

function start() {
	if (!canvas || !ctx) return;
	resize();
	readTheme();
	const nameEl = document.querySelector<HTMLElement>("[data-glyph-name]");
	if (nameEl && "intro" in root.dataset && !reduced.matches) {
		intro = startIntro(nameEl);
		seedField(T_DISSOLVE + 0.6, 2.2);
	} else seedField(0, 1.2);

	if (reduced.matches) {
		drawStill();
		return;
	}
	last = performance.now();
	lastInput = last;
	schedule();
}

addEventListener(
	"pointermove",
	(e) => {
		mouse.x = e.clientX;
		mouse.y = e.clientY;
		lastInput = performance.now();
	},
	{ passive: true },
);
document.addEventListener("pointerleave", () => {
	mouse.x = mouse.y = -9999;
});
addEventListener("scroll", () => (lastInput = performance.now()), { passive: true });
addEventListener("resize", () => {
	resize();
	readTheme();
	if (reduced.matches) drawStill();
});
document.addEventListener("visibilitychange", () => {
	if (!document.hidden && !running && !reduced.matches) {
		last = performance.now();
		schedule();
	}
});
darkScheme.addEventListener("change", () => {
	readTheme();
	if (reduced.matches) drawStill();
});
document.addEventListener("astro:page-load", () => {
	measureDim();
	if (reduced.matches) drawStill();
});

if ("ready" in root.dataset) start();
else document.addEventListener("page:ready", start, { once: true });
