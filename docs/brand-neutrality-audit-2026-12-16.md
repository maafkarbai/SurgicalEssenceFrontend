# Geographical brand-neutrality audit — 16 December 2026

Deployment follow-up: these website changes are now live. See [production verification and remaining third-party finding](brand-neutrality-production-2026-12-16.md). The original local-audit record follows.

Implemented in the existing local Express/EJS application. No production deployment, remote CMS changes, business-record edits or catalogue publication was performed. This workspace root is not a Git checkout; historical `.repo-*` directories are separate preserved release/diagnostic checkouts, not the running application's source.

## Scope and evidence

Read the project entry point, production routing, approved design, brand/evidence rules, content-verification record and legal-readiness record. Audited `src/`, `views/`, `public/`, API entry point, SEO configuration, shared shell, seed catalogue and local stored CMS content. This application does not contain an active React/Next.js frontend or translation layer; older examples and preserved checkouts do not determine current runtime behaviour.

Searched case-insensitively for Sialkot, Pakistan/Pakistani, Punjab, South Asia, made in, manufactured in, based in and country-of-origin language. Also checked German, European, American, USA, UK, China, Japan, Swiss, Italian and British references, manufacturing-location wording, map links and flag assets in runtime sources and CMS records. No geographical manufacturing-origin claims were found in current product records. The broad manufacturing pattern also matches ordinary specification guidance; that is not an origin claim.

Read-only inspection of `data/requests.sqlite` covered:

| Content | Records | Geographical matches |
| --- | ---: | ---: |
| Products, including descriptions, specifications and SEO payloads | 257 | 0 |
| Categories and their descriptions | 5 | 0 |
| Product image URLs and alt text | 257 | 0 |
| Media records and payloads | 246 | 0 |
| Press releases | 0 | 0 |

No customer enquiries, accounts or private sales records were exported. Live production database content was not inspected; these results describe the supplied local database. No runtime string filtering, automatic rewriting of future CMS submissions or concealed SEO content was introduced.

## Implementation and modified files

| File | Change |
| --- | --- |
| `src/app.js` | Rewrote homepage and About descriptions for product/commercial intent. These same descriptions populate Open Graph previews. Existing titles were already neutral and retained. |
| `views/layout.ejs` | Replaced location-led utility text; removed repeated footer location/address; added discoverable Company Information/contact links. Retained real phone numbers, contact links, Organization contact microdata, social profiles and navigation. |
| `views/home.ejs` | Rewrote hero support copy around distribution and procurement enquiries. |
| `views/about.ejs` | Replaced location-led heading and location feature panel with sourcing copy and reference/specification/documentation guidance, using the existing panel design. Links to factual Company Information. |
| `views/contact.ejs` | Rewrote introductory copy, removed inline repeated address and included the company-details accordion. |
| `views/partials/company-information.ejs` | New native `details`/`summary` accordion titled Company Information, containing the existing sourced business contact address and owner-confirmed registration. Visible address spans carry Organization/PostalAddress microdata. |
| `views/rfq.ejs` | Replaced the sidebar location with a Company Information link. Destination-country inputs remain operationally necessary. |
| `views/privacy.ejs` | Removed the redundant “based in” introduction while retaining proprietor, registration, contact address and cross-border processing disclosure. |
| `public/styles.css` | Added scoped accordion styling using existing colour tokens and focus treatment. |
| `tests/business-info.test.js` | Updated central-contact checks for consolidated address placement; added marketing/metadata neutrality, disclosure discoverability and PostalAddress checks. |
| `tests/browser.js` | Added Contact to desktop/mobile and accessibility coverage; verified keyboard opening/closing and expanded-content overflow/accessibility; added About/Contact screenshots. |
| `scripts/check-production.js` | Included Contact, Catalog and Distributor in production-mode HTTP verification. |
| `docs/brand-neutrality-audit-2026-12-16.md` | This implementation and validation report. |
| `docs/brand-geography-inventory-2026-12-16.json` | File/line inventory of remaining literal references in workspace text, with preservation purposes. |

No routes, product slugs, canonical URL logic, redirects, sitemap generation, robots/indexing rules, form contracts or catalogue page targets changed. Native expansion uses the browser's semantic disclosure control and does not require JavaScript. The expand indicator follows the existing FAQ convention. This is ordinary user-accessible disclosure, not hidden SEO text.

## Before and after

| Surface | Before | After |
| --- | --- | --- |
| Utility strip | Surgical instrument sourcing · Sialkot, Pakistan | Surgical instrument sourcing for professional buyers |
| Homepage hero support | Explore our instrument range, discuss private-label requirements and request a quotation directly from our team in Sialkot. | Explore our instrument range, discuss private-label requirements and request a quotation for your distribution or procurement business. |
| About heading | Based in Sialkot. Focused on professional sourcing. | Surgical instruments. Focused on professional sourcing. |
| Homepage description | Surgical instrument sourcing for distributors, importers and private-label buyers. Explore catalogues and request a business quotation from Sialkot, Pakistan. | Surgical instrument sourcing for distributors, importers and procurement teams. Browse catalogue references and discuss wholesale and private-label requirements. |
| Contact introduction | Discuss instrument references, sourcing requirements and documentation with our team in Sialkot, Pakistan. | Discuss surgical instrument references, sourcing requirements and destination-market documentation with our team. |
| Footer brand location | Based in Sialkot, Pakistan. | Company Information link to the Contact disclosure. |

## Every remaining customer-facing geographical reference and purpose

| Source / location | Remaining information | Purpose |
| --- | --- | --- |
| `src/business-info.js:7` | Registration city Sialkot; country Pakistan | Canonical owner-confirmed sole-proprietor registration facts. |
| `src/business-info.js:21` | Industrial Estate, Sialkot, Punjab, Pakistan 51310 | Existing sourced business contact address. Complete address reconfirmation remains outstanding; it is not relabelled as a verified factory or certified registered address. |
| Contact → Company Information (`views/partials/company-information.ejs`) | Registration in Sialkot, Pakistan; contact address including Sialkot, Punjab, Pakistan | Consolidated visitor-accessible company information. PostalAddress markup exactly matches the displayed address; no additional office or manufacturing location is asserted. |
| `/legal` (`views/legal.ejs`) | Registration in Sialkot, Pakistan and business contact address | Existing legal identity/contact disclosure remains directly available. |
| `/privacy` (`views/privacy.ejs:3–4`) | Registration in Sialkot, Pakistan and current contact address | Existing operator identity and privacy-request contact disclosure. The earlier additional “based in” repetition was removed. |
| `/privacy` (`views/privacy.ejs:12`) | Service infrastructure/mail processing may be outside Pakistan | Existing processing-location transparency, retained without a new legal conclusion. |
| `/product-information` (`views/product-information.ejs:6`) | Pakistan requirements; Drug Regulatory Authority of Pakistan | Existing applicable local regulatory guidance, explicitly not a certification claim. |
| `/quality` (`views/quality.ejs:3`) | European requirements; European Commission guidance | Explains CE evidence and links to the regulator; does not claim European origin or certification. FDA references on Quality/Product Information are likewise regulatory guidance. |
| Shared contact surfaces | +92 phone numbers and WhatsApp URLs | Real confirmed contact details; country codes were not changed to imply an overseas office. |
| Shared social metadata | `og:locale="en_US"` | Existing English content locale, not a country-of-origin or US-office claim. |
| RFQ/distributor forms, OEM and terms guidance | Destination market, country, territory, import/export and international supply language | Necessary buyer requirements and market-specific quotation/documentation discussions, not promotion of a manufacturing location. |

There are no remaining literal targeted place names in active marketing templates, hero copy, titles, descriptions, category/product copy or image alt text. There were no active location-based testimonials, homepage statistics, flag decorations or landing-page maps to remove. Primary imagery remains instrument-led. Legacy hero/about/banner and certification raster assets were visually inspected; they are not referenced by active templates. Unverified certification graphics were not activated.

### Downloadable source documents retained

All six public PDFs were checked for extractable text and metadata. A visual inventory reviewed their covers, second pages and back/contact pages alongside the legacy marketing raster assets (`test-results/brand-neutrality-assets.jpg`). The four image-only catalogues do not provide searchable text, so a zero text-search result is not evidence of no geographical content. This was not a full OCR/visual inspection of every legacy product plate.

| Document | Known remaining geography | Purpose / treatment |
| --- | --- | --- |
| `public/documents/surgical-essence-full-surgical-instruments-2026.pdf`, page 607 | Sialkot, Pakistan | Existing final enquiry/contact page, rather than primary landing-page marketing. Retained factual company location and existing indexed PDF bytes. |
| `public/documents/surgical.pdf`, page 2 | “Punjab state”, “Sialkot Pakistan”, “Gods Own Country”; also historical European-market/manufacturing language | Original historical company introduction, not adopted as evidence of current capabilities. Preserved source document and product page citations; existing website labels identify supplied catalogues as reference material. |
| `public/documents/surgical.pdf`, page 307 | Contact address including Sialkot, Pakistan | Original source contact page. |
| `public/documents/beauty.pdf`, page 40 | Contact address including Sialkot, Pakistan | Original image-only source contact page. |
| `public/documents/dental.pdf`, page 193 | Contact address including Sialkot, Pakistan | Original image-only source contact page. |
| `public/documents/Ophthalmic.pdf`, page 52 | Contact address including Sialkot, Pakistan | Original image-only source contact page. |
| `public/documents/singleuse.pdf`, page 34 | Contact address including Sialkot, Pakistan | Original image-only source contact page. |

These source PDFs retain historical certification/contact claims already flagged in `docs/content-verification.md`. This implementation does not validate those claims. No original PDF, reference numbering, document URL, Google Drive preview or indexed download was rewritten. A complete review/revision of historical PDF artwork and its embedded claims remains a separate source-document task; the website's HTML marketing changes are implemented.

### Non-runtime workspace references

The linked JSON inventory records **198 matching lines across 87 files** at the implementation snapshot, with the exact path, line, matched terms and purpose. It includes tests, dated legal/provenance documents, `agent-guidelines/`, historical `output/`, `tmp/` baselines and preserved `.repo-*` release/diagnostic checkouts. They are retained as evidence and recovery records, not served as current marketing pages. Dependencies, Git internals, secrets, private operational data, test logs and binary PDFs are excluded; PDFs and dynamic template values are separately accounted for above. This audit and its inventory necessarily discuss the geography being audited.

## Claims and SEO implications

No new manufacturing, factory-ownership, export-performance, material-traceability, reusable/stainless-steel, certification, national-origin or overseas-office claims were introduced. OEM/private-label content remains an invitation to discuss requirements and confirm feasibility. The project evidence does not substantiate stronger manufacturing/export/traceability promises, so manufacturer/exporter/custom-manufacturing keywords were not inserted as factual capability claims. Existing literal product specifications were preserved.

Commercial intent remains focused on wholesale surgical instruments, instrument supply/sourcing, reference-specific products, distributor enquiries and OEM/private-label enquiries. No keywords were placed in invisible text. Structured data uses visible company information and retains truthful business contact facts; no misleading JSON-LD was added.

Expected SEO effects: reduced city/country prominence may reduce relevance for geography-specific searches; product/commercial relevance and snippet wording should improve alignment with the requested positioning, but ranking improvements are not guaranteed. Search engines may recrawl at different times and rewrite descriptions; social networks may retain cached previews. Company location remains accessible on Contact and legal/privacy pages. Canonicals, indexable routes, product content, source-PDF URLs, sitemap and robots behaviour are preserved. No redirects or Search Console submission are needed solely for this copy change. No search-engine ranking measurement or deployment was performed.

## Final verification

- `npm test`: **182 passed, 0 failed**.
- `npm run check`: passed. Additionally syntax-checked **92 JavaScript files** across server, source, browser, API, scripts and tests.
- Production verification: `npm run check:production` passed, compiling **54 EJS templates**, checking production startup and **18 public/admin pages**, and exercising real isolated CSV/XLSX enquiry workflows. This Express/EJS application has **no production build/compilation script**, so there is no `npm run build` to run.
- There is **no configured lint or type-check command** and no active TypeScript frontend. JavaScript syntax, production template compilation, regression tests and browser accessibility checks passed; a separate linter/type checker was not represented as having run.
- `npm run test:browser`: **50 responsive checks** at 320, 375, 768, 1024 and 1440 pixels; **20 standard axe accessibility scans** with no violations, plus expanded Contact accordion accessibility scans at 375/1440; keyboard expansion/collapse at all five widths; **40 internal links** resolved; existing quote-list, RFQ, mobile navigation and JavaScript-disabled submission journeys passed. No console errors or layout overflow reported.
- Desktop/mobile screenshots reviewed, including About and Contact; initial review findings were corrected and browser verification repeated. See `test-results/about-1440.png`, `test-results/about-375.png`, `test-results/contact-1440.png`, `test-results/contact-375.png` and homepage screenshots.
- Repeated source and stored-content searches after implementation; all remaining active geographical references and preservation purposes are listed above.

Validation logs: `test-results/brand-neutrality-unit.log`, `brand-neutrality-check.log`, `brand-neutrality-production.log`, `brand-neutrality-browser.log` and `browser-report.json`.
