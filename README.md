# Product design for agents — experimental

> **Experimental branch:** This opt-in version uses condensed rules and conditional workflows. It may yield substantially different results from main; quality and performance are not yet benchmarked. Use main for the stable version.

These instructions are for AI agents that design or redesign products.

They help coding agents make good designs, even without design taste. The skill includes [the rules](PRODUCT-DESIGN-RULES.md), visual references, patterns to avoid, component kits, and checks.

## Install once

Send this prompt to your coding agent (Codex, Claude Code, Cursor, or another skill-capable agent):

```text
Install the experimental branch at https://github.com/smmd999/product-design-rules/tree/experimental as a persistent product-design skill for yourself. Read its README, install the entire skill with all references and assets, and automatically use it whenever you design, redesign, audit, or implement product UI. Verify that the skill and bundled resources are available after installation.
```

Or clone this branch and install locally with the [skills CLI](https://github.com/vercel-labs/skills):

```bash
git clone --branch experimental --single-branch https://github.com/smmd999/product-design-rules.git
npx skills@latest add ./product-design-rules --skill product-design-rules -g
```

Select your agent when prompted. Omit `-g` to install only in the current project. If the agent doesn't support that installer, clone/download the repository into the agent's supported skill location as `product-design-rules/`. Keep the whole directory intact, including [SKILL.md](SKILL.md), the rules, references, avoid images, kits and checks. Confirm the agent can discover the skill; start a new session if its skill list is cached.

For instruction-only agents, retain the full repository in a durable location and add a design-only instruction to their persistent instructions file pointing to its `SKILL.md` and `PRODUCT-DESIGN-RULES.md`. The included `scripts/sync-codex.sh` is an optional Codex AGENTS.md fallback.

Installation requires the agent to have access to the repository and permission to configure its own skills; simply opening a link in a browser does not install anything.

## Usage

Just ask the agent to design a product, redesign a screen, improve a UI, build a component or review a flow. The skill's description is designed to activate automatically on relevant tasks.

The screenshots are design-study references, not assets to copy into a product. Component kits are third-party resources; use them under their upstream terms and check licenses before redistributing them.

## Examples

Each redesign started with one prompt: **“Redesign this product.”** No other design direction was given.

### Sumble

<table>
  <tr><th width="50%">Before</th><th width="50%">After</th></tr>
  <tr>
    <td><img src="examples/sumble/before.png" alt="Sumble before redesign" width="100%"></td>
    <td><img src="examples/sumble/after.png" alt="Sumble after redesign" width="100%"></td>
  </tr>
</table>

### Julius

<table>
  <tr><th width="50%">Before</th><th width="50%">After</th></tr>
  <tr>
    <td><img src="examples/julius/before.png" alt="Julius before redesign" width="100%"></td>
    <td><img src="examples/julius/after.png" alt="Julius after redesign" width="100%"></td>
  </tr>
</table>

### QuizGecko

<table>
  <tr><th width="50%">Before</th><th width="50%">After</th></tr>
  <tr>
    <td><img src="examples/quizgecko/before.png" alt="QuizGecko before redesign" width="100%"></td>
    <td><img src="examples/quizgecko/after.png" alt="QuizGecko after redesign" width="100%"></td>
  </tr>
</table>
