import { getCollection, type CollectionEntry } from "astro:content";
import { localePath, projectGroupKeys, ui, type Lang } from "../i18n/ui";

export type Project = CollectionEntry<"projects"> & { slug: string };

/* Entries are "en/<slug>" and "ro/<slug>"; a page only ever wants one language. */
export async function getProjects(lang: Lang): Promise<Project[]> {
	const prefix = `${lang}/`;
	return (
		await getCollection(
			"projects",
			({ id, data }) =>
				id.startsWith(prefix) &&
				(import.meta.env.PROD ? data.draft !== true : true),
		)
	)
		.map((p) => ({ ...p, slug: p.id.slice(prefix.length) }))
		.sort(
			(a, b) =>
				projectGroupKeys.indexOf(a.data.group) -
					projectGroupKeys.indexOf(b.data.group) ||
				a.data.order - b.data.order ||
				a.data.title.localeCompare(b.data.title, lang),
		);
}

export const projectPath = (lang: Lang, slug: string) =>
	localePath(lang, `/projects/${slug}/`);

/* The projects page's shape: groups in schema order, empty ones dropped. */
export async function getProjectGroups(lang: Lang) {
	const projects = await getProjects(lang);
	return projectGroupKeys
		.map((key) => ({
			key,
			name: ui[lang].groups[key],
			items: projects.filter((p) => p.data.group === key),
		}))
		.filter((g) => g.items.length > 0);
}
