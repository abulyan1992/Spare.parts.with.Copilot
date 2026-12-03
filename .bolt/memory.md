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
- Search UX: single search box matching multiple fields simultaneously with real-time debounced results; advanced filters in a collapsible panel; result cards show quantity (highlighted when low), full location, and dual USD/YER prices.
- Components: Lucide React icons; reusable shared components/hooks/data-access/types; restrained transitions and micro-interactions; visible focus and hover states.
- Patterns to prefer: small focused modules composed into pages; lazy-load pages/heavier modules; separate page per business module.
- Patterns to avoid: duplicated markup, hard-coded display text, scattered Supabase queries in UI, stacked unrelated workflows on one screen.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript strict; `@/` alias for imports.
- Supabase is the single source of truth (catalog, stock, location, supplier, cart, checkout, order history). No hard-coded sample arrays once tables exist.
- Data access kept behind typed data-access modules; safe pagination + indexed filters for large catalog.
- No authentication yet; shared public access pattern for catalog. Save/upload actions assume admin or inventory manager role — gated but sign-in flow not built.
- Add Spare Part implemented as a full dedicated page (not modal); edit reuses the same page. Details/delete modals preserved on the table.
- Simplified part form (latest schema, DB NOT NULL constraints relaxed with existing data preserved):
  - Manufacturer code: optional.
  - Stock & pricing (quantity, min stock, USD price, YER price): all optional; empty saves as zero; only non-negative check remains. Removed the 3-year average consumption field entirely.
  - Storage location: single required text field replacing warehouse/rack/shelf/bin; legacy values merged into this field on edit.
  - Equipment details: single optional field replacing machine code + equipment number; legacy values merged on edit.
  - Kept fields: image, English part name, Arabic description, SAP material number, part number, manufacturer.
- Storage location and equipment details now display as single fields in table, Smart Search, and details views.
- Smart Search page exists in Workspace sidebar: real-time debounced multi-field search; advanced filters = criticality, warehouse (now via unified location), manufacturer, low-stock-only toggle; paginated 20/page result cards; image search intentionally excluded.
- Image upload: private protected Supabase storage; PNG/JPG/WebP; max 5MB enforced server-side; short-lived secure read links; paste-URL alternative.
- Validation approach: required fields kept minimal; non-negative numbers; duplicate SAP/part-number checks with friendly messages.
- Code quality: match existing formatting/naming; reuse utilities/components before new ones; verify features and fix build/type errors before reporting complete.
- DB changes documented via migration summaries (tables, columns, indexes, policies, operational notes).

## Open questions & assumptions

- Auth/RBAC flow deferred until explicitly requested; once requested, build sign-in + roles + permissions together with DB-policy enforcement.
- Protected write actions cannot be exercised end-to-end without the unbuilt sign-in flow.
- Public catalog browsing assumed sufficient for current no-sign-in mode.
- Image search deferred; may be requested later — build as separate capability when asked.
- Exact Supabase table/column names and RLS policies not captured here; confirm against migrations when wiring further features.
- Whether removed fields (warehouse/rack/shelf/bin as separate values, machine code/equipment number, avg consumption) should ever be re-split or re-added is undecided; legacy data is merged into unified text fields for now.