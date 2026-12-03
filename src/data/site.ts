/* Site metadata, links, and the copy most likely to change. This is the only
   file that may name an employer (scripts/guard.sh checks), so the about
   text, the experience list and the Now table live here, in both languages. */
import type { Lang } from "../i18n/ui";

/* `newTab` forces target=_blank for same-origin links the http check misses —
   the CV opens in its own tab so it doesn't navigate away from the page. */
type SiteLink = { label: string; href: string; newTab?: boolean };

/* Flip this on once the English CV exists. */
const showCV = false;

/* A paragraph is plain text with optional inline links. */
type Rich = (string | { text: string; href: string })[];

type ExperienceRow = {
	org: string;
	role: string;
	when: string;
	body: Rich;
};

type LanguageRow = { name: string; level: string };

type NowRow = {
	job: Rich;
	state: "running" | "wip" | "idle" | "throttled";
	since: string;
};

export const site = {
	name: "Popa Zelu Andrei",
	/* The Vercel URL this repo deploys to. Change it here and in
	   astro.config.mjs; the portfolio's public home is kaivo.ro/zelu/. */
	url: "https://zelu-portfolio.vercel.app",
	role: "QA automation engineer & software developer",
	description: {
		en: "Popa Zelu Andrei is a QA automation engineer and software developer in Cluj-Napoca, Romania, building sites and full-stack apps for clients, and renders and models in Blender.",
		ro: "Popa Zelu Andrei este QA automation engineer și software developer în Cluj-Napoca și construiește site-uri și aplicații full-stack pentru clienți, plus randări și modele în Blender.",
	} satisfies Record<Lang, string>,
	openToWork: true,
	links: [
		{ label: "GitHub", href: "https://github.com/Applekiller733" },
		{
			label: "LinkedIn",
			href: "https://www.linkedin.com/in/zelu-andrei-popa-b88b95331/",
		},
		{ label: "Email", href: "mailto:zelu2728@gmail.com" },
		...(showCV
			? [{ label: "CV", href: "/Popa-Zelu-Andrei-CV.pdf", newTab: true }]
			: []),
	] satisfies SiteLink[],

	/* The home page, beside the name. */
	about: {
		en: [
			["I build sites and full-stack apps, and renders and models in Blender."],
			[
				"Since November 2026 I've been a QA automation engineer at Porsche Engineering in Cluj. Outside it I build sites for clients, and I'm doing an MSc in Data Science at ",
				{ text: "Babeș-Bolyai University", href: "https://www.cs.ubbcluj.ro/" },
				".",
			],
		],
		ro: [
			["Construiesc site-uri și aplicații full-stack, plus randări și modele în Blender."],
			[
				"Din noiembrie 2026 sunt QA automation engineer la Porsche Engineering în Cluj. În afara jobului fac site-uri pentru clienți și urmez un master în Data Science la ",
				{ text: "Universitatea Babeș-Bolyai", href: "https://www.cs.ubbcluj.ro/" },
				".",
			],
		],
	} satisfies Record<Lang, Rich[]>,

	/* The only wording about current and past employers on the site. The owner
	   approves it word for word; nothing else about Porsche Engineering goes
	   anywhere else. */
	experience: {
		en: [
			{
				org: "Porsche Engineering",
				role: "QA automation engineer · Cluj-Napoca",
				when: "Nov 2026 – present",
				body: [
					"I build automated testing systems with AI, and I work on Power Platform apps and flows. I'm meticulous in my work and often catch problems before they reach clients. I also work directly with clients on technical consulting.",
				],
			},
			{
				org: "Freelance",
				role: "Full-stack developer & designer · Cluj-Napoca",
				when: "Jul 2026 – present",
				body: [
					"Sites for clients, built from scratch and live: ",
					{ text: "Bugy Adventures", href: "/projects/bugy-adventures/" },
					", off-road tours in the Trascău Mountains, ",
					{ text: "Nova Restaurant", href: "/projects/nova-restaurant/" },
					", a restaurant in Alba Iulia, and ",
					{ text: "CREATIV MCA", href: "/projects/creativ-mca/" },
					", a marketing agency. Alongside them I helped create a brand identity and designed posters, business cards and folders, ready for print.",
				],
			},
		],
		ro: [
			{
				org: "Porsche Engineering",
				role: "QA automation engineer · Cluj-Napoca",
				when: "nov. 2026 – prezent",
				body: [
					"Construiesc sisteme de testare automată cu ajutorul AI și lucrez pe Power Platform, la aplicații și fluxuri. Sunt foarte meticulos în munca mea și adesea depistez probleme înainte să ajungă la clienți. Lucrez și direct cu clienții, pe consultanță tehnică.",
				],
			},
			{
				org: "Freelance",
				role: "Full-stack developer & designer · Cluj-Napoca",
				when: "iul. 2026 – prezent",
				body: [
					"Site-uri pentru clienți, construite de la zero și live: ",
					{ text: "Bugy Adventures", href: "/ro/projects/bugy-adventures/" },
					", ture off-road în Munții Trascău, ",
					{ text: "Nova Restaurant", href: "/ro/projects/nova-restaurant/" },
					", un restaurant din Alba Iulia, și ",
					{ text: "CREATIV MCA", href: "/ro/projects/creativ-mca/" },
					", o agenție de marketing. În paralel am ajutat la crearea unei identități de brand și am făcut design pentru postere, cărți de vizită și mape, gata de tipar.",
				],
			},
		],
	} satisfies Record<Lang, ExperienceRow[]>,

	/* Degrees, newest first, on the Experience page under their own heading. */
	education: {
		en: [
			{
				org: "Babeș-Bolyai University",
				role: "MSc, Data Science",
				when: "2026 – 2028",
				body: ["At the Faculty of Mathematics and Computer Science in Cluj, alongside my job and freelance work."],
			},
			{
				org: "Babeș-Bolyai University",
				role: "BSc, Computer Science",
				when: "2023 – 2026",
				body: [
					"Bachelor's thesis: ",
					{ text: "Mesmer", href: "https://github.com/Applekiller733/Mesmer" },
					", a full-stack app for personal use with a deterministic song recommendation system based on the tracks' acoustic qualities.",
				],
			},
		],
		ro: [
			{
				org: "Universitatea Babeș-Bolyai",
				role: "Master, Data Science",
				when: "2026 – 2028",
				body: ["La Facultatea de Matematică și Informatică din Cluj, în paralel cu jobul și munca de freelance."],
			},
			{
				org: "Universitatea Babeș-Bolyai",
				role: "Licență, Informatică",
				when: "2023 – 2026",
				body: [
					"Lucrarea de licență: ",
					{ text: "Mesmer", href: "https://github.com/Applekiller733/Mesmer" },
					", o aplicație full-stack pentru uz personal, cu un sistem determinist de recomandări de piese, bazat pe calitățile acustice ale pieselor.",
				],
			},
		],
	} satisfies Record<Lang, ExperienceRow[]>,

	/* Spoken languages, last on the Experience page. Levels as they stand,
	   never rounded up. */
	languages: {
		en: [
			{ name: "Romanian", level: "Native" },
			{ name: "English", level: "Fluent" },
		],
		ro: [
			{ name: "Română", level: "Nativă" },
			{ name: "Engleză", level: "Fluentă" },
		],
	} satisfies Record<Lang, LanguageRow[]>,

	/* The Now page, written as a process list. Bump `nowUpdated` with it. */
	nowUpdated: new Date("2026-12-03"),
	now: {
		en: {
			rows: [
				{ job: ["QA automation at Porsche Engineering"], state: "running", since: "Nov 2026" },
				{ job: ["MSc, Data Science, Babeș-Bolyai"], state: "running", since: "2026–2028" },
				{ job: [{ text: "bugyadventures.ro", href: "/projects/bugy-adventures/" }], state: "running", since: "2026" },
				{ job: [{ text: "novarestaurant.ro", href: "/projects/nova-restaurant/" }], state: "running", since: "2026" },
				{ job: [{ text: "mca-creativ.ro", href: "/projects/creativ-mca/" }], state: "running", since: "2026" },
				{ job: ["TAHARA (not public yet)"], state: "wip", since: "2026" },
				{ job: ["World of Warcraft"], state: "running", since: "2015" },
			],
			notes: [
				"From client sites and full-stack apps to test automation and Blender renders, I build a bit of everything.",
			],
		},
		ro: {
			rows: [
				{ job: ["QA automation la Porsche Engineering"], state: "running", since: "nov. 2026" },
				{ job: ["master, Data Science, Babeș-Bolyai"], state: "running", since: "2026–2028" },
				{ job: [{ text: "bugyadventures.ro", href: "/ro/projects/bugy-adventures/" }], state: "running", since: "2026" },
				{ job: [{ text: "novarestaurant.ro", href: "/ro/projects/nova-restaurant/" }], state: "running", since: "2026" },
				{ job: [{ text: "mca-creativ.ro", href: "/ro/projects/creativ-mca/" }], state: "running", since: "2026" },
				{ job: ["TAHARA (încă nepublic)"], state: "wip", since: "2026" },
				{ job: ["World of Warcraft"], state: "running", since: "2015" },
			],
			notes: [
				"De la site-uri pentru clienți și aplicații full-stack la testare automată și randări în Blender, construiesc de toate.",
			],
		},
	} satisfies Record<Lang, { rows: NowRow[]; notes: string[] }>,
};

export type { Rich, ExperienceRow, LanguageRow, NowRow };
