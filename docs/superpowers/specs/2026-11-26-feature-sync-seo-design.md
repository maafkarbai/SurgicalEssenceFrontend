# Feature synchronization and search indexing design — 26 November 2026

## Intent
Use SE App as the continuing application. Recover useful capabilities from the older Surgical Essence project and improve canonical discovery, sitemaps and indexing controls.

## Current evidence and constraint
SE App is Express/EJS with SQLite locally and PostgreSQL on Vercel. It already implements CMS administration, source review, bulk import/publishing, quotation lists, durable RFQs and cloud notification infrastructure. The older Desktop/Surgical Essence path existed in the preceding inspection but is now absent; searches of Desktop and Documents did not locate its context or source files. Feature comparisons from the earlier inspection are provisional until source is recovered.

## Approach
Recommended: port missing behavior into SE App using its existing services and data model, retaining the older project as reference. Replacing SE App with the older Next.js application would discard newer work. Running both public applications would split URL ownership, content and maintenance. These alternatives are not selected; the recommended approach awaits user review.

## Feature synchronization
Recover the source, compare actual behavior, and record each feature as already present, missing, intentionally superseded, or awaiting business information. Candidate differences observed earlier: dedicated distributor/contact/catalogue journeys, buyer accounts and quote history, admin lead/quote management and dashboard counts, press releases, newsletter/catalogue email requests, advanced catalogue filters and search, WhatsApp contact, and accessibility improvements. Implement supported equivalents in the existing architecture; do not transplant runtime-specific components or blindly share database schemas. Do not invent regulatory badges, manufacturing claims, taxonomy, testimonials, email recipients or marketing consent. User data migration requires inspecting actual schemas and preparing an explicit mapping without overwriting records.

## Search and indexing
Generate only canonical, public, successful URLs from the live published catalogue. Include useful populated category landing URLs. Add XML escaping, deduplication, bounded sitemap pagination/sharding as needed, and genuine last-modified values only where reliably supported. Preserve individual pagination canonicals; exclude internal search/filter combinations, drafts, previews, private and utility pages from sitemap output. Allow crawling of public noindex pages so crawlers can read the directive; preserve authenticated admin access and noindex response headers. Prevent preview deployments from being indexed. Keep metadata, navigation, redirects and structured data consistent with actual visible content. Do not fabricate product offers, ratings or prices.

## Validation
Use isolated temporary databases. Verify XML validity and escaping; complete published coverage; category membership; no private/draft/redirect/error URLs; accurate canonicals; noindex and robots consistency; pagination and sitemap limits; existing RFQ/CMS/import regression suite; browser checks for any changed buyer/admin journeys. Preserve real data and create local file baselines before edits because the workspace root is not a Git checkout.

## Delivery
Local implementation and updated feature/status/SEO documentation. Production deployment and Search Console submission are separate actions. Search engines ultimately decide whether and when URLs are indexed.

## Inputs still needed
Location or restored copy of the older project, and review of this synchronization direction. Exact migration tasks can only be finalized after source recovery.

## Sources
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading
- https://developers.google.com/search/docs/fundamentals/get-started
