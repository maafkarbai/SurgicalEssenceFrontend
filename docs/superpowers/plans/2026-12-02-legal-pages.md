# Legal pages implementation plan

User request approves adding the previously proposed legal/privacy content to the existing website. Execute locally in the existing Express/EJS architecture, preserving buyer flows, light theme, icons and all business records. No deployment requested.

Design: reuse current shared business profile, routes, metadata, shell and prose styles. Add `/legal` as the footer hub, `/terms`, `/quotation-terms`, `/product-information`, `/cookies`; expand `/privacy` and link notices at enquiry/account/update collection points. Include routes in the existing sitemap. Separate website information from individually agreed supply contracts, preserve mandatory rights, and avoid unverified registration, regulatory, manufacturing, retention, payment, warranty, jurisdiction or shipping promises. No legal-compliance certification.

Missing business facts requested asynchronously: exact legal owner/entity, form, full address, approved public registration details and retention period. Until supplied, publish only existing trading contacts and truthful current storage behavior; track the remaining legal sign-off requirements privately. Do not invent facts or change/delete retained personal information.

Research: official DRAP Medical Devices Rules and Therapeutic Goods (Advertisement) Rules 2025; FDA registration/listing explanation; ICO notice topics and EU territorial-scope guidance. Regulatory content states product-specific verification is needed, not that a disclaimer authorizes sale or advertising. Record sources and legal-review limitations in the operator checklist.

- [x] Write route/render/sitemap/footer/collection-link regressions; run red (0/3 passed).
- [x] Implement templates, metadata, routes, footer and collection notices; run green (3/3 passed).
- [x] Exercise new pages at mobile/desktop widths, light theme/dark device preference and axe; preserve existing submission journeys. Full server suite 152/152, syntax and production runtime/template check passed (49 templates, 15 pages, full CSV flow; no separate build step). Legal browser: 18 responsive, 12 axe, 9 links, no-JS navigation. Existing browser: 45 responsive, 18 axe, 39 links, JS/no-JS RFQs. Mobile footer readability regression failed before the fix and passed after it.
- [x] Update implementation tracker, legal readiness checklist and actual test report; five real business-table hashes unchanged. Missing legal facts remain pending; no full-compliance claim, push or deployment.
