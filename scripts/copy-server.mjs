// Copies the built server and only the packages it loads: node_modules as a
// whole is several times larger, most of it the admin's build-time source.
import { cp, mkdir } from "node:fs/promises";
import path from "node:path";
import { nodeFileTrace } from "@vercel/nft";

const target = process.argv[2];
if (!target) throw new Error("usage: copy-server.mjs <directory>");

const { fileList } = await nodeFileTrace(["dist/server/entry.mjs"], {
	base: process.cwd(),
});
for (const file of fileList) {
	if (file.startsWith("dist/")) continue;
	const to = path.join(target, file);
	await mkdir(path.dirname(to), { recursive: true });
	await cp(file, to, { recursive: true, verbatimSymlinks: true });
}
await cp("dist", path.join(target, "dist"), { recursive: true });
