# Shopify App Review Pre-Submission Checklist

- [x] Zero external credit card forms or Managed Pricing bypasses.
- [x] 3 mandatory GDPR compliance webhooks (`customers/data_request`, `customers/redact`, `shop/redact`) verified with raw-buffer `X-Shopify-Hmac-Sha256` (`401` invalid / `200` valid).
- [x] Minimal read-only OAuth scopes (`read_orders,read_script_tags,read_themes`); zero theme writes; zero storefront script tags injected.
- [x] Live stateless Privacy Policy route (`/privacy`) detailing zero PII storage & 48h uninstall cleanup.
- [ ] Partner Setup (Boss action): Register `$19` Shopify Partner account, create app handle `zero-bloat-xrechnung-scripttag-guard`, supply `SHOPIFY_CLIENT_ID` & `SHOPIFY_API_SECRET` to Deploy Officer `334dd4cf` to bind & deploy Worker, then submit with 2-minute screencast for 5–15 day Shopify App Review.
