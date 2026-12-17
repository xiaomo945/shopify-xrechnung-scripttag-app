import { handleComplianceWebhook } from './gdprWebhooks.mjs';
import { auditShopifyScriptTags } from './scriptTagAuditor.mjs';
import { generateXrechnungXmlFromOrder } from './xrechnungGenerator.mjs';

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

async function readBoundedJson(request, maxBytes = 262144) {
  const len = Number(request.headers.get('Content-Length') || 0);
  if (len > maxBytes) throw new Error(`Body exceeds ${maxBytes} bytes.`);
  const raw = await request.text();
  if (raw.length > maxBytes) throw new Error(`Body exceeds ${maxBytes} bytes.`);
  return raw.trim() ? JSON.parse(raw) : {};
}

const ADMIN_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Zero-Bloat XRechnung &amp; ScriptTag Guard</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, sans-serif; background: #f6f8fb; color: #0f172a; padding: 24px; }
    .wrap { max-width: 920px; margin: 0 auto; }
    .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 20px; margin-bottom: 16px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: #ecfdf5; color: #047857; font-size: 12px; font-weight: 700; }
    h1 { margin: 8px 0 4px; font-size: 1.3rem; }
    p.note { color: #475569; font-size: 0.9rem; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <span class="badge">0% STOREFRONT JS INJECTION &middot; ADMIN ONLY</span>
      <h1>Zero-Bloat XRechnung EN 16931 &amp; March-2027 ScriptTag Guard</h1>
      <p class="note">Read-only Admin Embedded App (scopes: <code>read_orders,read_script_tags,read_themes</code>). Managed Pricing: Free ScriptTag Scan / $19/mo Pro EN 16931 XRechnung Export.</p>
      <p class="note">Notice: Formatting &amp; audit utility only — confirm final tax filings with your German tax advisor. <a href="/privacy">Stateless Privacy Policy</a></p>
    </div>
  </div>
</body>
</html>`;

const PRIVACY_HTML = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8" /><title>Privacy Policy - Zero-Bloat XRechnung &amp; ScriptTag Guard</title></head>
<body style="font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.6;">
  <h1>Privacy Policy — Zero-Bloat XRechnung &amp; ScriptTag Guard</h1>
  <p><strong>Stateless Architecture (Zero PII Storage):</strong> This Shopify Embedded App processes B2B order fields and read-only theme/ScriptTag metadata strictly in transient runtime memory to render EN 16931 UBL XML invoices and ScriptTag cleanup audits. Zero customer PII, payment card details, or order databases are retained.</p>
  <p><strong>48-Hour Uninstall Cleanup &amp; GDPR Webhooks:</strong> Mandatory compliance webhooks (<code>customers/data_request</code>, <code>customers/redact</code>, <code>shop/redact</code>) are handled at <code>/webhooks/compliance</code> with strict raw-body <code>X-Shopify-Hmac-Sha256</code> verification.</p>
</body>
</html>`;

export function createShopifyWorkerHandler() {
  return {
    async fetch(request, env = {}, _ctx = undefined) {
      const url = new URL(request.url);
      console.log(JSON.stringify({ event: 'shopify_app_request', method: request.method, path: url.pathname }));

      if (request.method === 'GET' && url.pathname === '/health') {
        return jsonResponse({
          ok: true,
          app: 'zero-bloat-xrechnung-scripttag-guard',
          storefrontScriptsInjected: 0,
          scopes: 'read_orders,read_script_tags,read_themes',
        });
      }

      if (request.method === 'GET' && url.pathname === '/') {
        return new Response(ADMIN_HTML, {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Content-Security-Policy': "frame-ancestors https://*.myshopify.com https://admin.shopify.com;",
          },
        });
      }

      if (request.method === 'GET' && url.pathname === '/privacy') {
        return new Response(PRIVACY_HTML, {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      }

      if (request.method === 'POST' && url.pathname === '/webhooks/compliance') {
        return handleComplianceWebhook(request, env);
      }

      if (request.method === 'POST' && url.pathname === '/api/xrechnung/generate') {
        try {
          const body = await readBoundedJson(request);
          return jsonResponse(generateXrechnungXmlFromOrder(body.order, body.supplier));
        } catch (err) {
          return jsonResponse({ error: err instanceof Error ? err.message : 'Bad Request' }, 400);
        }
      }

      if (request.method === 'POST' && url.pathname === '/api/scripttags/audit') {
        try {
          const body = await readBoundedJson(request);
          return jsonResponse(auditShopifyScriptTags(body));
        } catch (err) {
          return jsonResponse({ error: err instanceof Error ? err.message : 'Bad Request' }, 400);
        }
      }

      return jsonResponse({ error: 'Not Found' }, 404);
    },
  };
}

export default createShopifyWorkerHandler();
