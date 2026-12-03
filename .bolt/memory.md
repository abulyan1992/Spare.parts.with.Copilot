# Project memory

## Product intent & audience

- PartVault is a spare-parts inventory management app for cataloging, stocking, locating, and pricing parts at scale (50,000+ parts).
- Primary users: inventory managers and admins (write access); general catalog browsing currently public/no-sign-in.
- Bilingual English + Arabic audience; YER pricing indicates Yemeni market alongside USD.

## Brand personality & voice

- Professional, friendly, clear, trustworthy. Labels and messages stay plain and task-focused; no marketing tone.
- Bilingual by default — every user-facing string lives in the translation system.

## Visual design & UX direction

- Aesthetic: airy white surfaces, soft grey panels, friendly cobalt blue accents, rounded cards, generous spacing, readable geometric typography.
- Themes: light + dark mode supported throughout.
- Layout: responsive across desktop/tablet/mobile; RTL-aware for Arabic (mirrors nav, forms, tables, cards, spacing, icons, alignment).
- Forms: sectioned field grouping, inline validation messages under fields, image preview with remove, RTL Arabic text fields even in English mode.
- Search UX: single search box matching multiple fields simultaneously with real-time debounced results; advanced filters in a collapsible panel; result cards show Arabic description right-aligned, all matching codes, quantity (highlighted when low), full location, and dual USD/YER prices.
- Components: Lucide React icons; reusable shared components/hooks/data-access/types; restrained transitions and micro-interactions; visible focus and hover states.
- Patterns to prefer: small focused modules composed into pages; lazy-load pages/heavier modules; separate page per business module.
- Patterns to avoid: duplicated markup, hard-coded display text, scattered Supabase queries in UI, stacked unrelated workflows on one screen.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript strict; `@/` alias for imports.
- Supabase is the single source of truth (catalog, stock, location, supplier, cart, checkout, order history). No hard-coded sample arrays once tables exist.
- Data access kept behind typed data-access modules; safe pagination + indexed filters for large catalog.
- No authentication yet; shared public access pattern for catalog. Save/upload actions currently assume admin or inventory manager role — gated but sign-in flow not built.
- Add Spare Part implemented as a full dedicated page (not modal); replaced prior quick-add modal to avoid duplicate flows. Edit reuses the same page. Details/delete modals preserved on the table.
- Spare Part fields: image, English part name, Arabic description, SAP material number, part number, manufacturer, quantity, minimum stock, warehouse, rack, shelf, bin location, machine code, equipment number, USD price, YER price, criticality level.
- Smart Search page exists in Workspace sidebar: real-time debounced multi-field search (part name, Arabic description, SAP number, part number, machine code, equipment number); advanced filters = criticality, warehouse, manufacturer, low-stock-only toggle; paginated 20/page result cards; image search intentionally excluded for now.
- Image upload: private protected Supabase storage; PNG/JPG/WebP; max 5MB enforced server-side; short-lived secure read links; paste-URL alternative.
- Validation: required fields + non-negative numbers; duplicate SAP/part-number checks with friendly messages.
- Code quality: match existing formatting/naming; reuse utilities/components before new ones; verify features and fix build/type errors before reporting complete.
- DB changes documented via migration summaries (tables, columns, indexes, policies, operational notes).

## Open questions & assumptions

- Auth/RBAC flow intentionally deferred until explicitly requested; once requested, build sign-in + roles + permissions together with DB-policy enforcement.
- Protected write actions (save part, upload image) currently cannot be exercised end-to-end without the unbuilt sign-in flow.
- Public catalog browsing assumed sufficient for current no-sign-in mode.
- Image search deferred (user excluded it from Smart Search); may be requested later — build as separate capability when asked.
- Specific Supabase table/column names and RLS policies for the spare-parts module not yet captured here; confirm against migrations when wiring further features.