---
name: product-design-rules
description: EXPERIMENTAL variant. Design, redesign, audit, and implement polished digital products. Use whenever creating or changing product UI, frontend screens, dashboards, SaaS or consumer applications, user flows, components, design systems, onboarding, agent interfaces, or Figma designs, and when reviewing existing interfaces for visual and UX quality. Skip for backend-only, infrastructure, or non-UI tasks.
---

# Product design rules — experimental

This opt-in experimental version may yield substantially different results from main. Use this skill whenever doing product design or UI implementation, not just when explicitly invoked.

## Daily update check

Before the first product-design task in each 24-hour period, check for updates to this skill if the user has opted into automatic updates during installation. Keep the selected branch (`experimental`) and official upstream `https://github.com/smmd999/product-design-rules.git`; never switch branches automatically.

- Store the last attempted check time locally outside the tracked repository, scoped to this installation. Skip checks within 24 hours; allow a manual update on request.
- For a dedicated Git checkout, verify its upstream and branch, ensure the working tree is clean, then fetch the selected branch and fast-forward only (no reset, force, or overwrite of local edits). For installer-managed copies, use the supported update mechanism for this specific skill and branch only; if unavailable, ask before migrating to a dedicated checkout.
- Refresh the complete skill and bundled resources together. Re-read the updated SKILL.md and applicable rules before designing; if the agent caches instructions, reload them or request a new session.
- If offline, blocked, locally modified, or an update fails, keep using the installed version and briefly report the issue. Never upload local data, credentials or configuration. Do not bypass permissions, execute newly downloaded scripts solely to update, or modify unrelated skills.
- Respect opt-out and version pins. No background scheduler is required: this check runs on first relevant use after the interval, not while the agent is idle.

1. Read [PRODUCT-DESIGN-RULES.md](PRODUCT-DESIGN-RULES.md) in full before making design decisions.
2. Read [reference notes](reference-library/product/NOTES.md); inspect 2–4 relevant images for small changes or 8–10 for full redesigns, plus relevant annotated avoid images at full resolution. Inspect the avatar references when needed.
3. Research the product and relevant interaction patterns. Learn from the references, but adapt the principles and create an original, coherent interface instead of reproducing a reference.
4. For implementation, inspect the existing project design system first. Consult the relevant code and documentation in `kits/` where compatible; use the project’s conventions and authorized tools.
5. Execute the applicable workflow and final checklist in the rules. Review the actual rendered result and correct defects. Run `checks/figma-check.js` for Figma work when the required tool is available; use implementation checks and visual review for code-first work.

All relative paths are within this skill directory. Install the complete directory, not just this file. If any resource or tool is unavailable, explain what could not be checked and continue with the applicable rules. Use only fictional or authorized data in design samples and never copy private account information from references.
