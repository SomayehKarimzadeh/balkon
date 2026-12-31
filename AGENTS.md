<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Product and collaboration rules

These are persistent requirements from the project owner. Apply them to future work without asking the owner to repeat them.

### Audience and usability

- The main users are building managers and people over 50. Prioritize readability, clear actions, and predictable behavior.
- Use the owner's selected Estedad font throughout the site, including forms and offline pages. Keep the font files local; do not restore the temporary font comparison or switch families without a request.
- Use Persian, right-to-left layouts, familiar wording, visible field labels, and clear money units. Show Persian calendar dates while sending API dates in the required Gregorian format.
- Treat Persian RTL as the default in every new or edited screen, including admin, dialogs, previews, forms and offline pages. Use logical start/end spacing for content; isolate phone numbers, emails, passwords, codes and filenames when LTR ordering is needed. RTL back navigation points right and forward navigation points left. Use the shared Persian date input for date filters; never silently send Persian calendar strings to Gregorian API fields.
- Prefer at least 16px for main content and 14px for secondary text. Controls should have at least a 48px touch target, visible keyboard focus, and sufficient contrast.
- Pair action icons with text. Do not rely on color alone to communicate status. Keep loading, empty, unavailable, and error states distinct.
- Responsive behavior is mandatory. On small screens, turn dense tables into readable cards instead of requiring horizontal scrolling to read essential information. Desktop tables may show the same data in columns.
- For layout changes, verify representative widths of 320, 390, 768, and 1440 pixels. Do not let the whole page overflow horizontally.

### Data and design

- Keep the project's own UI/UX. Client reference files define requested data and behavior; their visual appearance and developer annotations are not automatically the desired product UI.
- Connect real product screens to the backend. Never present reference-file numbers, mock records, or fabricated calculations as live building data.
- Display genuine zero values. Hide fields that are unavailable or `null`. A failed request must not become a zero or an empty success state.
- Use exact integer arithmetic (`BigInt`) for rial amounts. Do not subtract cheque commitments twice or add overdue debt to a total that already includes it.
- Honor the selected building, role, plan, and explicit permissions. Keep credentials server-side. Load all necessary pages before displaying aggregate totals; report incomplete results as unknown.
- Keep API paths, JSON field names, and technical implementation notes out of normal user-facing screens.
- Form errors must show readable Persian explanations. Keep internal error codes and diagnostics out of displayed messages; preserve actionable field and row validation messages. Use `src/lib/user-error-message.ts` when handling error text.

### Code readability

- Group components by feature and section using the folders documented in `docs/project-structure.md`. Keep section-specific components in their own folder and reusable dashboard components in `dashboard/shared`; preserve route URLs when organizing files.
- Write code that a person can read easily: descriptive English names, small focused functions and components, explicit conditions, and straightforward data flow.
- Avoid cryptic abbreviations, unnecessary indirection, clever one-liners, and mixing fetching, calculations, and large UI blocks in one function.
- Put Tailwind utilities directly on the JSX element in the component that owns it. Do not create separate `*.styles.ts` dictionaries or global class-name lookup files. Small, descriptive variant maps or repeated class constants may live in the same component file when they improve readability. Do not reintroduce CSS Modules or static `style={...}` objects. Keep only the shared Tailwind setup and element defaults in `globals.css`.
- Preserve existing authorized work. Run checks appropriate to the change, and state what was actually tested and any remaining backend limitations.
