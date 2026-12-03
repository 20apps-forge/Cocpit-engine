# 00_BASELINE_FREEZE — Baseline Freeze Rules

## What a baseline is

A baseline is a point-in-time snapshot of the project: folder structure, key
file contents, and architectural decisions. It exists so that any later change
can be compared against a known-good state.

## When to create one

- After the initial scaffold is complete.
- Before a large refactor or milestone.
- Whenever the architecture changes significantly.

## How to freeze

1. Create a new dated file in this folder: `YYYY-MM-DD_BASELINE.md`.
2. Record: date, git commit hash, full directory tree, and key decisions.
3. Mark the file `frozen` in `MANIFEST.md`.
4. Never modify a frozen baseline — create a new one instead.

## Current state

- `2026-12-03`: Initial monorepo scaffold committed (`ad459d7`).
