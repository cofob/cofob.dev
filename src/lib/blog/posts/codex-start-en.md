---
title: "codex-start: Codex in its own container"
description: "Codex in an isolated Docker environment with separate git worktrees."
published: 2026-07-10T18:00:00+00:00
lang: en
translationKey: codex-start
tags: ["vibecoding", "project"]
draft: false
---

<script>
	import AsciinemaPlayer from "#lib/components/blog/AsciinemaPlayer.svelte";
	import ChatThread from "#lib/components/blog/ChatThread.svelte";
	import NoticeBlock from "#lib/components/blog/NoticeBlock.svelte";
	import Sticker from "#lib/components/blog/Sticker.svelte";
	import TerminalCodeBlock from "#lib/components/blog/TerminalCodeBlock.svelte";
	import WarningBlock from "#lib/components/blog/WarningBlock.svelte";
	import { RedFoxVicksy028, RedFoxVicksy042, RedFoxVicksy059 } from "@cofob2/design-system-stickers/svelte/red-fox-vicksy";

	const piStartMessages = [
		{
			text: "i got fucking tired of the default codex and hacked together a decent wrapper around pi that creates an environment without network inside docker with its own git worktree",
		},
		{
			text: "the presets are just a bunch of sh files and dockerfiles\neverything is configurable\nthe code is pure vibes in bash though\nhorrible)\nbut it works",
		},
		{
			link: "https://gist.github.com/cofob/4c9a7e2fdd71410fae65005633378a5c",
			text: "here is the code if you want it",
		},
		{
			text: "pi is fully reused between sessions, you can install any addons and they will work\nthe cache is shared too, for rust or uv for example",
		},
		{ text: "in theory it also forwards ssh-agent/gpg-agent, but something broke(" },
		{ text: "and since the agents live in separate worktrees, you can run as many as you like in parallel" },
	];

	const installation = [
		{
			command:
				"curl --proto '=https' --tlsv1.2 -fsSLo install.sh \\\n  https://github.com/cofob/codex-start/releases/latest/download/install.sh",
		},
		{
			command: "sh install.sh",
			output: "Verified OK\nInstalled codex-start 0.1.6 to /root/.local/bin/codex-start",
		},
	];
</script>

<WarningBlock>
	This is vibe code. I wrote it only for myself and my own tasks, and I do not guarantee that it will work for you at all.

    <Sticker
    	sticker={RedFoxVicksy059}
    	alt="Fox in a clown wig and a red nose"
    	sourceName="Red Fox Vicksy sticker pack"
    	sourceUrl="https://t.me/addstickers/RedFoxVicksy"
    	rotation={3}
    />

</WarningBlock>

Codex has few restrictions by default: it can read almost everything, write to the project folder, and run commands without network access. And of course it loves to read secrets by accident)

I used it to restore data from a restic backup, because the restic CLI is not very convenient. To make it easier, I keep shell wrappers that pass restic the secrets for encryption and for access to the backup repository. I asked Codex to find and restore a file and told it which wrapper to call to get to the data. Naturally, it went and read the wrapper. In effect, it sent all my secrets to the OpenAI servers.
I firmly believe that OpenAI is a corporation of good, much like Google, and that they will keep this data safe on their servers for the benefit of humanity. I still had to rotate the secrets.

I had been thinking about isolating these agents for a long time. First, to avoid situations like this one. And as a bonus, they can then run any commands without restrictions (there are still ways to do harm, but it becomes less likely).

I wanted a tool that manages worktrees by itself and lets the agents inside work with no human approvals at all, so I made <a href="https://github.com/cofob/codex-start" target="_blank" rel="noopener noreferrer">codex-start</a>.

![Diagram of two isolated Codex worktrees in Docker with SSH, .git, and ~/.config](visualization.webp)

It now runs the full Codex in reproducible Docker or Podman environments, creates separate git worktrees by itself, and lets you run as many agents in parallel as you like. There are ready-made environments for Rust, web, and uv, reuse of Codex homes and caches, session management, a network allowlist, and forwarding of secrets, SSH/GPG agents, MCP, and local services.

Installation:

<TerminalCodeBlock entries={installation} label="Installing codex-start" />

<AsciinemaPlayer
	src="codex-start-demo.cast"
	label="Demo of codex-start in a terminal"
/>

<NoticeBlock>
	To be fair, I did try to set up sandboxing with the tools Codex has, but I could not get the result I wanted. The rules were either too weak or so strict that they got in the way.

    <Sticker
    	sticker={RedFoxVicksy028}
    	alt="Fox awkwardly looking away"
    	sourceName="Red Fox Vicksy sticker pack"
    	sourceUrl="https://t.me/addstickers/RedFoxVicksy"
    	rotation={-3}
    />

</NoticeBlock>

GPT‑5.6 Sol Ultra wrote the code. I added an installer, fixed CI/CD and a few rough edges, and the result was version 0.1.6.

## Before that, there was pi-start

At first I made `pi-start`. This is what I wrote about it in a chat (translated from Russian):

<ChatThread
	author="cofob"
	avatar="avatar.webp"
	messages={piStartMessages}
	label="My messages about the first version of pi-start"
/>

It started as about a thousand lines of bash, but as I added the features I needed, it grew to 2,500 lines. That is already hard to maintain, but overall it worked.

<AsciinemaPlayer
	src="pi-start.cast"
	cols={200}
	rows={56}
	label="Demo of pi-start in a terminal"
/>

With the release of GPT‑5.6 from OpenAI, Codex got the GPT‑5.6 Sol Ultra mode. In essence, it turns on max thinking for 5.6 Sol and adds a prompt that makes it use subagents as much as possible. `pi` cannot do that, so I decided to test GPT‑5.6 Sol Ultra on a real task and to solve the Codex isolation problem at the same time. That is how I used Sol Ultra to write `codex-start`.

The model took a lot of responsibility on itself and came up with a very wide set of features. It also decided to build good (but useless) tooling around it, including Sigstore for builds, vulnerability scanning, SBOM/SPDX, and so on. Of course, it then took me a lot of time to get all of this running, but the foundation it came up with is not bad.

<Sticker
	sticker={RedFoxVicksy042}
	alt="Fox in sunglasses, pleased with itself"
	sourceName="Red Fox Vicksy sticker pack"
	sourceUrl="https://t.me/addstickers/RedFoxVicksy"
	rotation={3}
/>
