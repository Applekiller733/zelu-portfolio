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
	name: "Horațiu-Gabriel Maier",
	/* The free Vercel URL until maierhoratiu.dev is registered. Change it here
	   and in astro.config.mjs. */
	url: "https://horatiu-portfolio.vercel.app",
	role: "Data engineer & software developer",
	description: {
		en: "Horațiu-Gabriel Maier is a data engineer in Cluj-Napoca, Romania, building data pipelines, client sites, and the products and tools around them.",
		ro: "Horațiu-Gabriel Maier este data engineer în Cluj-Napoca și construiește pipeline-uri de date, site-uri pentru clienți și produsele și uneltele din jurul lor.",
	} satisfies Record<Lang, string>,
	openToWork: true,
	xHandle: "horacious7",
	links: [
		{ label: "X", href: "https://x.com/horacious7" },
		{ label: "GitHub", href: "https://github.com/Horacious7" },
		{
			label: "LinkedIn",
			href: "https://www.linkedin.com/in/hora%C8%9Biu-gabriel-maier-514417313/",
		},
		{ label: "Email", href: "mailto:maierhoratiu7@gmail.com" },
		...(showCV
			? [{ label: "CV", href: "/Horatiu-Gabriel-Maier-CV.pdf", newTab: true }]
			: []),
	] satisfies SiteLink[],

	/* The home page, beside the name. */
	about: {
		en: [
			["I build data pipelines, and the products and tools around them."],
			[
				"Since April 2026 I've been a data engineer at Porsche Engineering in Cluj. Outside it I build sites for clients and products of my own, and I'm doing an MSc in High Performance Computing and Big Data at ",
				{ text: "Babeș-Bolyai University", href: "https://www.cs.ubbcluj.ro/" },
				".",
			],
			["Away from a keyboard: philosophy, history and the gym."],
		],
		ro: [
			["Construiesc pipeline-uri de date și produsele și uneltele din jurul lor."],
			[
				"Din aprilie 2026 sunt data engineer la Porsche Engineering în Cluj. În afara jobului fac site-uri pentru clienți și produse proprii, și urmez un master în High Performance Computing and Big Data la ",
				{ text: "Universitatea Babeș-Bolyai", href: "https://www.cs.ubbcluj.ro/" },
				".",
			],
			["Departe de tastatură: filozofie, istorie și sala."],
		],
	} satisfies Record<Lang, Rich[]>,

	/* The only wording about current and past employers on the site. The owner
	   approves it word for word; nothing else about Porsche Engineering goes
	   anywhere else. */
	experience: {
		en: [
			{
				org: "Porsche Engineering",
				role: "Data engineer · Cluj-Napoca",
				when: "Apr 2026 – present",
				body: [
					"I'm a data engineer at Porsche Engineering in Cluj, working on data and automation. I build Databricks and PySpark pipelines and small dashboards, and Power Platform apps and flows, including AI models trained and deployed from the platform. I'm my team's AI enabler, bringing AI tools into its day-to-day work. I work with clients every day, international clients included, on technical consulting, and I represent Romania in the company's student organisation.",
				],
			},
			{
				org: "Freelance",
				role: "Full-stack developer",
				when: "Mar 2026 – present",
				body: [
					"Sites for clients, built end to end and live: ",
					{ text: "Lara Cons", href: "/projects/laracons/" },
					", an accounting firm, and ",
					{ text: "Aquora Spa", href: "/projects/aquora-spa/" },
					", a hot tub maker, with a fully customisable 3D configurator.",
				],
			},
			{
				org: "Fisko",
				role: "Co-builder",
				when: "2026",
				body: [
					"An AI tool that turns a month of receipts into one import file for SAGA or WinMENTOR. We built it as a team of two, and it's live at ",
					{ text: "fisko.ro", href: "https://fisko.ro/en" },
					". ",
					{ text: "More", href: "/projects/fisko/" },
					".",
				],
			},
			{
				org: "SAP",
				role: "Deployment Lead",
				when: "Feb – Aug 2025",
				body: [
					"I worked at SAP itself, the company that makes the software, not at a partner implementing it. As a Deployment Lead I delivered SAP Ariba Sourcing implementations, with Groovy scripting in SAP Cloud Integration, in an international team spread across four countries.",
				],
			},
		],
		ro: [
			{
				org: "Porsche Engineering",
				role: "Data engineer · Cluj-Napoca",
				when: "apr. 2026 – prezent",
				body: [
					"Sunt data engineer la Porsche Engineering în Cluj și lucrez pe date și automatizare. Construiesc pipeline-uri în Databricks și PySpark și dashboard-uri mici, plus aplicații și fluxuri în Power Platform, inclusiv modele AI antrenate și publicate din platformă. Sunt AI enabler-ul echipei și aduc unelte AI în munca ei de zi cu zi. Lucrez zi de zi cu clienții, inclusiv cu clienți din străinătate, pe consultanță tehnică, și reprezint România în organizația de studenți a companiei.",
				],
			},
			{
				org: "Freelance",
				role: "Full-stack developer",
				when: "mar. 2026 – prezent",
				body: [
					"Site-uri pentru clienți, construite cap-coadă și live: ",
					{ text: "Lara Cons", href: "/ro/projects/laracons/" },
					", o firmă de contabilitate, și ",
					{ text: "Aquora Spa", href: "/ro/projects/aquora-spa/" },
					", un producător de ciubere, cu un configurator 3D complet personalizabil.",
				],
			},
			{
				org: "Fisko",
				role: "Co-autor",
				when: "2026",
				body: [
					"O unealtă AI care transformă bonurile și facturile unei luni într-un singur fișier de import pentru SAGA sau WinMENTOR. Am construit-o în doi și e live pe ",
					{ text: "fisko.ro", href: "https://fisko.ro/" },
					". ",
					{ text: "Detalii", href: "/ro/projects/fisko/" },
					".",
				],
			},
			{
				org: "SAP",
				role: "Deployment Lead",
				when: "feb. – aug. 2025",
				body: [
					"Am lucrat chiar la SAP, compania care face software-ul, nu la un partener care îl implementează. Ca Deployment Lead am livrat implementări SAP Ariba Sourcing, cu scripturi Groovy în SAP Cloud Integration, într-o echipă internațională din patru țări.",
				],
			},
		],
	} satisfies Record<Lang, ExperienceRow[]>,

	/* Degrees, newest first, on the Experience page under their own heading. */
	education: {
		en: [
			{
				org: "Babeș-Bolyai University",
				role: "MSc, High Performance Computing and Big Data",
				when: "2026 – 2028",
				body: ["At the Faculty of Mathematics and Computer Science in Cluj, alongside my job."],
			},
			{
				org: "Babeș-Bolyai University",
				role: "BSc, Mathematics and Computer Science",
				when: "2023 – 2026",
				body: [
					"Bachelor's thesis: ",
					{ text: "TRACE", href: "/projects/trace/" },
					", invisible RSA-2048 signatures inside images, supervised by Prof. Septimiu Crivei.",
				],
			},
		],
		ro: [
			{
				org: "Universitatea Babeș-Bolyai",
				role: "Master, High Performance Computing and Big Data",
				when: "2026 – 2028",
				body: ["La Facultatea de Matematică și Informatică din Cluj, în paralel cu jobul."],
			},
			{
				org: "Universitatea Babeș-Bolyai",
				role: "Licență, Matematică și Informatică",
				when: "2023 – 2026",
				body: [
					"Lucrarea de licență: ",
					{ text: "TRACE", href: "/ro/projects/trace/" },
					", semnături RSA-2048 invizibile în imagini, coordonată de Prof. dr. Septimiu Crivei.",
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
			{ name: "German", level: "A2, working toward B1" },
		],
		ro: [
			{ name: "Română", level: "Nativă" },
			{ name: "Engleză", level: "Fluentă" },
			{ name: "Germană", level: "A2, în drum spre B1" },
		],
	} satisfies Record<Lang, LanguageRow[]>,

	/* The Now page, written as a process list. Bump `nowUpdated` with it. */
	nowUpdated: new Date("2026-11-29"),
	now: {
		en: {
			rows: [
				{ job: ["data engineering at Porsche Engineering"], state: "running", since: "Apr 2026" },
				{ job: ["MSc, HPC and Big Data, Babeș-Bolyai"], state: "running", since: "2026–2028" },
				{ job: [{ text: "aquoraspa.ro", href: "/projects/aquora-spa/" }], state: "running", since: "2026" },
				{ job: [{ text: "laracons.ro", href: "/projects/laracons/" }], state: "running", since: "2026" },
				{ job: [{ text: "fisko.ro", href: "/projects/fisko/" }], state: "idle", since: "2026" },
				{ job: ["TAHARA (not public yet)"], state: "wip", since: "2026" },
				{ job: ["gym"], state: "running", since: "—" },
				{ job: ["sleep"], state: "throttled", since: "—" },
			],
			notes: [
				"From web design and Blender modelling to data pipelines and full-stack apps, I program a bit of everything.",
			],
		},
		ro: {
			rows: [
				{ job: ["data engineering la Porsche Engineering"], state: "running", since: "apr. 2026" },
				{ job: ["master, HPC și Big Data, Babeș-Bolyai"], state: "running", since: "2026–2028" },
				{ job: [{ text: "aquoraspa.ro", href: "/ro/projects/aquora-spa/" }], state: "running", since: "2026" },
				{ job: [{ text: "laracons.ro", href: "/ro/projects/laracons/" }], state: "running", since: "2026" },
				{ job: [{ text: "fisko.ro", href: "/ro/projects/fisko/" }], state: "idle", since: "2026" },
				{ job: ["TAHARA (încă nepublic)"], state: "wip", since: "2026" },
				{ job: ["sală"], state: "running", since: "—" },
				{ job: ["somn"], state: "throttled", since: "—" },
			],
			notes: [
				"De la web design și modelare în Blender la pipeline-uri de date și aplicații full-stack, programez de toate.",
			],
		},
	} satisfies Record<Lang, { rows: NowRow[]; notes: string[] }>,
};

export type { Rich, ExperienceRow, LanguageRow, NowRow };
