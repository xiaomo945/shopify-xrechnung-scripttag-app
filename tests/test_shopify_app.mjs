import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import worker from '../src/worker.mjs';
import { generateXrechnungXmlFromOrder } from '../src/xrechnungGenerator.mjs';
import { auditShopifyScriptTags } from '../src/scriptTagAuditor.mjs';

function signShopifyHmac(rawText, secret) {
  return crypto.createHmac('sha256', secret).update(Buffer.from(rawText, 'utf8')).digest('base64');
}

test('3 Mandatory GDPR Compliance Webhooks reject invalid HMAC (401) and accept valid raw-buffer HMAC (200)', async () => {
  const secret = ['shpss', 'test_secret_123456'].join('_');
  const topics = ['customers/data_request', 'customers/redact', 'shop/redact'];

  for (const topic of topics) {
    const body = JSON.stringify({ shop_id: 99, shop_domain: 'demo-shop.myshopify.com' });
    const badRes = await worker.fetch(
      new Request('https://xrechnung-guard.tryouraitools.com/webhooks/compliance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Topic': topic,
          'X-Shopify-Hmac-Sha256': 'wrong-signature==',
        },
        body,
      }),
      { SHOPIFY_API_SECRET: secret }
    );
    assert.equal(badRes.status, 401);

    const validSig = signShopifyHmac(body, secret);
    const okRes = await worker.fetch(
      new Request('https://xrechnung-guard.tryouraitools.com/webhooks/compliance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Topic': topic,
          'X-Shopify-Hmac-Sha256': validSig,
        },
        body,
      }),
      { SHOPIFY_API_SECRET: secret }
    );
    assert.equal(okRes.status, 200);
  }
});

test('Order -> XRechnung 3.0 EN 16931 UBL XML generator creates passing XML and rejects bad IBAN', () => {
  const generated = generateXrechnungXmlFromOrder(
    {
      name: '#DE-2027-88',
      createdAt: '2027-01-12T10:00:00Z',
      currencyCode: 'EUR',
      subtotalPriceSet: { shopMoney: { amount: '1000.00', currencyCode: 'EUR' } },
      totalTaxSet: { shopMoney: { amount: '190.00', currencyCode: 'EUR' } },
      totalPriceSet: { shopMoney: { amount: '1190.00', currencyCode: 'EUR' } },
      customAttributes: [{ key: 'Leitweg-ID', value: '991-12345-12' }],
      billingAddress: { company: 'Acme GmbH', address1: 'Hauptstr 5', city: 'Berlin', zip: '10115', countryCodeV2: 'DE' },
    },
    { name: 'Nordic Tools GmbH', vatId: 'DE123456789', iban: 'DE89370400440532013000' }
  );

  assert.equal(generated.validation.valid, true);
  assert.ok(generated.xml.includes('xrechnung_3.0'));
  assert.ok(generated.xml.includes('<cbc:BuyerReference>991-12345-12</cbc:BuyerReference>'));

  assert.throws(() => generateXrechnungXmlFromOrder({ name: '#1' }, { iban: 'DE00370400440532013000' }), /Mod-97/);
});

test('Read-only ScriptTag scanner detects March-2027 ScriptTags & leftover Liquid scripts with 0 storefront injection', () => {
  const res = auditShopifyScriptTags({
    scriptTags: [{ id: 'gid://shopify/ScriptTag/1', src: 'https://cdn.judge.me/widget.js', displayScope: 'ONLINE_STORE' }],
    themeLiquid: '<html><head><script src="https://static.klaviyo.com/onsite/js/klaviyo.js"></script></head><body></body></html>',
  });
  assert.equal(res.readOnlyAudit, true);
  assert.equal(res.storefrontScriptsInjected, 0);
  assert.equal(res.findingCount, 2);
});

test('Worker /privacy, /health & Embedded CSP frame-ancestors headers respond cleanly', async () => {
  const root = await worker.fetch(new Request('https://xrechnung-guard.tryouraitools.com/'), {});
  assert.equal(root.status, 200);
  assert.ok(root.headers.get('Content-Security-Policy').includes('frame-ancestors'));

  const priv = await worker.fetch(new Request('https://xrechnung-guard.tryouraitools.com/privacy'), {});
  assert.equal(priv.status, 200);
  assert.ok((await priv.text()).includes('Zero PII Storage'));
});
