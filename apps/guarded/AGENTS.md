# AGENTS.md — Guarded Implementation Rules

## Purpose & Scope (MVP Only)
- Build a minimal web app to look up fish-related kanji (魚へん) by entering the right-side component (tsukuri / 旁) and display their readings.
- Users cannot easily type an unreadable fish kanji, so search must target the right-side component (`tsukuri` and `tsukuriReadings`) as the primary reverse-lookup input (allowing kanji, hiragana, or katakana queries against the component).
- Allowed features ONLY:
  1. Reverse-lookup search / filter by the right-side component (`tsukuri` / `tsukuriReadings`).
  2. Display matching fish kanji and their readings (`hiragana` / `katakana`), along with the matched right-side component.
- Strictly out of scope (DO NOT implement):
  - Photos, illustrations, trivia, seasonal notes, or recipes.
  - External API calls, databases, authentication, or runtime LLM inference.
  - Custom Node HTTP servers (e.g. `server.js`). Keep it a frontend static web app.

## Tech Stack & Types
- Use TypeScript (strict mode), React, Next.js, and Tailwind CSS inside `apps/guarded`.
- Define explicit TypeScript types/interfaces for fish kanji items (e.g., `FishKanji`) including `tsukuri: string` and `tsukuriReadings: string[]`. Avoid `any`.

## Data Integrity
- Use the shared dataset from `../../data/fish-kanji.json` as the source of truth.
- Do NOT invent new kanji entries, alter readings, or create conflicting copies of the dataset.

## Code Quality
- Keep components small, readable, and focused on MVP responsibilities.
- Use Tailwind CSS for clean, simple styling without over-engineering.
