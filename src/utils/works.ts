import { getEmDashCollection, getTaxonomyTerms } from "emdash";

export const PAGE_SIZE = 48;

export type Visual = "photographs" | "paintings";

/** Each kind of work has its own list of types, kept in the admin. */
export const TYPES = {
	photographs: "photo_type",
	paintings: "painting_type",
} as const satisfies Record<Visual, string>;

/** The types that have work in them. */
export async function getTypes(collection: Visual) {
	const terms = await getTaxonomyTerms(TYPES[collection]);
	return terms.filter((term) => term.count);
}

/** A page of work, newest first: all of it, or one type. */
export async function getWorks(collection: Visual, cursor?: string, type?: string) {
	const { entries, error, nextCursor } = await getEmDashCollection(collection, {
		where: type ? { [TYPES[collection]]: type } : undefined,
		orderBy: { published_at: "desc" },
		limit: PAGE_SIZE,
		cursor,
	});
	const works = entries.map((entry) => ({
		title: entry.data.title,
		href: `/${collection}/${entry.id}`,
		image: entry.data.featured_image,
		caption: entry.data.caption,
		meta: joinMeta(
			"place" in entry.data ? entry.data.place : undefined,
			"medium" in entry.data ? entry.data.medium : undefined,
			entry.data.year,
		),
	}));
	return { works, error, nextCursor };
}

/** Shown on the home page: the entries switched on for it, or else the newest. */
async function chosen<C extends Visual | "writings">(collection: C, limit: number) {
	const featured = await getEmDashCollection(collection, {
		// Booleans are stored as 0/1 and `where` values are strings
		where: { featured: "1" },
		orderBy: { published_at: "desc" },
		limit,
	});
	if (featured.error || featured.entries.length > 0) return featured;
	return getEmDashCollection(collection, {
		orderBy: { published_at: "desc" },
		limit,
	});
}

export async function getSelectedWork() {
	const [photographs, paintings] = await Promise.all([
		chosen("photographs", 6),
		chosen("paintings", 6),
	]);
	const error = photographs.error ?? paintings.error;
	if (error) throw error;
	const newest = (date: Date | null) => date?.getTime() ?? 0;
	return [
		...photographs.entries.map((e) => ({
			title: e.data.title,
			href: `/photographs/${e.id}`,
			image: e.data.featured_image,
			caption: e.data.caption,
			meta: joinMeta(e.data.place, e.data.year),
			publishedAt: e.data.publishedAt,
		})),
		...paintings.entries.map((e) => ({
			title: e.data.title,
			href: `/paintings/${e.id}`,
			image: e.data.featured_image,
			caption: e.data.caption,
			meta: joinMeta(e.data.medium, e.data.year),
			publishedAt: e.data.publishedAt,
		})),
	].sort((a, b) => newest(b.publishedAt) - newest(a.publishedAt));
}

export async function getSelectedWriting() {
	const { entries, error } = await chosen("writings", 5);
	if (error) throw error;
	return entries;
}

export function joinMeta(...parts: (string | null | undefined)[]): string {
	return parts.filter((part) => part?.trim()).join(", ");
}
