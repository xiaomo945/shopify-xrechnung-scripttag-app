# Zero-Bloat XRechnung EN 16931 & March-2027 ScriptTag Guard (Shopify Embedded App)

> **Companion Tools & Offline Compliance Suite (`TryOurAITools` Track B):**
> - ⚡ **Stateless Edge API (`HTTP 200`)**: [`eu-trade-preflight-api` OpenAPI 3.1](https://eu-trade-preflight-api.f76560453.workers.dev/openapi.yaml) · [`/health`](https://eu-trade-preflight-api.f76560453.workers.dev/health) (`POST /v1/xrechnung/validate`, `/v1/eudr/geojson-check`, `/v1/dpp/gs1-link-lint`)
> - 🛡️ **Storefront & IDE A11y / ScriptTag Companion Tools**: [Shopify EAA WCAG Self-Check (`Free Browser Tool`)](https://tryouraitools.com/tools/shopify-eaa-wcag-self-check/) · [`edge-storefront-wcag-scripttag-auditor` (`SF1 $29`)](https://www.creem.io/product/prod_6gtRYAOMwmIxH80b8edzJd) · [`eaa-wcag-source-linter` (`EA1 $39`)](https://www.creem.io/product/prod_YVZgW9vWTkLqxrYAU6LDX)
> - 🧰 **All-Access Offline Vault Suite**: [Complete `/kit/`](https://tryouraitools.com/kit/) · [BP1 All-Access Bundle (`$149`)](https://www.creem.io/product/prod_4IW32tBICwiOF5P6j1QdEG)

Built to address two urgent Shopify merchant deadlines with **0% storefront JS injection** (zero Lighthouse drag):

1. **German B2B E-Invoicing (2027-01-01)**: Generates verified **EN 16931 / XRechnung 3.0 UBL 2.1 XML** from Admin GraphQL B2B orders (`BT-10` Leitweg-ID, ISO 13616 **IBAN Mod-97**, `BT-109 + BT-110 == BT-112` tax rounding check).
2. **March-2027 Shopify ScriptTag Deprecation**: Read-only scan of Admin `scriptTags` & `layout/theme.liquid` identifying legacy ScriptTags and uninstalled third-party app CDN leftovers (`Judge.me`, `Loox`, `Klaviyo`, `Privy`, `Yotpo`, `Omnisend`, `Hextom`, `PushOwl`).

## Local Test & Shopify App Review Compliance

```bash
npm test
```

- **Least-Privilege Read-Only Scopes**: `read_orders,read_script_tags,read_themes`.
- **Mandatory GDPR Webhooks**: `/webhooks/compliance` (`customers/data_request`, `customers/redact`, `shop/redact`) verified via constant-time `X-Shopify-Hmac-Sha256` on raw body bytes (`401` on bad/missing signature, `200` on valid signature).
- **Managed Pricing Only**: Free unlimited ScriptTag audit + `$19/mo` Monthly Pro plan via Shopify Billing API (zero external payment forms).

Disclaimer: XML formatting & audit utility only; confirm final tax submissions with your German tax advisor.
