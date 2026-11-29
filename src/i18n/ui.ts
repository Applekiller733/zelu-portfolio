/* The two languages and every piece of interface copy that isn't content.
   English lives at the root, Romanian under /ro/; a page's path is otherwise
   the same in both, so switching language is a prefix swap. */

export const langs = ["en", "ro"] as const;
export type Lang = (typeof langs)[number];

export const ogLocale: Record<Lang, string> = { en: "en_US", ro: "ro_RO" };

/* `path` is the English path, starting and ending with "/". */
export const localePath = (lang: Lang, path: string) =>
	lang === "en" ? path : `/ro${path}`;

/* The language a URL path belongs to, and its path with the prefix taken off. */
export function splitPath(pathname: string): { lang: Lang; path: string } {
	const withSlash = pathname.endsWith("/") ? pathname : `${pathname}/`;
	if (withSlash === "/ro/" || withSlash.startsWith("/ro/"))
		return { lang: "ro", path: withSlash.slice(3) };
	return { lang: "en", path: withSlash };
}

export const projectGroupKeys = [
	"client",
	"products",
	"concepts",
	"research",
] as const;
export type ProjectGroup = (typeof projectGroupKeys)[number];

const en = {
	role: "Data engineer & software developer.",
	basedIn: "Based in Cluj-Napoca, Romania.",
	openToWork: "Open to remote work and software projects",
	nav: {
		projects: "Projects",
		experience: "Experience",
		now: "Now",
		writing: "Writing",
	},
	navLabel: "Sections",
	linksLabel: "Elsewhere",
	langSwitch: { label: "Language", other: "Română", otherShort: "RO" },
	home: "home",
	selected: "Selected work",
	allProjects: "All projects",
	projectsTitle: "Projects",
	projectsDescription:
		"Projects by Horațiu-Gabriel Maier: client sites that are live, products, concepts, and research on cryptographic image watermarking.",
	groups: {
		client: "Client work",
		products: "Products",
		concepts: "Concepts",
		research: "Research",
	} satisfies Record<ProjectGroup, string>,
	backToProjects: "← projects",
	meta: { years: "Years", role: "Role", status: "Status" },
	whatItDoes: "What it does",
	builtWith: "Built with",
	next: "Next",
	experienceTitle: "Experience",
	experienceDescription:
		"Where Horațiu-Gabriel Maier has worked and studied: data engineering, client sites, the products he builds, his degrees and the languages he speaks.",
	work: "Work",
	education: "Education",
	languages: "Languages",
	nowTitle: "Now",
	nowDescription: "What Horațiu-Gabriel Maier is doing this month.",
	nowColumns: { pid: "PID", job: "JOB", state: "STATE", since: "SINCE" },
	states: { running: "running", wip: "wip", idle: "idle", throttled: "throttled" },
	updated: "Last updated",
	notFound: "There’s nothing at this address.",
	video: { play: "play", pause: "pause", playLabel: "Play video", pauseLabel: "Pause video" },
	screenshot: "screenshot",
};

type Ui = typeof en;

const ro: Ui = {
	role: "Data engineer & software developer.",
	basedIn: "Din Cluj-Napoca, România.",
	openToWork: "Disponibil pentru remote și proiecte software",
	nav: {
		projects: "Proiecte",
		experience: "Experiență",
		now: "Acum",
		writing: "Scrieri",
	},
	navLabel: "Secțiuni",
	linksLabel: "În altă parte",
	langSwitch: { label: "Limba", other: "English", otherShort: "EN" },
	home: "acasă",
	selected: "Proiecte alese",
	allProjects: "Toate proiectele",
	projectsTitle: "Proiecte",
	projectsDescription:
		"Proiectele lui Horațiu-Gabriel Maier: site-uri pentru clienți, live, produse, concepte și cercetare despre semnături criptografice ascunse în imagini.",
	groups: {
		client: "Pentru clienți",
		products: "Produse",
		concepts: "Concepte",
		research: "Cercetare",
	},
	backToProjects: "← proiecte",
	meta: { years: "Ani", role: "Rol", status: "Stare" },
	whatItDoes: "Ce face",
	builtWith: "Construit cu",
	next: "Următorul",
	experienceTitle: "Experiență",
	experienceDescription:
		"Unde a lucrat și a studiat Horațiu-Gabriel Maier: data engineering, site-uri pentru clienți, produsele pe care le construiește, studiile și limbile pe care le vorbește.",
	work: "Experiență profesională",
	education: "Educație",
	languages: "Limbi",
	nowTitle: "Acum",
	nowDescription: "Ce face Horațiu-Gabriel Maier luna asta.",
	nowColumns: { pid: "PID", job: "PROCES", state: "STARE", since: "DIN" },
	states: { running: "rulează", wip: "wip", idle: "inactiv", throttled: "limitat" },
	updated: "Actualizat",
	notFound: "Nu e nimic la adresa asta.",
	video: { play: "play", pause: "pauză", playLabel: "Pornește video", pauseLabel: "Oprește video" },
	screenshot: "captură",
};

export const ui: Record<Lang, Ui> = { en, ro };

export const dateFmt = (lang: Lang) =>
	new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "ro-RO", {
		day: "numeric",
		month: "long",
		year: "numeric",
	});
