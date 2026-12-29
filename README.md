# Zero-Bloat XRechnung EN 16931 & March-2027 ScriptTag Guard (Shopify Embedded App)

> **Year-End Shopify EU VAT PDF Invoice Generator**: Generate compliant EU VAT reverse-charge PDF invoices 100% locally at [tryouraitools.com/tools/shopify-vat-pdf-invoice-generator](https://tryouraitools.com/tools/shopify-vat-pdf-invoice-generator/?utm_source=github&utm_medium=readme&utm_campaign=exp1) | Unlock Pro Export ($19): [Creem Direct Checkout](https://www.creem.io/product/prod_7FULRVc2MVsnJJje7cmV5r)

> **3-Second Quickstart & Offline Compliance Suite (`TryOurAITools` Track B):**
> - ⚡ **Run Local Self-Test & Edge API (`HTTP 200`)**: `git clone https://github.com/xiaomo945/shopify-xrechnung-scripttag-app && npm test` · [`eu-trade-preflight-api` OpenAPI 3.1](https://eu-trade-preflight-api.f76560453.workers.dev/openapi.yaml) · [`/health`](https://eu-trade-preflight-api.f76560453.workers.dev/health)
> - 🛡️ **60s Free Browser Check, Extensions & Demo**: [Peppol EN 16931 & XRechnung Validator (`PE1 $79`)](https://tryouraitools.com/tools/peppol-en16931-xml-validator/?utm_source=github&utm_medium=readme&utm_campaign=shopify_xrechnung_scripttag_app) ([`PE1` Creem Checkout](https://www.creem.io/product/prod_CaRw9GUClZHqBQhGRs56K) · [Fix Peppol EN 16931 BR-CO-16 Errors Guide](https://tryouraitools.com/guides/peppol-en16931/fix-peppol-en16931-xrechnung-br-co-16-xml-errors/?utm_source=github&utm_medium=readme&utm_campaign=shopify_xrechnung_scripttag_app)) · [Shopify EAA WCAG Self-Check (`Free Browser Tool`)](https://tryouraitools.com/tools/shopify-eaa-wcag-self-check/?utm_source=github&utm_medium=readme&utm_campaign=shopify_xrechnung_scripttag_app) · [`edge-storefront-wcag-scripttag-auditor` (`SF1 $29`)](https://www.creem.io/product/prod_6gtRYAOMwmIxH80b8edzJd) · [`eaa-wcag-source-linter` (`EA1 $39`)](https://www.creem.io/product/prod_YVZgW9vWTkLqxrYAU6LDX) · [📺 30s Demo Video (`MP4`)](https://github.com/xiaomo945/eaa-wcag-source-linter/releases/download/v1.0.0/B2B_Short_02_Shopify_EAA_WCAG_1080x1920_60fps.mp4)
> - 🧰 **Offline Vault Suite & Fixed-Scope 48h Service**: [Complete `/kit/`](https://tryouraitools.com/kit/?utm_source=github&utm_medium=readme&utm_campaign=shopify_xrechnung_scripttag_app) · [BP1 All-Access Bundle (`$149` Creem)](https://www.creem.io/product/prod_4IW32tBICwiOF5P6j1QdEG) · [OD1 Fixed-Scope 48h Shopify EAA/ScriptTag Audit (`$249` Creem)](https://www.creem.io/product/prod_OQNEmEEhztnCEnPstrM0f)

Two separate workflows for Shopify merchants:

1. **German domestic B2B e-invoice preparation**: Generates verified **EN 16931 / XRechnung 3.0 UBL 2.1 XML** from Admin GraphQL B2B orders (`BT-10` Leitweg-ID, ISO 13616 **IBAN Mod-97**, `BT-109 + BT-110 == BT-112` tax rounding check).
2. **March-2027 Shopify ScriptTag Deprecation**: Read-only scan of Admin `scriptTags` & `layout/theme.liquid` identifying legacy ScriptTags and uninstalled third-party app CDN leftovers (`Judge.me`, `Loox`, `Klaviyo`, `Privy`, `Yotpo`, `Omnisend`, `Hextom`, `PushOwl`).

## Check which dates and requirements apply

- Germany's domestic B2B e-invoice rules have separate receiving and issuing timelines. The federal finance ministry describes issuance transition rules through the end of 2026 and through the end of 2027 for qualifying issuers with preceding-year turnover no greater than €800,000. Other exceptions can apply. Consult the [official BMF e-invoicing FAQ](https://www.bundesfinanzministerium.de/Content/DE/FAQ/e-rechnung.html) for your situation.
- For Shopify storefront ScriptTags, use [Shopify's official migration guidance](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/storefront). The ScriptTag check supports migration planning; the XRechnung check supports invoice formatting. Each is a technical check.

## Local Test & Shopify App Review Compliance

```bash
npm test
```

- **Least-Privilege Read-Only Scopes**: `read_orders,read_script_tags,read_themes`.
- **Mandatory GDPR Webhooks**: `/webhooks/compliance` (`customers/data_request`, `customers/redact`, `shop/redact`) verified via constant-time `X-Shopify-Hmac-Sha256` on raw body bytes (`401` on bad/missing signature, `200` on valid signature).
- **Managed Pricing Only**: Free unlimited ScriptTag audit + `$19/mo` Monthly Pro plan via Shopify Billing API (zero external payment forms).

## Free Browser-Local Companion Tools (Zero Upload)

- **Shopify EU/UK VAT PDF Invoice Generator**: https://tryouraitools.com/tools/shopify-vat-pdf-invoice-generator/?utm_source=github&utm_medium=readme&utm_campaign=shopify_xrechnung_scripttag_app (client-side PDF generation with reverse-charge & VAT ID formatting)
- **Shopify CSV Export Fixer (Xero / QBO)**: https://tryouraitools.com/tools/shopify-csv-export-fixer/?utm_source=github&utm_medium=readme&utm_campaign=shopify_xrechnung_scripttag_app (fixes UTF-8 BOM, currency symbols & date import errors locally)
- **Public 2027 Zero-Upload Toolkit Gist**: https://gist.github.com/xiaomo945/5741533cfd8a7bc8ec312853a1c6e551
- **Free 1-Page 2027 EU GPSR Product Safety Technical File Checklist (Gist)**: https://gist.github.com/xiaomo945/dfb472af9ce8fc2a7a06df0dd900dbe9
- **Free 1-Page 2027 Shopify EU VAT, OSS & IOSS Quarterly Quick Check (Gist)**: https://gist.github.com/xiaomo945/906bdd77050bb0542aab722f2a24676b
- **All 10 Free 2027 Compliance & Seller Checklists (Master Index Gist)**: https://gist.github.com/xiaomo945/1f9313d6413dcced0ee33b0f5e3bfce5
- **Free 1-Page 2027 Shopify Multi-Channel CSV & Xero/QBO Quick Fixer (Gist)**: https://gist.github.com/xiaomo945/5c3c76d0747e0e012dad841c6d4da4f5
- **Free 1-Page 2027 Visa CE 3.0 & Shopify Chargeback Evidence Checklist (Gist)**: https://gist.github.com/xiaomo945/0da17a271d4b3758f9b4f99dec47031f

Disclaimer: XML formatting & audit utility only; confirm final tax submissions with your German tax advisor.

## Open Research Dataset (Study #10 - Germany § 14 UStG Jan 1, 2027 XRechnung Audit)
- **20 DACH B2B & Payment SaaS Audit**: 16/20 lack OpenPeppol records (including 4/4 German payment SaaS vendors) and 20/20 omit public XRechnung / ZUGFeRD documentation.
- **Open Sanitized Dataset & Charts (Public Gist)**: https://gist.github.com/xiaomo945/d9e704db78831a44c48ff64f8286ffb3
- **Canonical Report**: https://tryouraitools.com/research/de-ustg-einvoice-xrechnung-audit-2027/?utm_source=github&utm_medium=readme&utm_campaign=shopify-xrechnung-scripttag-app

### Free Q1 Quick-Check Gist
- **Germany Jan 1 E-Rechnung (XRechnung 3.0 & ZUGFeRD 2.3) Checklist (DP-20)**: https://gist.github.com/xiaomo945/892bc99d805d1db61ec16033fab33b16

## 2027 Shopify EU GPSR Art.19 Quick Reference
- Free Public Setup Guide: [Shopify EU GPSR Art.19 Native Liquid & Metafield Checklist Gist](https://gist.github.com/xiaomo945/4d36b93f939b57f61308f6e7322a9f2f) | [All 24 Q1 Compliance Checklists](https://gist.github.com/xiaomo945/1f9313d6413dcced0ee33b0f5e3bfce5)
- **Live Study #28 Canonical Report (2027 E-Commerce AI Shopping Robots, LLMs & JSON-LD Audit)**: [Read Full Canonical Report](https://tryouraitools.com/research/ecommerce-ai-shopping-robots-llms-jsonld-audit-2027/) · [Open Findings Gist](https://gist.github.com/xiaomo945/25c0010729e8c04528954d18328b3057)
- **Live Study #30 Canonical Report (2027 E-Commerce BNPL, Apple Pay, Klaviyo & ADA Overlay Stack Audit)**: [Read Full Canonical Report](https://tryouraitools.com/research/ecommerce-bnpl-accessibility-overlay-stack-audit-2027/) · [Open Findings Gist](https://gist.github.com/xiaomo945/0483459cf1eb5add30059355c8c5b207)

### Empirical Research: 2027 Retail & DTC DMARC/BIMI Email Spoofing Audit (#34)
- **Full Empirical Report**: [2027 Retail & DTC DMARC/BIMI Email Spoofing Audit](https://tryouraitools.com/research/retail-dtc-dmarc-bimi-email-spoofing-audit-2027/) (40.4% of Shopify/DTC stores lack enforced DMARC vs 4.3% for Mass Retail, creating a 9.3x brand-spoofing exposure gap)

### Empirical Research: 2027 Ecommerce Platform, Headless Next.js & CMP Audit (#36)
- **Full Empirical Report**: [2027 Ecommerce Platform (Shopify/SFCC/Magento) & CMP Audit](https://tryouraitools.com/research/ecommerce-platform-shopify-sfcc-magento-cmp-audit-2027/) (Shopify leads at 48.7% / 73 stores, Next.js headless accounts for 29.3% / 44 stores, OneTrust holds 75.4% CMP share at 46/61, and Cloudflare proxies 56.7%)
- **MIT Companion Dataset & Gist**: [GitHub Gist Raw Benchmark Summary](https://gist.github.com/xiaomo945/e46f5c7ef8bd000c3153b9037233e300)

### Empirical Research: 2027 Retail & DTC DNSSEC, CAA & IPv6 Security Audit (#40)
- **Full Empirical Report**: [2027 Retail & DTC DNSSEC, CAA & IPv6 Infrastructure Audit](https://tryouraitools.com/research/retail-dtc-dns-caa-dnssec-ipv6-audit-2027/) (96.0% of retail and DTC domains lack DNSSEC including 0/46 US Mass Retail, 93.2% of Shopify/DTC stores omit CAA records, and 14.7% still run authoritative DNS on GoDaddy)
- **MIT Companion Dataset & Gist**: [GitHub Gist Raw Benchmark Summary](https://gist.github.com/xiaomo945/f0ee6f9d9feadf8bd086e9954da2f241)

### Empirical Research: 2027 Retail & DTC HTTP Security Headers, HSTS Preload & Cookie Flag Audit (#42)
- **Full Empirical Report**: [2027 Retail & DTC HTTP Security Headers & Cookie Flag Audit](https://tryouraitools.com/research/retail-dtc-http-security-headers-hsts-cookie-audit-2027/) (0/50 Shopify/DTC stores pass strict HSTS Preload, 58.0% / 87 of 150 set homepage cookies missing the `Secure` flag, and 80.0% omit `HttpOnly`)
- **MIT Companion Dataset & Gist**: [GitHub Gist Raw Benchmark Summary](https://gist.github.com/xiaomo945/f47f66d79c50b0e9c394e60d2d71462c)

### Empirical Research: 2027 Retail & DTC /.well-known/ Apple Pay, Mobile Links & security.txt Audit (#44)
- **Full Empirical Report**: [2027 Retail & DTC /.well-known/ Apple Pay & Security Audit](https://tryouraitools.com/research/retail-dtc-well-known-apple-pay-mobile-security-audit-2027/) (Crawl of 150 retail/DTC brands: 81.6% / 40 of 49 Shopify/DTC stores configure Apple Pay verification vs only 2.0% / 1 of 49 with valid `security.txt` - a 40x deficit - while iOS Universal Links at 49.0% outpace Android App Links at 4.1% by 12x)
- **MIT Companion Dataset & Gist**: [GitHub Gist Raw Benchmark Summary](https://gist.github.com/xiaomo945/ec250e57536195ee7576bb0150909c9d)

### Empirical Research: 2027 Retail & DTC Outbound Email, Klaviyo DKIM & SPF 10-Lookup Audit (#48)
- **Full Empirical Report**: [2027 Retail & DTC Klaviyo DKIM & SPF Lookup Audit](https://tryouraitools.com/research/retail-dtc-outbound-email-klaviyo-spf-lookup-audit-2027/) (Recursive DoH SPF and DKIM audit of 150 retail and DTC domains: 6.7% / 10 of 150 up to 18 lookups trigger RFC 7208 SPF PermError, 26.0% / 39 of 150 sit at or above 8 lookups including 34.1% of US Retail, while 56.8% of Shopify/DTC stores deploy Klaviyo DKIM and 75.0% route via SendGrid)
- **MIT Companion Dataset & Gist**: [GitHub Gist Raw Benchmark Summary](https://gist.github.com/xiaomo945/599a41a5c2672ee900d190597bb3ed3f)
