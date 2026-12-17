/**
 * Deterministic German XRechnung 3.0 (EN 16931 UBL 2.1) XML Generator & Validator.
 * Reuses validation logic from eu-trade-preflight-api/src/validators.mjs.
 */

import { isValidIbanMod97, validateXrechnungXml } from './xrechnungValidator.mjs';

export const SHOPIFY_ORDERS_GRAPHQL_QUERY = `
query XRechnungOrders($first: Int!) {
  orders(first: $first, sortKey: CREATED_AT, reverse: true) {
    edges {
      node {
        id
        name
        createdAt
        currencyCode
        totalPriceSet { shopMoney { amount currencyCode } }
        subtotalPriceSet { shopMoney { amount currencyCode } }
        totalTaxSet { shopMoney { amount currencyCode } }
        note
        customAttributes { key value }
        billingAddress { company address1 city zip countryCodeV2 }
      }
    }
  }
}`;

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function extractLeitwegId(order) {
  const attrs = Array.isArray(order?.customAttributes) ? order.customAttributes : [];
  const hit = attrs.find((a) => /leitweg|buyer[_-]?ref/i.test(String(a?.key || '')));
  if (hit && String(hit.value || '').trim()) return String(hit.value).trim();
  const note = String(order?.note || '');
  const m = /leitweg[-_\s:]*([0-9A-Za-z-]{4,32})/i.exec(note);
  if (m) return m[1];
  return String(order?.buyerReference || '').trim();
}

export function generateXrechnungXmlFromOrder(order = {}, supplier = {}) {
  const invoiceId = String(order.name || order.invoiceId || 'INV-1001').replace(/^#/, '');
  const issueDate = String(order.createdAt || new Date().toISOString()).slice(0, 10);
  const currency = String(order.currencyCode || order.totalPriceSet?.shopMoney?.currencyCode || 'EUR').toUpperCase();
  const buyerReference = extractLeitwegId(order) || 'DE-B2B-DEFAULT';

  const netAmount = Number(order.subtotalPriceSet?.shopMoney?.amount ?? order.netAmount ?? 0);
  const taxAmount = Number(order.totalTaxSet?.shopMoney?.amount ?? order.taxAmount ?? 0);
  const grossAmount = Number(order.totalPriceSet?.shopMoney?.amount ?? order.grossAmount ?? (netAmount + taxAmount));

  const sellerName = String(supplier.name || 'Seller Storefront GmbH');
  const sellerVat = String(supplier.vatId || 'DE000000000');
  const sellerEmail = String(supplier.email || 'billing@example.com');
  const sellerStreet = String(supplier.street || 'Musterstrasse 1');
  const sellerCity = String(supplier.city || 'Berlin');
  const sellerZip = String(supplier.zip || '10115');
  const sellerCountry = String(supplier.countryCode || 'DE');
  const sellerIban = String(supplier.iban || 'DE89370400440532013000').replace(/\s+/g, '').toUpperCase();

  if (!isValidIbanMod97(sellerIban)) {
    throw new Error(`Invalid supplier IBAN "${sellerIban}" (failed ISO 13616 Mod-97 checksum).`);
  }

  const buyerAddr = order.billingAddress || {};
  const buyerName = String(buyerAddr.company || buyerAddr.name || 'B2B Customer GmbH');
  const buyerStreet = String(buyerAddr.address1 || 'Kundenweg 2');
  const buyerCity = String(buyerAddr.city || 'Munich');
  const buyerZip = String(buyerAddr.zip || '80331');
  const buyerCountry = String(buyerAddr.countryCodeV2 || 'DE');
  const taxPct = netAmount > 0 ? Math.round((taxAmount / netAmount) * 10000) / 100 : 19;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<ubl:Invoice xmlns:ubl="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
  xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>
  <cbc:ProfileID>urn:fdc:peppol.eu:2017:poacc:billing:01:1.0</cbc:ProfileID>
  <cbc:ID>${escapeXml(invoiceId)}</cbc:ID>
  <cbc:IssueDate>${escapeXml(issueDate)}</cbc:IssueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>${escapeXml(currency)}</cbc:DocumentCurrencyCode>
  <cbc:BuyerReference>${escapeXml(buyerReference)}</cbc:BuyerReference>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cbc:EndpointID schemeID="EM">${escapeXml(sellerEmail)}</cbc:EndpointID>
      <cac:PartyName><cbc:Name>${escapeXml(sellerName)}</cbc:Name></cac:PartyName>
      <cac:PostalAddress>
        <cbc:StreetName>${escapeXml(sellerStreet)}</cbc:StreetName>
        <cbc:CityName>${escapeXml(sellerCity)}</cbc:CityName>
        <cbc:PostalZone>${escapeXml(sellerZip)}</cbc:PostalZone>
        <cac:Country><cbc:IdentificationCode>${escapeXml(sellerCountry)}</cbc:IdentificationCode></cac:Country>
      </cac:PostalAddress>
      <cac:PartyTaxScheme>
        <cbc:CompanyID>${escapeXml(sellerVat)}</cbc:CompanyID>
        <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
      </cac:PartyTaxScheme>
      <cac:PartyLegalEntity><cbc:RegistrationName>${escapeXml(sellerName)}</cbc:RegistrationName></cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cac:PartyName><cbc:Name>${escapeXml(buyerName)}</cbc:Name></cac:PartyName>
      <cac:PostalAddress>
        <cbc:StreetName>${escapeXml(buyerStreet)}</cbc:StreetName>
        <cbc:CityName>${escapeXml(buyerCity)}</cbc:CityName>
        <cbc:PostalZone>${escapeXml(buyerZip)}</cbc:PostalZone>
        <cac:Country><cbc:IdentificationCode>${escapeXml(buyerCountry)}</cbc:IdentificationCode></cac:Country>
      </cac:PostalAddress>
      <cac:PartyLegalEntity><cbc:RegistrationName>${escapeXml(buyerName)}</cbc:RegistrationName></cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:PaymentMeans>
    <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>
    <cac:PayeeFinancialAccount>
      <cbc:ID>${escapeXml(sellerIban)}</cbc:ID>
    </cac:PayeeFinancialAccount>
  </cac:PaymentMeans>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="${escapeXml(currency)}">${taxAmount.toFixed(2)}</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="${escapeXml(currency)}">${netAmount.toFixed(2)}</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="${escapeXml(currency)}">${taxAmount.toFixed(2)}</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>${taxPct.toFixed(2)}</cbc:Percent>
        <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="${escapeXml(currency)}">${netAmount.toFixed(2)}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="${escapeXml(currency)}">${netAmount.toFixed(2)}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="${escapeXml(currency)}">${grossAmount.toFixed(2)}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="${escapeXml(currency)}">${grossAmount.toFixed(2)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
</ubl:Invoice>`;

  const validation = validateXrechnungXml({ invoiceXml: xml });
  return {
    invoiceId,
    validation,
    xml,
  };
}
