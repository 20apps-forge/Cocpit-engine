/** Cookie domain scoping mode for proxied Set-Cookie headers. */
export type CookieMode = "scoped" | "scoped-parent" | "passthrough";

/** Normalized cookie policy used by {@link rewriteSetCookie}. */
export interface CookiePolicy {
  mode: CookieMode;
  /** Only used when mode='scoped-parent'. If absent, computed from mainDomain. */
  parentDomain?: string;
}

function computeParentDomain(mainDomain: string): string | undefined {
  try {
    const hostname = new URL(mainDomain).hostname.toLowerCase();
    if (!hostname || hostname === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
      return undefined;
    }
    return hostname.startsWith(".") ? hostname : `.${hostname}`;
  } catch {
    return undefined;
  }
}

/**
 * Normalize a `ToolRoute.cookies` config into a {@link CookiePolicy} with defaults applied.
 * Default mode: `"scoped"`.
 *
 * @param cookies - Optional route cookie configuration.
 * @param mainDomain - Engine `mainDomain` URL used to derive `parentDomain` when omitted.
 * @returns Normalized cookie policy.
 */
export function resolveCookiePolicy(
  cookies: { mode?: CookieMode | undefined; parentDomain?: string | undefined } | undefined,
  mainDomain: string,
): CookiePolicy {
  const mode: CookieMode = cookies?.mode ?? "scoped";
  if (mode !== "scoped-parent") {
    return { mode };
  }
  const parentDomain = cookies?.parentDomain ?? computeParentDomain(mainDomain);
  return parentDomain !== undefined ? { mode, parentDomain } : { mode };
}

function splitSetCookieAttributes(value: string): string[] {
  const parts: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    if (ch === '"') {
      inQuotes = !inQuotes;
      current += ch;
      continue;
    }
    if (ch === ";" && !inQuotes) {
      parts.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  parts.push(current);
  return parts;
}

function domainMatchesParent(cookieDomain: string, parentDomain: string): boolean {
  const cleanCookie = cookieDomain.trim().replace(/^\./, "").toLowerCase();
  const cleanParent = parentDomain.trim().replace(/^\./, "").toLowerCase();
  if (!cleanCookie || !cleanParent) {
    return false;
  }
  return cleanCookie === cleanParent || cleanCookie.endsWith(`.${cleanParent}`);
}

/**
 * Rewrite a `Set-Cookie` header value according to the given {@link CookiePolicy}.
 * Preserves attribute order, `__Host-` spec requirements, `Partitioned`, `SameSite`,
 * `Expires`, `Max-Age`, `HttpOnly`, `Secure`, `Path`, and unknown attributes.
 * Never throws; returns the original string if malformed or refused.
 *
 * @param value - Raw `Set-Cookie` header value.
 * @param policy - Normalized cookie policy.
 * @returns Rewritten `Set-Cookie` header value.
 */
export function rewriteSetCookie(value: string, policy: CookiePolicy): string {
  if (!value || value.trim() === "" || !value.includes("=")) {
    return value;
  }
  if (policy.mode === "passthrough") {
    return value;
  }

  const parts = splitSetCookieAttributes(value);
  const first = parts[0]?.trim() ?? "";
  const eqIdx = first.indexOf("=");
  if (eqIdx <= 0) {
    return value;
  }

  const cookieName = first.slice(0, eqIdx).trim();
  const isHostPrefixed = cookieName.startsWith("__Host-");
  const effectiveMode: CookieMode = isHostPrefixed ? "scoped" : policy.mode;

  const domainIndices: number[] = [];
  let existingDomainValue: string | undefined;

  for (let i = 1; i < parts.length; i += 1) {
    const attr = parts[i]?.trim() ?? "";
    if (/^domain\s*=/i.test(attr)) {
      domainIndices.push(i);
      const idx = attr.indexOf("=");
      existingDomainValue = idx >= 0 ? attr.slice(idx + 1).trim() : "";
    }
  }

  if (domainIndices.length > 1) {
    return value;
  }

  if (effectiveMode === "scoped") {
    if (domainIndices.length === 0) {
      return value;
    }
    const filtered = parts.filter((_, idx) => idx !== domainIndices[0]);
    return filtered.map((p) => p.trim()).join("; ");
  }

  // effectiveMode === "scoped-parent"
  const parent = policy.parentDomain;
  if (!parent) {
    return value;
  }
  if (existingDomainValue !== undefined && !domainMatchesParent(existingDomainValue, parent)) {
    return value;
  }

  const normalizedParent = parent.startsWith(".") ? parent : `.${parent}`;
  if (domainIndices.length === 1 && domainIndices[0] !== undefined) {
    const nextParts = [...parts];
    nextParts[domainIndices[0]] = ` Domain=${normalizedParent}`;
    return nextParts.map((p) => p.trim()).join("; ");
  }

  const nextParts = [...parts.map((p) => p.trim()), `Domain=${normalizedParent}`];
  return nextParts.join("; ");
}
