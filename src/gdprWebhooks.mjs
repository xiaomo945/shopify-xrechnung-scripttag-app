import crypto from 'node:crypto';

const ALLOWED_COMPLIANCE_TOPICS = new Set([
  'customers/data_request',
  'customers/redact',
  'shop/redact',
]);

export function verifyShopifyWebhookHmac(rawBodyBuffer, hmacHeader, shopifyApiSecret) {
  const provided = String(hmacHeader || '').trim();
  const secret = String(shopifyApiSecret || '').trim();
  if (!provided || !secret || !rawBodyBuffer) return false;

  const computedBase64 = crypto
    .createHmac('sha256', secret)
    .update(rawBodyBuffer)
    .digest('base64');

  const a = Buffer.from(computedBase64, 'utf8');
  const b = Buffer.from(provided, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function handleComplianceWebhook(request, env = {}) {
  const rawBytes = Buffer.from(await request.arrayBuffer());
  const hmac = request.headers.get('X-Shopify-Hmac-Sha256');
  const topic = (request.headers.get('X-Shopify-Topic') || '').toLowerCase();

  if (!verifyShopifyWebhookHmac(rawBytes, hmac, env?.SHOPIFY_API_SECRET)) {
    return new Response('Unauthorized', { status: 401 });
  }

  let parsedBody = {};
  try {
    parsedBody = rawBytes.length > 0 ? JSON.parse(rawBytes.toString('utf8')) : {};
  } catch {
    return new Response('Invalid JSON', { status: 400 });
  }

  const recognizedTopic = ALLOWED_COMPLIANCE_TOPICS.has(topic) ? topic : topic || 'unknown';
  // Stateless architecture: zero customer PII persisted in any database; acknowledge cleanly.
  console.log(
    JSON.stringify({
      event: 'shopify_compliance_webhook_ok',
      topic: recognizedTopic,
      shop_domain: parsedBody?.shop_domain || null,
    })
  );
  return new Response('OK', { status: 200 });
}
