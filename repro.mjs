// Build MultiRoot.vue for the server and for the client with
// `vize({ vapor: true })`, render it on the server, then hydrate it
// with Vue's Vapor runtime.
import { build } from "vite";
import vize from "@vizejs/vite-plugin";
import { Window } from "happy-dom";

const plugins = [vize({ configMode: false, scanPatterns: [], vapor: true })];
const common = { logLevel: "error", configFile: false, plugins };

await build({
  ...common,
  build: { ssr: "./MultiRoot.vue", outDir: "dist/server", minify: false },
});
await build({
  ...common,
  build: {
    outDir: "dist/client",
    minify: false,
    lib: { entry: "./client.js", formats: ["es"], fileName: "client" },
  },
  resolve: { alias: { vue: "vue/dist/vue.runtime-with-vapor.esm-browser.js" } },
});

const { createSSRApp } = await import("vue");
const { renderToString } = await import("vue/server-renderer");
const ServerComponent = (await import("./dist/server/MultiRoot.js")).default;
const html = await renderToString(createSSRApp(ServerComponent));
console.log("server HTML:", html);

const window = new Window();
for (const key of ["window", "document", "Node", "Element", "Text", "Comment", "SVGElement", "MathMLElement"]) {
  globalThis[key] = key === "window" ? window : window[key];
}
const warnings = [];
const originalWarn = console.warn;
console.warn = (...args) => warnings.push(args.map(String).join(" "));

const { createVaporSSRApp, default: ClientComponent } = await import("./dist/client/client.js");
document.body.innerHTML = `<div id="app">${html}</div>`;
createVaporSSRApp(ClientComponent).mount("#app");
console.warn = originalWarn;

const mismatch = warnings.filter((w) => /mismatch/i.test(w));
if (mismatch.length > 0) {
  console.log("FAIL: hydration mismatch");
  for (const w of mismatch) console.log("  " + w.split("\n")[0]);
  process.exitCode = 1;
} else {
  console.log("OK: hydrated without mismatch");
}
