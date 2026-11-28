# AGENTS.md — Guarded Implementation Rules

## Purpose & Scope (MVP Only)
- Build a minimal web app to search fish-related kanji (魚へん) and display their readings.
- Allowed features ONLY:
  1. Search / filter by kanji, hiragana, or katakana.
  2. Display matching kanji and their readings.
- Strictly out of scope (DO NOT implement):
  - Photos, illustrations, trivia, seasonal notes, or recipes.
  - External API calls, databases, authentication, or runtime LLM inference.
  - Custom Node HTTP servers (e.g. `server.js`). Keep it a frontend static web app.

## Tech Stack & Types
- Use TypeScript (strict mode), React, Next.js, and Tailwind CSS inside `apps/guarded`.
- Define explicit TypeScript types/interfaces for fish kanji items (e.g., `FishKanji`) and validate/type data cleanly. Avoid `any`.

## Data Integrity
- Use the shared dataset from `../../data/fish-kanji.json` as the source of truth.
- Do NOT invent new kanji entries, alter readings, or create conflicting copies of the dataset.

## Code Quality
- Keep components small, readable, and focused on MVP responsibilities.
- Use Tailwind CSS for clean, simple styling without over-engineering.
