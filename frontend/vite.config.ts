import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode (Svelte 5). Can be removed in Svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// SvelteKit would otherwise auto-register the service worker in dev too —
			// a dev SW on localhost:5173 outlives the dev server and hijacks every
			// other app later served on the same port (it's scoped to the origin).
			// Registered manually, prod-only, in +layout.svelte.
			serviceWorker: {
				register: false
			},
			// Pure SPA: no server-side logic (no +*.server.ts / +server.ts). The Rust
			// backend embeds this and serves the fallback for every unmatched path, so
			// client-side routing + a hard refresh both work. Output to dist/ to match
			// the family convention (the backend's STATIC_DIR / Dockerfile expect it).
			adapter: adapter({
				pages: 'dist',
				assets: 'dist',
				// Name the SPA fallback index.html (not 200.html): in pure-SPA mode
				// adapter-static emits ONLY the fallback, and the Rust backend serves
				// index.html for "/" and every unmatched path (rust-axum embed model).
				fallback: 'index.html',
				precompress: false,
				strict: true
			})
		})
	],
	server: {
		// Dev: proxy the backend so the SPA is same-origin in dev as in prod.
		// The backend listens on 3008 (REPRESENT_BIND default).
		proxy: {
			'/api': 'http://localhost:3008',
			'/status': 'http://localhost:3008'
		}
	}
});
