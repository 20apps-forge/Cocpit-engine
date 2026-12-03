# Public API Verification

Source-level export audit completed on `main`. Runtime `dist/` probe execution is pending `pnpm install && pnpm build`.

## `@cocpit/types`
- **Exports (`packages/types/src/index.ts`):** `ToolRoute`, `ToolCookiePolicy`, `SdkOptions`, `CocpitConfig`, `RuntimeKind`, `BaseEvent`, `PageviewEvent`, `ClickEvent`, `ErrorEvent`, `CustomEvent`, `CocpitEvent`, `ToolMeta`, `ToolContext`.
- **Probe status:** Pending `pnpm --filter @cocpit/types build`.

## `@cocpit/config`
- **Exports (`packages/config/src/index.ts`):** `defineConfig`, `loadConfig`, `loadConfigOrNull`, `CocpitConfigNotFoundError`, `CocpitConfigSchema`, `ToolRouteSchema`, `SdkOptionsSchema`, `CollectorHmacSchema`, `parseConfig`, `applyEnvOverrides`.
- **Probe status:** Pending `pnpm --filter @cocpit/config build`.

## `@cocpit/core`
- **Main entry (`packages/core/src/index.ts`):** `createEngine`, `applyRewriters`, `createCollector`, `resolveRoute`, `proxyRequest`, `rewriteHtml`, `rewriteCss`, `rewriteSourcemapComment`, `withRetries`, `DEFAULT_RETRY`, `decompressResponse`, `canDecode`, `normalizeEncoding`, `generateRequestId`, `resolveRequestId`, `stampResponse`, `noopCircuitBreaker`, `resolveCookiePolicy`, `rewriteSetCookie`, `preserveSecurityHeaders`, `rewriteCspForPrefix`, `rewriteCspHeaders`, `SECURITY_HEADERS`, `signHmac`, `verifyHmac`, `decodeSecret`, `constantTimeEqual`, `createConsoleLogger`, `noopLogger`, `joinUrl`, `stripPrefix`, `matchesPath`, `CocpitError`, `RouteNotFoundError`, `ProxyUpstreamError`, `ProxyTimeoutError`, `ProxyRetriesExhaustedError`, `RewriteError`.
- **Subpath exports:** `@cocpit/core/node` (`serveNode`), `@cocpit/core/cloudflare` (`createWorkerHandler`).
- **Probe status:** Pending `pnpm --filter @cocpit/core build`.

## `@cocpit/sdk`
- **Main entry (`packages/sdk/src/index.ts`):** `CocpitClient`, `init`, `track`, `identify`, `pageview`, `flush`, `destroy`, `version`.
- **Subpath exports:** `@cocpit/sdk/auto` (`window.Cocpit` + `window.__COCPIT__` auto-init).
- **Probe status:** Pending `pnpm --filter @cocpit/sdk build`.

## `@cocpit/react`
- **Main entry (`packages/react/src/index.ts`):** `CocpitProvider`, `useCocpit`, `useTrack`, `usePageview`, `useIdentify`, `useToolRoute`.
- **Probe status:** Pending `pnpm --filter @cocpit/react build`.

## `@cocpit/cli`
- **Binary (`packages/cli/src/index.ts`):** `cocpit` (`init`, `add-route`, `dev`, `prepare`).
- **Probe status:** Pending `pnpm --filter @cocpit/cli build`.
