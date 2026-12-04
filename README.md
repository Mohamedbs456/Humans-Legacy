# Humans Legacy — The 2026 Meridian

> **Live Demo:** https://mohamedbs456.github.io/Humans-Legacy/  
> **Nuit de l'Info 2026 (20th Edition: 2006–2026)** · **Subject:** *Musée 2026*

An interactive, 100% static 3D architectural science museum built as a **40-Year Symmetrical Dual-Wing Pavilion** divided down the center by **THE 2026 MERIDIAN**:
- **West Wing — The Last 20 Years (`2006–2026 ARCHIVE`)**: Four iconic real-world breakthroughs rendered in warm brass/amber architectural trim.
- **East Wing — The Next 20 Years (`2026–2046 HORIZON`)**: Four future engineering frontiers rendered in cool silver/ice-cyan trim, each facing its 2006–2026 counterpart directly across the central aisle.

Every exhibit is tagged transparently along a three-tier scientific honesty scale (**Established Science**, **Plausible Extrapolation**, **Imaginative Speculation**) and pairs directly across the 2026 Meridian with a one-click **"Compare Across 2026 ↔"** camera sweep.

---

## The 8 Interactive 3D Exhibits (4 Facing Pairs Across the 2026 Meridian)

| Pair | West Wing · `2006–2026 ARCHIVE` (Warm Brass) | East Wing · `2026–2046 HORIZON` (Ice-Cyan) |
| :--- | :--- | :--- |
| **Pair A** | **Bay W1 · Generative AI Core (2022)** — *Established Science*<br/>Architectural AI Tensor Core superchip with 16 glowing FP8 silicon compute tiles, 6 flanking HBM3e memory stacks, liftable vapor-chamber heat spreader, and **Prompt-to-Form** 3D holographic projection (*Architectural Dome*, *Harmonic Wave*, *Molecular Lattice*). | **Bay E1 · Cryogenic Quantum Processor (2040)** — *Established Science*<br/>Split vacuum cryostat shell cutaway, 4 gilded dilution cooling stages (`50 K → 15 mK`), coaxial microwave pulse loom, and sapphire logical QPU die. |
| **Pair B** | **Bay W2 · Neural Interface (BCI) (2024)** — *Established Science*<br/>Sculpted frosted-glass anatomical brain, realistically scaled coin-sized titanium processor, 16 hair-thin golden micro-electrodes, and **Decode Neural Intent** (*Cursor*, *Speech*, *Grip*) with live decoded readout. | **Bay E2 · Autonomous Medical Nanobots (2042)** — *Plausible Extrapolation*<br/>Bio-containment vascular cross-section, flowing red blood cells, 8 interactive nanobots, and a **3-Stage Cellular Repair Simulation** (*Navigate → Repair → Tissue Restored*). |
| **Pair C** | **Bay W3 · Modern 3D Printing (2015–2025)** — *Established Science*<br/>Enclosed CoreXY desktop 3D printer with front OLED display, calibrated PEI bed, articulated gantry, flanged multi-color spools, and **Live Layer-by-Layer Extrusion** (*Twisted Vase*, *Precision Gear*, *Lattice Cube*) with **Print / Pause / Reset** and a **0–100% Layer Progress slider** (28 layers). | **Bay E3 · Orbital Dyson Swarm (2046)** — *Imaginative Speculation*<br/>Custom GLSL solar photosphere & corona, 3 inclined Keplerian orbital shells, Exploded Orbits cutaway, 18 clickable hexagonal collector mirrors, and coherent power beaming. |
| **Pair D** | **Bay W4 · Self-Healing Bio-Concrete (2015)** — *Established Science*<br/>Matte concrete structural block cutaway with dormant *Bacillus* & calcium lactate micro-capsules and a **3-Stage Crack & Bio-Repair Simulation** (*Stress Fracture → Rainwater Bio-Glow → Limestone CaCO₃ Calcification*). | **Bay E4 · Compact HTS Fusion Tokamak (2044)** — *Plausible Extrapolation*<br/>120° retractable vessel & coil cutaway, lithium tritium-breeding cross-section, custom GLSL helical D-T plasma shader, 110 confined flux particles, and tungsten divertor. |

All 8 exhibits include **60 FPS focus-aware throttling**, **full 2D interactive SVG schematic parity**, and **WCAG accessibility options** (High-Contrast, Reduced Motion, Low-Power Mode, and Keyboard Navigation).

---

## Integrated Nuit de l'Info Partner Défis

| Défi | Implementation | Where to Find It in the UI |
| :--- | :--- | :--- |
| **Info ou intox ?** *(A2TS — Fact-Checking & Critical Thinking)* | Deterministic client-side scientific claim verifier grounded in a **40-record bilingual (EN/FR) cited Scientific Archive** covering all 40 years (2006–2046). Features 2-concept-group + negation polarity verification, transparent 4-metric weighted scoring (`40% / 25% / 20% / 15%`), inline evidence/red-flag highlights, 6 one-click judge presets, and a searchable **Browse Archive** ledger. | Click **`Info ou intox ?`** in the top-right HUD bar (opens blank), press **`V`**, or click **`Verify a claim about this exhibit`** at the bottom of any exhibit inspector. |
| **Faire revenir une mascotte d'antan** *(Retro Mascot)* | **A.R.C.H.I.E. 98** — an animated retro CRT museum curator delivering contextual commentary across all 8 exhibits, 30-second inactivity idle tips, explicit `alert` error/blockage reactions, a 3-state intrusion control (**Active** / **Discreet** / **Muted**) persisted across reloads, the **40-Year Guided Tour**, and **3 interactive Easter eggs** (5× avatar click, Konami Code `↑↑↓↓←→←→BA` 1998 CRT mode, and `Clippy`/`1998` archive trigger). | Upper-left HUD widget (auto-compacts on narrow mobile viewports). Adjust intrusion via **`Active` / `Discreet` / `Muted`** in its header, press **`M`** to minimize/restore, or click **`Guided Tour`** / **`40-Year Tour`**. |
| **Conforme by design** *(GDPR & Privacy)* | Zero trackers, zero third-party analytics, zero external fonts/CDNs (`0` external network requests). Equal-weight CNIL-compliant consent banner (`Reject All` / `Customize` / `Accept All`), granular local-storage gating (`museum2046_consent_v1`, `museum2046_mascot_ui_v1`, optional `museum2046_prefs_v1`), live `localStorage` inspector, and one-click **`Clear All Local Data`**. | Appears automatically in the lower-left upon entering the exhibition; reopen anytime via **`Privacy & Consent`** or **`Mentions Légales`** in the bottom-right footer bar. |
| **Accessibility & 2D Fallback** *(WCAG & Low-End Parity)* | Full interactive 2D SVG technical schematic catalogue covering all 8 exhibits (automatic WebGL fallback), plus WCAG AAA High-Contrast mode, Reduced Motion, Low-Power Mode (disables Bloom/Reflections), and full keyboard navigation. | Click **`2D Mode`** or **`Access`** in the top-right HUD bar (or **`Open 2D Accessible Catalogue`** on the entrance screen). |

---

## Défi CESI — Mascotte

### Concept — `A.R.C.H.I.E. 98`
**A.R.C.H.I.E. 98** is a vintage 1998 CRT desktop curator mascot built as a lightweight procedural SVG companion (`5` reactive moods: `idle`, `thinking`, `excited`, `alert`, `retro98`). Anchored unobtrusively in the upper-left HUD (3D mode) or bottom-right (2D mode), Archie narrates exhibits across both wings of the 2026 Meridian, guides visitors through the 3-track cinematic tour (`40-Yr`, `Past`, `Future`), flags errors or debunked claims, and respects user control at all times.

### 4 Quick Trigger Scenarios (3-Minute Jury Test)
1. **Exhibit Focus & Cross-Meridian Reactions:** Click any pedestal (or press **`1`–`4`**, **`W`** for Wing Toggle, **`X`** for *Compare Across 2026 ↔*, **`C`** for Cutaway, **`Space`** for Simulation) — `A.R.C.H.I.E. 98` adapts its speech and expression to each bay (`W1–W4`, `E1–E4`).
2. **Error / Blockage & Myth Reaction (`alert` mood):** Open **`Info ou intox ?`** (**`V`**) and click **`Verify Against Archive`** with an empty box or `< 12` characters, or click a debunked myth preset (e.g., *2024 Neural Chip Mind-Control* or *FTL Quantum Myth*) — Archie immediately switches to **`alert`** mood with inline guidance. Pressing **`C`**, **`X`**, or **`Space`** on the Overview with no exhibit selected (or encountering WebGL unavailability) also triggers an `alert` recovery hint.
3. **30-Second Inactivity Prompt:** Enter the exhibition in **`Active`** mode and leave the pointer, keyboard, and wheel idle for **30 seconds** — Archie gently offers a contextual next-step tip (suggesting *Compare Across 2026 ↔*, the *40-Year Tour*, or *Info ou intox ?*). Any pointer, keyboard, wheel, touch, or exhibit action resets the timer.
4. **Hidden Retro Easter Eggs:**
   - **5× Avatar Click:** Click Archie's CRT face **5 times** to unlock `[LOG 1998.04]`.
   - **Konami Code (`↑↑↓↓←→←→BA`):** Activates **1998 CRT Phosphor Mode** (beige retro chassis + green `#4ade80` phosphor styling).
   - **Archive Terminal Keyword:** Verify any claim mentioning `Clippy`, `Bonzi`, or `1998` in the *Archive Verification Terminal* for a retro `1998` response.

### Intrusion Control, Minimize (`M`) & Reload Persistence
- **3-State Header Toggle:** Switch directly inside `A.R.C.H.I.E. 98`'s header between:
  - **`Active`** *(Normal)* — full contextual exhibit commentary, alerts, and 30-second inactivity tips.
  - **`Discreet`** *(Minimal)* — suppresses routine exhibit chatter and inactivity prompts while keeping direct clicks, Guided Tours, and `alert` warnings.
  - **`Muted`** *(Off)* — completely silent; collapses body to a minimal header bar with zero automatic messages.
- **Minimize / Recall:** Click the minimize icon in Archie's header or press **`M`** anytime to collapse/restore the pill (auto-compacts on narrow mobile viewports).
- **Reload Persistence (`localStorage`):** Both `mascotIntrusion` and `mascotMinimized` are saved locally under strictly-necessary key `museum2046_mascot_ui_v1` so reload preserves the user's choice even when optional cookies/preferences are rejected. Fully visible and erasable via **`Privacy & Consent`** → **`Consent & Local Data`** → **`Clear All Local Data`**.

---

## Keyboard Shortcuts

- **`1` – `4`**: Focus Bay 1–4 of the currently active wing
- **`W`**: Toggle between **West Wing (`2006–2026 Past`)** and **East Wing (`2026–2046 Future`)**
- **`X`**: **Compare Across 2026 ↔** (glide directly across the Meridian to the paired exhibit)
- **`0` / `Esc`**: Return to the 2026 Meridian Grand Entrance Overview (or close active modal/tour)
- **`Space`**: Activate / toggle the focused exhibit's simulation
- **`C`**: Toggle cutaway / exploded view on the focused exhibit
- **`V`**: Open the **Info ou intox ?** Archive Verification Terminal
- **`M`**: Minimize or restore **A.R.C.H.I.E. 98**

---

## Tech Stack

- **Core:** React 19, TypeScript, Vite 8
- **3D & Shaders:** Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing` (selective Bloom & Vignette; auto-disabled in Low-Power / Accessibility modes)
- **State & Styling:** Zustand 5, Tailwind CSS v4, `lucide-react`
- **Testing:** Vitest (`src/features/factcheck/analyzer.test.ts`, `src/utils/storage.test.ts`)

---

## Local Development & Build

```bash
npm install
npm run dev
```

### Production Build, Preview & Tests

```bash
npm run test       # Run deterministic Vitest unit suite
npm run build      # TypeScript check (tsc -b) + optimized static Vite build into dist/
npm run preview    # Serve production dist/ locally
```

The generated `dist/` folder is 100% static and deploys directly to Vercel, Netlify, Cloudflare Pages, or GitHub Pages with no backend or environment variables required.
