# Surgical Essence application design

## Direction

Preserve the current website appearance. This is a tooling migration, not a redesign; there is no Swiss design requirement. Keep the existing light-only blue-and-white identity, typography, spacing, responsive layouts, instrument photography and icons unless a later task explicitly changes them. The principal tasks remain finding instruments, comparing references and sending a quotation request.

## Tailwind and CSS sources

- `assets/styles/site.css` contains the current public component styles. Existing `.actions` and `.featured-grid` rules use Tailwind `@apply` with their original values.
- `assets/styles/admin-legacy.css` retains the existing admin styling.
- `assets/styles/tailwind.css` configures Tailwind v4 with `tw:` prefixed utilities, explicit EJS/JavaScript/Storybook source scanning and no Preflight reset.
- `assets/styles/public.css` and `admin.css` are the compiler entry points. Run `bun run build:css` to generate `public/styles.css` and `public/admin.css`. Do not hand-edit these generated outputs.
- Use `tw:flex tw:flex-wrap tw:gap-3` style utilities for new markup. The prefix avoids collisions with existing `container` and `hidden` classes. Existing unlayered component rules retain cascade precedence; use source CSS and `@apply` when migrating existing components instead of stacking conflicting utility classes on them.

## Tokens and typography

The shared source is `public/tokens.css`, loaded before `public/styles.css` in application templates and Storybook. Existing token names and pixel values remain compatible with the current application.

- Palette: blue `#0068b7`, hover blue `#005494`, ink `#171d24`, secondary text `#65717d`, paper `#f5f7f9`, white `#ffffff`, rules `#dce1e5`.
- Use the existing local variable Inter font, with Arial and sans-serif fallbacks. Use monospace only for references and technical identifiers.
- Optional typography tokens provide a 1.25 modular scale around a 16px base. Retain the existing 15px body and responsive heading sizes; these additional tokens do not require a new visual system.
- Use normal sentence case, clear action verbs and short labels. Body copy should normally stay within 65 characters per line, never exceed 80 without a reason.
- Heading line-height is 1.18, body line-height 1.65; weight and spacing should express hierarchy without decorative capitalization.

## Grid and spacing

Spacing is based on a 4px unit: 4, 8, 12, 16, 24, 32, 48, 64 and 96px. Prefer these tokens over isolated values for new components. The maximum content width is 1240px. Align headings, body text and controls to shared column edges; use asymmetric columns when content needs different amounts of space. Stack columns on narrow screens according to reading order. Breakpoints should follow actual overflow, including at 320px and with enlarged text.

## Components and interaction

Use 2px corner radii, thin rules and solid surfaces. Borders group related content; avoid decorative shadows and gradients. Keep product images proportional and references visible. Primary buttons use blue with white text; secondary actions use the existing outline style. Preserve existing shared classes and EJS partials instead of creating competing implementations.

Every control needs a useful accessible name, visible keyboard focus and sufficient contrast. New controls should provide at least a 44px interaction target where practical. Associate labels, help and errors with their controls. Do not convey state through colour alone. Keep content usable with reduced motion and without JavaScript where the application already supports it. Automated axe checks supplement keyboard and visual inspection.

## Workflow

1. Read the relevant template, stylesheet, documentation and approved reference. Identify the buyer task and real content.
2. When new design work is requested, use the installed frontend-design skill within the user's requested direction. Tooling changes preserve the existing visual baseline.
3. Implement the smallest coherent change using shared tokens. Add or update a Storybook example when it helps isolate a reusable pattern.
4. Inspect mobile and desktop screenshots and keyboard states. Test real application routes as well as isolated examples; Storybook examples do not execute EJS or backend workflows.
5. Run relevant checks from `docs/frontend-tooling.md`. Record failures and limitations; do not claim a performance score without a report or full accessibility compliance from automated tests.
