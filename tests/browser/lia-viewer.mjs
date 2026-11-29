import { createHash } from "node:crypto";
import { extname } from "node:path";
import { unzipSync } from "fflate";

const releases = {
  "2.5.0": "76f20ef12595fdad8d021c4aa5ec8c01c890252ae4fc7f05648cd58620dc6b7b",
  "2.7.0": "f32ed7f36cee1df03abe9d073e76e33ab2fb3e67fca10d49c02530c237b2fec3",
};
const archives = new Map();
const types = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".woff2": "font/woff2",
};

async function download(request, version) {
  const expected = releases[version];
  if (!expected) throw new Error("No pinned PWA release for LiaScript " + version);
  const response = await request.get(
    "https://github.com/LiaScript/LiaScript/releases/download/" + version + "/pwa-build.zip",
    { timeout: 60_000 }
  );
  if (!response.ok()) throw new Error("LiaScript " + version + " download failed: " + response.status());
  const archive = await response.body();
  const actual = createHash("sha256").update(archive).digest("hex");
  if (actual !== expected) throw new Error("Unexpected checksum for LiaScript " + version);
  return unzipSync(archive);
}

export async function pinnedViewer(request, version) {
  if (!archives.has(version)) archives.set(version, download(request, version));
  const files = await archives.get(version);
  const directory = "https://freeze-viewer.test/" + version + "/";
  const prefix = "LiaScript/dist/";
  if (!files[prefix + "index.html"]) throw new Error("LiaScript PWA archive has no index.html");

  return {
    url: directory + "index.html",
    async route(pageOrContext) {
      await pageOrContext.route(directory + "**", route => {
        const name = new URL(route.request().url()).pathname.slice(version.length + 2);
        const file = files[prefix + name];
        if (!file) return route.fulfill({ status: 404 });
        return route.fulfill({
          body: Buffer.from(file.buffer, file.byteOffset, file.byteLength),
          contentType: types[extname(name)] ?? "application/octet-stream",
        });
      });
    },
  };
}
