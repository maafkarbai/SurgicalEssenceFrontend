# Legal content and readiness — 2 December 2026

## Implemented locally

The legal hub (`/legal`) links the privacy notice, website terms, quotation/supply information, product/regulatory information and cookie/storage notice. Shared business contact details are escaped and reused. Documents have dated versions, titles, descriptions, canonical URLs, footer access and sitemap entries. RFQ, account and email-preference collection points link relevant information. No blanket marketing consent, new trackers, waiver checkbox, forced arbitration, liability exclusion or invented commercial policy was added.

These pages improve transparency. They do **not** establish that the business, catalogue, advertising, products, data processing or live deployment complies with every applicable law. Website guidance is not a negotiated supply contract or an authorization to sell a device. A production-compatible legal/contact release was subsequently deployed on 2 December under explicit user authorization; see [release verification](production-release-2026-12-02.md). Live notices describe the existing enquiry service; the database was subsequently restored and secured (see cloud-database-repair-2026-12-02.md); full local feature deployment remains separate.

## Required owner and legal decisions

| Item | Current evidence / required action |
| --- | --- |
| Legal operator and seller identity | Owner confirmed Ahmed Bilal, sole proprietorship, registered in Sialkot, Pakistan on 2 December 2026. Shared profile and legal/privacy pages now identify him as proprietor operating under the Surgical Essence trading name. Registration authority/number, tax details, supporting documentation and complete address confirmation remain unsupplied. No independent registration verification or company/manufacturing status is claimed. |
| Retention | Records currently remain until removed. Owner must approve purpose-specific periods or criteria for enquiries, accounts, sales notes, preferences, logs, email and backups, including legal holds. Implement deletion/access workflows and test them before claiming automatic expiry. No records were deleted under this change. |
| Processors and locations | Confirm current production hosting/database/email providers, regions, access, processor contracts and backup/log retention. Publish accurate recipient/transfer information. Assess any required cross-border safeguards; none is claimed as already established. Do not publish credentials or private infrastructure endpoints. |
| Privacy law and lawful bases | Counsel must assess applicable Pakistan and destination-country privacy/direct-marketing rules, identify the controller and bases for actual purposes, and determine rights, response deadlines, complaint authority and any representative requirements. The notice currently describes features and uncertainty rather than asserting universal GDPR compliance. |
| Product and advertising permissions | Obtain product-specific licensing/registration and advertising review for Pakistan and targeted markets. Ask counsel/regulatory specialists about DRAP's 2025 advertising rules and the website/public PDFs; a B2B label does not itself establish an exemption. Document any required prior permission. Existing catalogue source-review status is not regulatory approval. |
| Product evidence | Verify the actual manufacturer/supplier role, images/rights, current specifications, intended purpose, sterility/reprocessing instructions, certificates, scope/entity/expiry and destination-market status. Review historical PDF claims; withhold or correct unsupported material through an authorized content decision. No mass unpublication or automatic approval occurred. |
| Commercial agreement | Approve legal supplier identity, acceptance mechanism, prices/taxes/currency, payment, lead times, Incoterms, import/export responsibilities, inspection, defects/warranties/returns, sample/OEM terms and lawful dispute provisions before accepting orders. No fabricated universal MOQ, warranty, return deadline or governing-court clause was published. |
| Data operations | Assign a monitored privacy/complaint contact and document identity verification, access/correction/deletion, account removal, notification copies, backup handling and required incident response. Newsletter withdrawal currently deactivates rather than erases a record. Do not activate campaigns without address/consent and applicable marketing-law checks. |
| Live verification | Check actual deployed cookies/provider behavior, HTTPS, records/access, mail configuration, links and notices. Local tests do not certify live infrastructure. Existing cloud database/provider blockers remain separate. |

The owner subsequently supplied the proprietor's name, business form and registration city; these are now published as owner-confirmed information. The outstanding registration/address details, retention period and other decisions above remain pending. Earlier implementation reports record the information available at the time and should be read with this update.

## Primary sources checked on 2 December 2026

- [DRAP Therapeutic Goods (Advertisement) Rules 2025](https://www.dra.gov.pk/wp-content/uploads/2025/01/Advertisement-rules.pdf): advertising permission framework and limited professional-audience provisions require specific review; the website is not assumed exempt.
- [DRAP medical-device guidance](https://www.dra.gov.pk/publications/guidelines/medical-devices/) and [Medical Devices Rules](https://tipp.gov.pk/site/display/52): product-specific regulatory and supply requirements.
- [FDA registration/listing reminders](https://www.fda.gov/medical-devices/medical-device-establishment-registration-device-registration-and-listing/medical-device-establishment-registration-important-reminders-about-registration-and-listing): registration/listing is not approval or clearance. No FDA claim about Surgical Essence is made.
- [ICO privacy notice topics](https://ico.org.uk/global/privacy-notice/general-information/): purposes, retention, recipients, transfers and decisions are useful disclosure topics; this does not establish that UK law applies here.
- [European Commission GDPR territorial scope](https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/application-gdpr_en): scope requires assessment of actual activities and targeting; worldwide accessibility alone is not treated as proof.
- [Pakistan Ministry of Commerce e-Commerce Policy](https://www.commerce.gov.pk/wp-content/uploads/2024/07/e-Commerce_Policy_of_Pakistan_Web.pdf): transparency context, not a substitute for applicable statutes or legal advice.

## Maintenance and verification

Update `views/{legal,privacy,terms,quotation-terms,product-information,cookies}.ejs` when verified facts or business practices change; update the version date in `views/partials/legal-date.ejs` after reviewing all affected pages. Keep contact facts centralized in `src/business-info.js`. Reassess notices and consent controls before adding optional tracking. Do not backdate a policy or describe acceptance of website terms as marketing consent.

Run `npm test`, `npm run check`, `npm run check:production`, `node tests/legal-pages-browser.js` and `npm run test:browser`. Production validation uses synthetic temporary data; Express/EJS has no separate compilation/build step. See [actual results](business-improvements/TEST_RESULTS.md).
