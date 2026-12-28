# UI Refactor Spec: Velocity Launcher

Refactor Velocity Launcher's UI from an admin/CRUD dashboard feel into a clean, minimalist desktop game launcher. Inspect the existing emulator data model and components first so we keep all current behavior intact while stripping visual noise.

## Constraints (Preserve Existing Functionality)
- Keep tracking `launchCount` and `lastUsed` in state/persistence so `Sort by: Last Used` (and any other sort options) keep working—just stop rendering those numbers and dates in the UI.
- Preserve all existing features: launching, adding, editing, deleting, searching, sorting, view switching, settings, and the display/monitor toggle.
- Do not add filler UI (no stats footers, empty-state marketing copy, badges, or decorative glow).

## 1. Visual System & Palette
- Replace the dark-slate + glowing cyan accent palette with neutral, high-craft dark surfaces:
  - App background: deep neutral charcoal (e.g., `#111214`)
  - Elevated surfaces (cards/rows/inputs): `#18191c` with subtle 1px borders (`rgba(255, 255, 255, 0.07)`)
  - Hover/active surface: `#202226` with slightly brighter border (`rgba(255, 255, 255, 0.14)`)
  - Primary text: `#f3f4f6`, secondary/muted text: `#8b909a`
  - Accent: restrained monochrome/off-white (`#e5e7eb` with dark text, or subtle neutral highlight) with **no neon drop-shadow glow**.
- Remove bordered pill boxes around console/system labels. Render secondary labels as plain muted text (`12–13px`).

## 2. Top Toolbar
- Remove the large `Velocity Launcher` heading inside the window body (it duplicates the OS title bar) and consolidate all controls into a single compact toolbar row.
- De-emphasize `+ Add Emulator`: restyle it as a clean secondary/ghost button (subtle border and neutral fill) so the emulator library is the visual focal point, not the Add button.
- Keep Search, Grid/Table toggle, Sort dropdown, Settings, and Monitor/Display button aligned cleanly on the same bar with consistent heights and spacing.
- Add a subtle `Ctrl+K` (or `/`) hint inside the search input and wire it to focus search (`Esc` clears and blurs).

## 3. Card View (Grid)
- **Make the entire card the launch target:** Clicking anywhere on a card launches the emulator. Remove the bottom footer bar, divider line, launch-count / last-launch text, and circular Play button.
- **Remove dead vertical space:** Tighten card height and padding so cards feel like punchy launcher tiles rather than sparse dashboard boxes (e.g., compact horizontal tiles with a `48–56px` icon on the left and text on the right, or tight vertical tiles with a `64px` centered icon and title directly underneath).
- **Standardize icon framing:** Wrap every icon in an identical fixed-size container (uniform dimensions, border radius, internal padding, and subtle dark backdrop) so icons with and without built-in backgrounds align uniformly.
- **Eliminate label duplication:** Check the data model fields.
  - If an emulator app/executable name is available (e.g., `PCSX2`, `Dolphin`, `RPCS3`), display the console/entry name as the primary title and the emulator executable/app name as the plain muted subtitle.
  - If the fields only duplicate each other (e.g., `PS2` + `PlayStation 2`), show one clean label (`PlayStation 2` or `PS2`) and omit the redundant subtitle unless it adds distinct info.
- **Progressive disclosure for Edit/Delete:** Remove the permanently visible Edit and Delete icon buttons from every card.
  - Show a subtle `⋯` overflow button in the card's top-right corner **only on card hover or keyboard focus** (stop click propagation so clicking it doesn't launch). Inside the menu: **Edit** and **Delete** (destructive styling only inside the menu).
  - Add a right-click context menu on each card with **Launch**, **Edit**, **Open Folder** (if a path exists in the model), and **Delete**.

## 4. Table View (List)
- Remove the `STATS` (`X launches`) and `LAST USED` columns completely.
- Fix column proportions to eliminate the wide empty gap between Name and System.
- Use clean, purposeful columns:
  1. **Name**: Standardized `28–32px` icon + primary name.
  2. **System / Emulator**: Plain muted text (avoid repeating Name; if executable/path exists on the model, show executable name or truncated path with full-path tooltip instead).
  3. **Actions** (fixed narrow right column): Remove the permanently visible red delete buttons. On row hover/focus, reveal a crisp **Launch** action button plus a subtle `⋯` menu containing **Edit** and **Delete**.
- Clicking a row (excluding the `⋯` menu) launches the emulator, with clear hover feedback so rows feel directly interactive.

## 5. Keyboard UX
- `/` or `Ctrl+K` focuses search; `Esc` clears search or closes any open popover/context menu.
- Arrow keys navigate cards/rows with a visible, clean focus ring; `Enter` launches the focused emulator.

## Execution Order
1. Inspect the emulator data schema, state store, and Card/Table/Header components.
2. Briefly note what fields exist on an emulator object (so we pick the cleanest non-redundant subtitle/columns).
3. Implement the refactor cleanly across the toolbar, Card View, Table View, and shared styles/menus.
