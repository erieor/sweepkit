# Product — Sweepkit

## What it is
Sweepkit is a lean open-source template for building single-switch web applications — apps that are fully usable with one key, one button, or an external assistive-technology switch, controlled entirely via row-column auto-scan.

From this shared template, the repo ships two distinct applications:

| App | Purpose |
|-----|---------|
| **Talkgrid** (`apps/talkgrid/`) | Customizable in-browser communication board; selected cells are spoken aloud via the Web Speech API; boards save locally; no accounts required. |
| **Drillcards** (`apps/drillcards/`) | One-switch flashcard tutor with show / got it / again controls, its own scoring, and its own content format. Not a reskin of Talkgrid. |

## Who it is for
People who cannot use a full keyboard — AAC users, individuals with motor impairments, and anyone who relies on a single input device. Carers and teachers who set up boards and card decks for them. Developers who want to build additional one-switch web apps using the shared template.

## Core value proposition
One unified scan engine + visible-focus system that any app in the repo can drop in. Everything works with Space, Enter, or an external switch. Nothing requires hover-only activation.

## Non-goals (hard scope limits)
- No backend, no server, no database — everything runs in the browser and persists via `localStorage`.
- No accounts, no authentication, no paid APIs.
- No chatbot or AI-generated speech (Web Speech API only).
- No camera or gesture control.
- No Go/No-Go reaction trainer.
- No Halloween theme as the product itself.
- No full AT hardware stack.
- Do not use or copy 答辩前夜 / defense-eve.
- No second unrelated product introduced into this repo.

## Deployment target
Static hosting (GitHub Pages). Vite + TypeScript. No build-time secrets.
