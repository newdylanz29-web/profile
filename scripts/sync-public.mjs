import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const publicDir = join(root, "public");
const staticItems = [
    "index.html",
    "styles.css",
    "app.js",
    "profile-data.js",
    "avt.png",
    "background.gif",
    "background.webp",
    "background-poster.webp",
    "background.webm",
    "background.mp4",
    "badges",
    "music",
    "musicpt",
    "picture"
];

rmSync(publicDir, { recursive: true, force: true });
mkdirSync(publicDir, { recursive: true });

for (const item of staticItems) {
    const source = join(root, item);
    if (!existsSync(source)) continue;
    cpSync(source, join(publicDir, item), { recursive: true });
}

console.log("Synced static assets to public/");
