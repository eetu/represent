<script lang="ts">
	import '#lib/styles/halo.css';

	import { initOffline } from '#lib/api.ts';
	import OfflineBadge from '#lib/components/OfflineBadge.svelte';
	import { dev } from '$app/env';

	// Deliberately chrome-less: the viewer route goes full-screen in demo mode,
	// so each page owns its own header instead of a shared shell.
	let { children } = $props();

	// Offline layer: restore the queued-edit count and flush it whenever
	// connectivity returns.
	$effect(() => initOffline());

	// Prod-only SW registration (auto-registration is off in vite.config.ts):
	// a dev-registered SW persists on the localhost origin and breaks other
	// apps that later run on the same port.
	$effect(() => {
		if (!dev && 'serviceWorker' in navigator) {
			void navigator.serviceWorker.register('/service-worker.js', { type: 'module' });
		}
	});
</script>

<svelte:head>
	<title>represent</title>
</svelte:head>

{@render children()}

<OfflineBadge />
