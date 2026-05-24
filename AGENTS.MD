# Agent Guide

## Project Overview

This is a frontend-only DnD dice roller built with React, Vite, TypeScript, and Tailwind CSS. Do not add a backend. Roll history and saved dice presets persist in `localStorage`.

Use these reference files before changing layout or behavior:

- `DESIGN_SPEC.md` for layout, colors, typography, spacing, and component states.
- `BEHAVIOUR_SPEC.md` for dice behavior and accessibility requirements.
- `design_reference/Home.svg` for the default desktop layout.
- `design_reference/Home_Menu Down.svg` for the saved combinations drawer layout.

## Architecture

- Keep dice math and parsing out of UI components.
- `src/domain/dice.ts` owns supported dice, formula parsing, roll execution, calculation modes, advantage/disadvantage, and history trimming.
- `src/lib/storage.ts` owns `localStorage` helpers and storage keys.
- `src/components/*` should stay reusable and focused on presentation or a small interaction surface.
- `src/App.tsx` wires app state together, but avoid moving domain logic into it.

Persisted keys:

- `kibi:dice-roll-history`
- `kibi:dice-presets`

Supported dice:

- `d4`, `d6`, `d8`, `d10`, `d12`, `d20`, `d100`

Supported calculation modes:

- `sum`
- `drop-lowest`
- `drop-highest`

Advantage and disadvantage apply only to a single `d20` roll.

## Commands

Use Node 20 or newer.

On Windows PowerShell, prefer `npm.cmd` because script execution policy may block `npm.ps1`.

```powershell
npm.cmd install
npm.cmd run dev -- --host 127.0.0.1
npm.cmd run test
npm.cmd run build
```

## Development Rules

- Maintain the desktop-first 1920px reference layout while keeping smaller viewports responsive.
- Use Tailwind utility classes and the existing design tokens in `tailwind.config.js`.
- Keep UI placeholder-like and minimal so future art assets can replace button visuals cleanly.
- Preserve keyboard accessibility for dice controls and form submission.
- Add `aria-label`s to icon-like or ambiguous buttons.
- Keep custom formula validation inline and user-facing.
- Do not expand custom formula syntax beyond the behavior spec unless explicitly requested.
- Do not run `npm audit fix --force` without approval because it can introduce breaking dependency changes.

## Verification

Before handing off changes, run:

```powershell
npm.cmd run test
npm.cmd run build
```

For UI changes, also start the dev server and check the app in a browser:

```powershell
npm.cmd run dev -- --host 127.0.0.1
```

Manual checks to cover:

- Roll selected dice.
- Submit a valid custom formula with Enter.
- Show inline error for invalid formulas like `abc` and `2dd6`.
- Use advantage/disadvantage on a single `d20`.
- Save, load, update, and delete a dice preset.
- Confirm history keeps recent rolls and can be cleared.
- Check desktop and narrow viewport layouts for overlap.
