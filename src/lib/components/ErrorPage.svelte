<script lang="ts">
	import { resolve } from "$app/paths";
	import { BlueLine, Container, EmptyState, Link, Meta, Section } from "#lib/components/index.ts";
	import { lineRainbowStore } from "#lib/store.ts";
	let { status, message }: { status: number; message?: string } = $props();
</script>

<Meta title={status.toString()} description={`Error ${status}`} noindex />

{#snippet homeAction()}<Link href={resolve("/")}>Home →</Link>{/snippet}
{#snippet errorIcon()}<BlueLine animate rainbow={$lineRainbowStore}>{status}</BlueLine>{/snippet}

<Container size="narrow">
	<Section data-spacing="lg">
		<EmptyState
			title={`${status}.`}
			description={status === 404 ? "Page not found" : (message ?? "Unexpected error")}
			action={homeAction}
			icon={errorIcon}
		/>
	</Section>
</Container>
