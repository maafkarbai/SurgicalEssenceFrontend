# Footer company-profile visibility release — 16 December 2026

Live at https://surgicalessence.com. Production deployment `dpl_CUqkh3iR6CehG7civX6ESxUS4xYg` is READY, with the custom domain assigned. Hosted build succeeded in 26 seconds. Deployed source: `db7588f147deeb1f6e14e0deac52f5d4f699368f`, branch `codex/footer-profiles-20261216`.

## Cause and fix

The current Fanboy Social generic hiding list contains `##.footer-social`, matching the old footer wrapper exactly. This reproduces the missing group reported in the user's screenshot; it does not establish which specific filter list is enabled in their Firefox profile.

Replaced widget-style `.footer-social` / `.social-profile` markup with ordinary, server-rendered company-profile navigation. Each existing LinkedIn/Instagram destination now has a blue inline SVG icon and a visible text label. Contact URLs are unchanged. Links have accessible names, a keyboard focus indicator, safe new-tab attributes and at least 44px targets. The stylesheet URL is versioned to avoid a cached old stylesheet.

Only `views/partials/footer-social.ejs`, `views/layout.ejs` and `public/styles.css` change runtime behaviour. `tests/footer-profiles-browser.js` records the regression verification. No third-party scripts, remote icon dependencies, blocker detection, DOM reinsertion or overriding of visitors' filters was added. No business records, catalogue documents or viewer code changed. Catalogue-viewer accessibility work remains paused.

## Verification

- Exact release: 169 server tests, syntax checks and production startup checks passed; 54 EJS templates compiled and 18 pages checked, with isolated CSV workflow acceptance.
- Local and live browser regression checks each passed 24 cases: Home, Contact and About at 320, 375, 768 and 1440 pixels, with and without cosmetic filtering.
- Filtered runs apply all 9,755 browser-supported generic CSS selectors from the downloaded current Fanboy Social list. A control element using the original `.footer-social` class is hidden while both replacement icons and labels remain visible. The stylesheet response is augmented only inside the test browser; production responses are not modified by the test.
- Filter snapshot: SHA-256 `19f727f15ef7f55e23b77e6a0d2d2e1e0f493d9ee5cfb10ec06bd9645514b550`; source https://raw.githubusercontent.com/easylist/easylist/master/fanboy-addon/fanboy_social_general_hide.txt.
- Correct exact profile destinations, visible SVGs/text, keyboard focus, touch-target dimensions and no horizontal overflow verified in every case.
- Live Contact accessibility scans at 375 and 1440 pixels detected zero WCAG-tagged axe violations with the filtering rules applied. Links also render without page JavaScript. No page JavaScript errors or third-party resource requests were observed in the tested pages.
- Deployment-scoped runtime error/fatal log scan returned zero matching records during verification.
- Live filtered desktop/mobile footer screenshots were visually reviewed.

The regression test reproduces CSS-based cosmetic filtering with the real list; it does not install an ad-blocker extension or claim compatibility with every possible custom rule that intentionally hides external profile links.

## Evidence and recovery

`test-results/footer-profiles/local/report.json` and `live/report.json`, the exact filter snapshot, unit/production logs, runtime log summary and filtered screenshots are preserved in the release checkout and root workspace. Re-run `node tests/footer-profiles-browser.js` locally, or set `FOOTER_TEST_URL=https://surgicalessence.com` for live checks, with the filter snapshot in `test-results/footer-profiles/fanboy_social_general_hide.txt`.

Release checkout: `C:/Users/local user/.codex/worktrees/footer-profiles/SE App`, attached to this chat. Previous live deployment for recovery: `dpl_BALVUQFKaNBRZWhxh76adGqzCGTS`. No rollback was needed.
