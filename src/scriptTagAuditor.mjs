/**
 * Read-only Shopify March-2027 ScriptTag Deprecation & Uninstalled App Leftover Scanner.
 * Strictly read-only (zero writes to merchant theme files, zero storefront JS injection).
 */

export const SHOPIFY_SCRIPTTAGS_GRAPHQL_QUERY = `
query AuditScriptTags($first: Int!) {
  scriptTags(first: $first) {
    edges {
      node {
        id
        src
        displayScope
        createdAt
      }
    }
  }
}`;

const KNOWN_LEGACY_APP_CDNS = [
  { rx: /cdn\.judge\.me|judge\.me\/widget/i, app: 'Judge.me Reviews' },
  { rx: /loox\.io\/widget/i, app: 'Loox Photo Reviews' },
  { rx: /static\.klaviyo\.com/i, app: 'Klaviyo Onsite' },
  { rx: /widget\.privy\.com/i, app: 'Privy Popups' },
  { rx: /staticw2\.yotpo\.com/i, app: 'Yotpo Legacy' },
  { rx: /omnisnippet1\.com/i, app: 'Omnisend ScriptTag' },
  { rx: /cdn\.hextom\.com/i, app: 'Hextom Banner' },
  { rx: /pushowl/i, app: 'PushOwl Legacy' },
];

export function auditShopifyScriptTags({ scriptTags = [], themeLiquid = '' } = {}) {
  const findings = [];

  for (const tag of Array.isArray(scriptTags) ? scriptTags : []) {
    const src = String(tag?.src || '').trim();
    if (!src) continue;
    const hit = KNOWN_LEGACY_APP_CDNS.find((r) => r.rx.test(src));
    findings.push({
      source: 'Admin GraphQL scriptTags',
      severity: 'HIGH',
      code: 'SHOPIFY_MARCH_2027_DEPRECATED_SCRIPTTAG',
      appGuess: hit ? hit.app : 'Third-Party Shopify App ScriptTag',
      target: src,
      detail: `Active Admin ScriptTag (${tag.displayScope || 'ALL'}) will stop executing cleanly under Shopify March 1, 2027 ScriptTag deprecation.`,
      fix: 'Contact app vendor for Theme App Embed migration or delete obsolete ScriptTag via Shopify Admin.',
    });
  }

  const liquid = String(themeLiquid || '');
  const headMatch = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(liquid);
  const headEnd = headMatch ? headMatch.index + headMatch[0].length : 0;
  const scRx = /<script\b([^>]*)>/gi;
  let m;
  while ((m = scRx.exec(liquid)) !== null) {
    const attrs = m[1] || '';
    const srcM = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(attrs);
    if (!srcM) continue;
    const src = srcM[1].trim();
    const hit = KNOWN_LEGACY_APP_CDNS.find((r) => r.rx.test(src));
    const inHead = m.index < headEnd;
    const hasDeferOrAsync = /\b(?:async|defer)\b/i.test(attrs);
    if (hit || (inHead && !hasDeferOrAsync && /^https?:\/\//i.test(src))) {
      findings.push({
        source: 'layout/theme.liquid (Read-Only)',
        severity: inHead && !hasDeferOrAsync ? 'HIGH' : 'WARN',
        code: hit ? 'UNINSTALLED_APP_LIQUID_LEFTOVER' : 'RENDER_BLOCKING_THEME_HEAD_SCRIPT',
        appGuess: hit ? hit.app : 'External Liquid Script',
        target: src,
        detail: hit
          ? `Found hardcoded ${hit.app} script inside layout/theme.liquid; verify app is still active or remove orphan snippet.`
          : 'External <head> script lacks async/defer inside theme.liquid.',
        fix: 'Remove unused third-party snippet from layout/theme.liquid or add defer to protect Core Web Vitals.',
      });
    }
  }

  return {
    readOnlyAudit: true,
    storefrontScriptsInjected: 0,
    scriptTagCount: Array.isArray(scriptTags) ? scriptTags.length : 0,
    findingCount: findings.length,
    findings,
  };
}
