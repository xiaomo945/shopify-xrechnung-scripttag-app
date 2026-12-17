function firstTagText(xml, tagNames) {
  for (const name of tagNames) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rx = new RegExp(`<(?:[A-Za-z0-9_-]+:)?${escaped}\\b[^>]*>([^<]+)</(?:[A-Za-z0-9_-]+:)?${escaped}>`, 'i');
    const m = rx.exec(xml);
    if (m && m[1].trim()) return m[1].trim();
  }
  return null;
}

export function isValidIbanMod97(rawIban) {
  const s = String(rawIban || '').replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  const rearranged = s.slice(4) + s.slice(0, 4);
  let digits = '';
  for (let i = 0; i < rearranged.length; i += 1) {
    const code = rearranged.charCodeAt(i);
    digits += code >= 65 && code <= 90 ? String(code - 55) : rearranged[i];
  }
  let rem = 0;
  for (let i = 0; i < digits.length; i += 1) {
    rem = (rem * 10 + Number(digits[i])) % 97;
  }
  return rem === 1;
}

export function validateXrechnungXml({ invoiceXml = '' } = {}) {
  const xml = String(invoiceXml || '').trim();
  const findings = [];
  if (!xml || xml.length > 262144) {
    return {
      valid: false,
      standard: 'EN 16931 / XRechnung 3.0',
      findings: [{ code: 'XR_EMPTY_OR_OVERSIZED_XML', severity: 'CRITICAL', detail: 'Provide non-empty invoiceXml under 256 KB.' }],
    };
  }
  const isUbl = /<(?:[A-Za-z0-9_-]+:)?Invoice\b/i.test(xml);
  const isCii = /<(?:[A-Za-z0-9_-]+:)?CrossIndustryInvoice\b/i.test(xml);
  if (!isUbl && !isCii) {
    findings.push({ code: 'XR_UNRECOGNIZED_ROOT_SCHEMA', severity: 'CRITICAL', detail: 'Root must be UBL 2.1 Invoice or CII CrossIndustryInvoice.' });
  }
  const customizationId = firstTagText(xml, ['CustomizationID']);
  const invoiceId = firstTagText(xml, ['ID']);
  const issueDate = firstTagText(xml, ['IssueDate', 'IssueDateTime']);
  const currency = firstTagText(xml, ['DocumentCurrencyCode', 'InvoiceCurrencyCode']);
  const buyerRef = firstTagText(xml, ['BuyerReference']);
  const taxExclRaw = firstTagText(xml, ['TaxExclusiveAmount', 'TaxBasisTotalAmount']);
  const taxAmtRaw = firstTagText(xml, ['TaxAmount', 'TaxTotalAmount']);
  const taxInclRaw = firstTagText(xml, ['TaxInclusiveAmount', 'GrandTotalAmount']);

  if (!customizationId || (!customizationId.toLowerCase().includes('en16931') && !customizationId.toLowerCase().includes('xrechnung'))) {
    findings.push({ code: 'XR_BT24_MISSING_EN16931_PROFILE', severity: 'CRITICAL', detail: 'Missing EN 16931 / XRechnung BT-24 CustomizationID.' });
  }
  if (!invoiceId) findings.push({ code: 'XR_BT1_MISSING_INVOICE_ID', severity: 'CRITICAL', detail: 'Missing BT-1 invoice identifier.' });
  if (!issueDate || !/^\d{4}-\d{2}-\d{2}/.test(issueDate)) findings.push({ code: 'XR_BT2_INVALID_ISSUE_DATE', severity: 'HIGH', detail: 'Invalid BT-2 IssueDate.' });
  if (!currency || !/^[A-Z]{3}$/.test(currency)) findings.push({ code: 'XR_BT5_INVALID_CURRENCY', severity: 'HIGH', detail: 'Invalid BT-5 currency code.' });
  if (!buyerRef) findings.push({ code: 'XR_BT10_MISSING_BUYER_REFERENCE', severity: 'CRITICAL', detail: 'Missing BT-10 BuyerReference / Leitweg-ID.' });

  const ibanMatch = /<(?:[A-Za-z0-9_-]+:)?(?:PayeeFinancialAccount|PayeePartyCreditorFinancialAccount)[\s\S]*?<(?:[A-Za-z0-9_-]+:)?(?:ID|IBANID)[^>]*>([^<]+)<\/(?:[A-Za-z0-9_-]+:)?(?:ID|IBANID)>/i.exec(xml);
  const iban = ibanMatch ? ibanMatch[1].trim() : null;
  if (iban && !isValidIbanMod97(iban)) {
    findings.push({ code: 'XR_BT84_INVALID_IBAN_MOD97', severity: 'CRITICAL', detail: `IBAN "${iban}" failed ISO 13616 Mod-97 checksum.` });
  }
  const net = Number(taxExclRaw);
  const vat = Number(taxAmtRaw || 0);
  const gross = Number(taxInclRaw);
  if (Number.isFinite(net) && Number.isFinite(gross)) {
    if (Math.abs((net + vat) - gross) > 0.011) {
      findings.push({ code: 'XR_BR_CO_15_TAX_SUM_MISMATCH', severity: 'CRITICAL', detail: `TaxExclusiveAmount (${net}) + TaxAmount (${vat}) != TaxInclusiveAmount (${gross}).` });
    }
  } else {
    findings.push({ code: 'XR_MISSING_MONETARY_TOTALS', severity: 'HIGH', detail: 'Missing monetary totals.' });
  }

  return { valid: findings.length === 0, standard: 'EN 16931 / German XRechnung 3.0', findings };
}
