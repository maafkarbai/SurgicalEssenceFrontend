# Buyer requirements CSV

Buyers can open **Upload requirements CSV** from `/request-quote`, download the template, upload, review every row and explicitly confirm it. Confirmation opens the existing quotation form; only sending that form creates an enquiry. Existing quote-list items remain separate. Both flows work without JavaScript. Choosing another CSV replaces the uploaded rows; removing the CSV returns to the ordinary form.

## File format

UTF-8 CSV, optional UTF-8 BOM, at most **65,536 bytes and 100 non-empty rows**. Excel users must export CSV UTF-8; native XLSX and PDF files are unsupported. Do not include patient information.

| Header | Rule |
| --- | --- |
| `reference` | At most 100 characters; leading zeros preserved. |
| `product_name` | At most 200 characters. Every row needs a reference or name. |
| `quantity` | Required header; blank means unspecified, otherwise a whole number from 1 to 1,000,000. |
| `notes` | Optional, at most 500 characters; quoted multiline text supported. |

The quantity column and at least one identifier column are required. Header case and surrounding spaces are normalized; unknown/duplicate headers, inconsistent columns, invalid UTF-8, binary/control data, duplicate non-empty references and invalid quantities reject the entire file with a safe error. Reference comparisons for duplicates ignore case/surrounding spaces, while accepted text stays unchanged. Reference/name fields cannot contain control characters. Notes permit normal tabs and line breaks. Canonical structured rows also have a 65,536-byte limit, so some otherwise valid files with substantial JSON overhead must be shortened.

References and spreadsheet formulas remain literal buyer text. Unknown references are accepted as requirements, never matched automatically or presented as verified catalogue specifications. The team must discuss availability, product matching and final details with the buyer.

## Storage and access

The raw file is parsed in bounded memory and is never retained. Preview and confirmation create no database records. The final submission revalidates every row and explicit confirmation, then uses the existing durable RFQ acceptance, reference, duplicate/conflict protection and notification payload. Validation errors retain valid confirmed rows. Preview routes are no-store/noindex and absent from the sitemap.

Only accepted canonical rows are stored in the existing RFQ payload. Authorized sales detail, formula-safe CSV export and the submitting account's accepted history include them; another account cannot see them. Anonymous enquiries are not retroactively attached to an account. Notifications preserve the structured rows, but this change does not activate mail or resolve the existing cloud database/provider blockers.

Ordinary RFQ request bodies remain limited to 32 KiB. Only bulk confirmation/submission permit 256 KiB JSON or 512 KiB form transport to accommodate encoding plus the existing bounded enquiry fields. Uploads are limited to ten per 15 minutes per IP, with CSRF/origin checks; final enquiry limits remain in force. No upload becomes an administrator catalogue import or publication.

## Verification

Run `npm test`, `npm run check`, `npm run test:browser`, `node tests/buyer-csv-browser.js` and `npm run check:production`. The last command compiles EJS syntax and exercises production-mode HTTP using temporary synthetic data; Express/EJS has no separate production compilation/build step. See [actual results](business-improvements/TEST_RESULTS.md) and [implementation status](business-improvements/IMPLEMENTATION_STATUS.md).
