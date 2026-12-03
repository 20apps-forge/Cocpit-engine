# Final Green Run — v0.1.0 (PENDING)

**Status:** PENDING (commands deferred per user instruction during GitHub-only code implementation).

Execute the following 20 commands from repo root in an online environment and record verbatim outputs here before removing `DONE-WITH-GAPS`:

1. `pnpm install --no-frozen-lockfile`
2. `pnpm build`
3. `pnpm test`
4. `pnpm lint`
5. `pnpm typecheck`
6. `pnpm --filter @cocpit/sdk size`
7. `pnpm --filter @cocpit/core test`
8. `pnpm --filter @cocpit/core test -- parity`
9. `pnpm --filter @cocpit/react test`
10. `pnpm --filter @cocpit/cli test`
11. `pnpm --filter @cocpit/config test`
12. `pnpm --filter @cocpit/types build`
13. `pnpm --filter @cocpit-examples/nextjs-app test`
14. `pnpm --filter @cocpit-examples/docker-vps test`
15. `pnpm --filter @cocpit-examples/coolify test`
16. `pnpm --filter @cocpit-docs/docs build`
17. `pnpm --filter @cocpit-docs/docs test`
18. `pnpm --filter @cocpit-playground/playground test`
19. `pnpm --filter @cocpit-dashboard/dashboard test`
20. `pnpm bench:update-baseline && pnpm bench:report && pnpm bench`
