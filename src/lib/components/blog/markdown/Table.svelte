<script lang="ts">
	import type { Snippet } from "svelte";

	let { children }: { children: Snippet } = $props();
</script>

<!-- Overflowing tables must be scrollable from the keyboard. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="cf-table-container" tabindex="0" role="region" aria-label="Scrollable table">
	<table class="cf-table">{@render children()}</table>
</div>
