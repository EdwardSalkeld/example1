import type { APIRoute } from "astro";
import { getEmDashCollection, getSiteSettings } from "emdash";

export const GET: APIRoute = async ({ site, url }) => {
	const siteUrl = site ?? url.origin;
	const settings = await getSiteSettings();
	const siteTitle = settings?.title || "Portfolio";
	const siteDescription = settings?.tagline || siteTitle;

	const feeds = await Promise.all(
		(
			[
				["photographs", "/photographs"],
				["paintings", "/paintings"],
				["writings", "/writing"],
			] as const
		).map(async ([collection, path]) => {
			const { entries, error } = await getEmDashCollection(collection, {
				orderBy: { published_at: "desc" },
				limit: 20,
			});
			if (error) throw error;
			return entries.map((entry) => ({
				title: entry.data.title,
				description: "summary" in entry.data ? entry.data.summary : undefined,
				url: new URL(`${path}/${entry.id}`, siteUrl).href,
				date: entry.data.publishedAt,
			}));
		}),
	);

	const items = feeds
		.flat()
		.filter((item) => item.date !== null)
		.sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0))
		.slice(0, 20)
		.map(
			(item) => `    <item>
      <title>${escapeXml(item.title || "Untitled")}</title>
      <link>${escapeXml(item.url)}</link>
      <guid isPermaLink="true">${escapeXml(item.url)}</guid>
      <pubDate>${item.date?.toUTCString()}</pubDate>
      <description>${escapeXml(item.description || "")}</description>
    </item>`,
		)
		.join("\n");

	const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteTitle)}</title>
    <description>${escapeXml(siteDescription)}</description>
    <link>${new URL("/", siteUrl).href}</link>
    <atom:link href="${new URL("/rss.xml", siteUrl).href}" rel="self" type="application/rss+xml"/>
    <language>en-gb</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

	return new Response(rss, {
		headers: {
			"Content-Type": "application/rss+xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};

const XML_ESCAPE_PATTERNS = [
	[/&/g, "&amp;"],
	[/</g, "&lt;"],
	[/>/g, "&gt;"],
	[/"/g, "&quot;"],
	[/'/g, "&apos;"],
] as const;

function escapeXml(str: string): string {
	let result = str;
	for (const [pattern, replacement] of XML_ESCAPE_PATTERNS) {
		result = result.replace(pattern, replacement);
	}
	return result;
}
