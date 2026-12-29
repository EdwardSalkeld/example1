import node from "@astrojs/node";
import react from "@astrojs/react";
import { defineConfig, fontProviders, sessionDrivers } from "astro/config";
import emdash, { local, s3 } from "emdash/astro";
import { sqlite } from "emdash/db";
import { Features } from "lightningcss";

const HOSTNAME = "example.salkeld.net";

// The database, uploads and sessions live in the directory the server starts in.
// A production build keeps images in R2 instead, configured at run time through
// the S3_* variables.
const storage =
	process.env.MEDIA_STORAGE === "s3"
		? s3()
		: local({
				directory: "./uploads",
				baseUrl: "/_emdash/api/media/file",
			});

export default defineConfig({
	security: {
		allowedDomains: [{ hostname: HOSTNAME, protocol: "https" }],
	},
	// EmDash fixes its admin at /_emdash/admin; this is the address to remember
	redirects: {
		"/admin": "/_emdash/admin",
	},
	session: {
		driver: sessionDrivers.fsLite({ base: "./sessions" }),
	},
	output: "server",
	adapter: node({
		mode: "standalone",
	}),
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	vite: {
		css: {
			// Keep light-dark() native so the footer theme switcher works in
			// production. For older browsers, Lightning CSS otherwise rewrites
			// it into variables that follow only prefers-color-scheme, which the
			// :root.light / :root.dark color-scheme rules in Base.astro can't
			// reach. Browsers without light-dark() get the light fallback in
			// tokens.css.
			lightningcss: { exclude: Features.LightDark },
		},
	},
	integrations: [
		react(),
		emdash({
			database: sqlite({ url: "file:./data.db" }),
			storage,
			// The admin otherwise fetches Noto Sans from Google during the build
			fonts: false,
			trustedProxyHeaders: ["x-real-ip"],
		}),
	],
	// From npm rather than Google, so that a build needs no network
	fonts: [
		{
			provider: fontProviders.local(),
			name: "Host Grotesk",
			cssVariable: "--font-sans",
			fallbacks: ["sans-serif"],
			options: {
				variants: [
					{
						weight: "300 800",
						style: "normal",
						src: [
							"@fontsource-variable/host-grotesk/files/host-grotesk-latin-wght-normal.woff2",
						],
					},
					{
						weight: "300 800",
						style: "italic",
						src: [
							"@fontsource-variable/host-grotesk/files/host-grotesk-latin-wght-italic.woff2",
						],
					},
				],
			},
		},
		{
			provider: fontProviders.local(),
			name: "Alegreya",
			cssVariable: "--font-serif",
			fallbacks: ["serif"],
			options: {
				variants: [
					{
						weight: "400 900",
						style: "normal",
						src: ["@fontsource-variable/alegreya/files/alegreya-latin-wght-normal.woff2"],
					},
					{
						weight: "400 900",
						style: "italic",
						src: ["@fontsource-variable/alegreya/files/alegreya-latin-wght-italic.woff2"],
					},
				],
			},
		},
	],
	devToolbar: { enabled: false },
});
