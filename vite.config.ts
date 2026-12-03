import { sveltekitOG } from "@ethercorps/sveltekit-og/plugin";
import adapter from "@sveltejs/adapter-netlify";
import { sveltekit } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			preprocess: vitePreprocess(),
			adapter: adapter(),
		}),
		// Inline the wasm as base64: Netlify's function bundler has no loader for `.wasm` imports.
		sveltekitOG({ esmImport: false }),
	],
	server: {
		host: "127.0.0.1",
		port: 5173,
	},
	build: {
		sourcemap: true,
	},
});
