# STYLE.md — العقد البصري والتربوي لـ «رحلة الكيميائي الصغير»

> **Source of truth:** `w2_session2_balancing_hybrid.html` (root folder).
> Style name: **Balanced Hybrid — Glowing Smart Lab + Tactile 3D Controls**.
> Every component in `src/` MUST follow this contract. If a new pattern is needed, add it here first.

---

## 1. Design Principles (Mayer CTML → visual rules)

| Principle | Visual rule |
|---|---|
| **Coherence** | No cartoons, mascots, decorative clip-art, busy patterns or background images. Only two soft radial glows on a deep slate canvas. Every graphic must carry chemistry meaning. |
| **Signaling** | One fixed scientific color language (see §3). Same color = same meaning in every world. |
| **Segmenting** | Explainers are 3–4 frames with Play/Pause/Prev/Next and a segmented progress bar. One idea per frame. |
| **Spatial contiguity** | Captions sit **directly under** the SVG stage; labels live **inside** the SVG next to the atom they describe. |
| **Temporal contiguity** | Caption text changes in the same frame the graphic changes. |
| **Pre-training** | Flip cards (2–3 terms) before the main concept. |

---

## 2. Theme Tokens (CSS variables in `src/index.css`)

Theme is switched with `<html data-theme="dark|light">`. Default = **dark**.

### 2.1 Surfaces & ink

| Token | Dark (signature) | Light (projector) | Tailwind class |
|---|---|---|---|
| `--bg` | `#0B111E` | `#F6F5F0` | `bg-bg` |
| `--bg-glow1` | `rgba(245,158,11,.08)` amber | `rgba(245,158,11,.07)` | body radial |
| `--bg-glow2` | `rgba(16,185,129,.08)` emerald | `rgba(16,185,129,.07)` | body radial |
| `--surface` | `#121A2B` | `#FFFFFF` | `bg-surface` |
| `--surface2` | `#182238` | `#F3F4F6` | `bg-surface2` |
| `--surface-glass` | `rgba(18,26,43,.84)` | `rgba(255,255,255,.90)` | `bg-glass` |
| `--elev` | `#212F4C` | `#E5E7EB` | `bg-elev` |
| `--line` | `rgba(148,163,184,.18)` | `#E2E5EC` | `border-line` |
| `--line-strong` | `rgba(148,163,184,.34)` | `#CBD2DF` | `border-line-strong` |
| `--ink` | `#F8FAFC` | `#0F172A` | `text-ink` |
| `--ink2` | `#9FB0C9` | `#475569` | `text-ink2` |
| `--ink3` | `#6D809E` | `#64748B` | `text-ink3` |

Body background:
```css
background-color: var(--bg);
background-image:
  radial-gradient(680px 360px at 82% -4%, var(--bg-glow1), transparent 70%),
  radial-gradient(620px 360px at 15% 10%, var(--bg-glow2), transparent 70%);
background-attachment: fixed;
```

### 2.2 Scientific signal colors (`sig-*`)

Each signal has `DEFAULT`, `-light`, `-dark`, `-bg`, `-line`, and `-ink` (readable text tone that flips per theme: `-light` in dark mode, `-dark` in light mode).

| Signal | Dark | Light | Meaning (NEVER reuse for something else) |
|---|---|---|---|
| `sig-amber` | `#F59E0B` / light `#FCD34D` | `#D97706` / dark `#92400E` | **Metals, positive ions, electrons being lost, coefficients, primary action, XP** |
| `sig-cyan` | `#38BDF8` | `#0284C7` | **Nonmetals, negative ions, lone pairs, gases, info feedback** |
| `sig-emerald` | `#10B981` / light `#34D399` | `#059669` / dark `#065F46` | **Balanced / stable / correct / products / completion** |
| `sig-violet` | `#8B5CF6` / light `#A78BFA` | `#7C3AED` | **Hints & scaffolding, badges** |
| `sig-red` | `#F43F5E` | `#E11D48` | **Wrong / unbalanced / danger / acid (litmus red)** |
| gold (shared pair) | `#FCD34D` | `#D97706` | **Shared electron pairs & highlights** |
| brass | `#D4A553` / `#7C5820` | `#B7883E` / `#78551E` | Scale beam & pans only |

### 2.3 Per-world accent identity

Set on the page wrapper with `data-world="w1|w2|w3"`. Exposes `--world`, `--world2` (`text-world`, `bg-world/15`, `border-world/40`, …) and re-tints the two ambient glows. **Accents decorate chrome (headers, tags, world cards) — they never override the scientific signal colors.**

| World | `--world` | `--world2` | Glows |
|---|---|---|---|
| W1 عالم الروابط | Electric Cyan `#38BDF8` | Amber Gold `#F59E0B` | cyan + amber |
| W2 عالم التفاعلات | Warm Amber `#F59E0B` (`#FCD34D`) | Lab Emerald `#10B981` | amber + emerald (signature) |
| W3 متحف المركبات | Royal Violet `#8B5CF6` | Litmus Red `#F43F5E` / Blue `#38BDF8` | violet + rose |

### 2.4 Radius, shadow, spacing

- Card radius `22px` (`rounded-[22px]`, mobile `18px`), inner elements `14px`, pills `999px`.
- `--shadow-card`: dark `0 20px 50px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.06)`; light `0 14px 36px rgba(15,23,42,.07), 0 1px 3px rgba(15,23,42,.05)`.
- Card padding `26px 24px` (mobile `18px 15px`). Content max width `900px`; HUD max width `940px`.
- Base font-size `16.5px`, line-height `1.75`.

---

## 3. Typography & Bidi

| Role | Font | Weights | Class |
|---|---|---|---|
| Headings, buttons, pills | **Cairo** | 700 / 800 / 900 | `font-head` |
| Arabic body / UI | **IBM Plex Sans Arabic** | 400 / 500 / 600 / 700 | `font-body` (default) |
| Formulas, numbers, coefficients, codes | **JetBrains Mono** | 600 / 700 / 800 | `font-mono tabular-nums` |

Rules:
1. `<html lang="ar" dir="rtl">` always.
2. **Every** chemical formula, ion, state symbol, equation, charge sum, or verification code goes through `<Formula>` (renders `<bdi dir="ltr" class="font-mono tabular-nums …">`). Never type a raw formula into Arabic JSX.
3. Use real Unicode subscripts/superscripts (`₀₁₂₃₄₅₆₇₈₉`, `⁺⁻²³`) and arrows `→`. The helper `toChem('Al2(SO4)3')` / `toChem('Na^+')` converts ASCII input.
4. Numbers that change (XP, coefficients, scores) always use `tabular-nums` so they never jitter.
5. In data files, rich text uses the mini-markup rendered by `<RichText>`:
   - `[[MgCl₂]]` → `<Formula>` pill · `**نص**` → bold.

```jsx
<p>عند فقد إلكترون يصبح <Formula>Na⁺</Formula> موجباً لأن <Formula>11 p⁺ &gt; 10 e⁻</Formula></p>
<RichText text="المعادلة [[2Ca(s) + O₂(g) → 2CaO(s)]] **موزونة**" />
```

Formula variants: `pill` (default — surface2 bg + strong border, like `.f` in the reference), `plain` (inherits color, no box), `glow` (large equation pill with world glow).

---

## 4. Components (visual spec)

### 4.1 Glassmorphic Top HUD (`TopHUD.jsx`)
- Sticky, `padding 10px 14px 4px`; inner bar `max-w-[940px] rounded-[18px] bg-glass backdrop-blur-[16px] border border-line-strong`, shadow `shadow-sm + 0 0 28px rgba(245,158,11,.06)`.
- Right (start in RTL): home icon button (36×36, `rounded-[11px]`, surface2) → flask badge (38×38, amber gradient tint, amber border, amber glow) → title (Cairo 800, ellipsis) + subtitle (ink2, `.74rem`).
- Center: `ProgressRail` — segmented 8px pills; `done` = emerald gradient + emerald glow; `cur` = emerald→amber gradient + amber glow; empty = `bg-elev`. Hidden below 720px.
- Left: XP pill (amber-bg, amber-line, Cairo 800, tabular), streak pill (orange `rgba(249,115,22,.16)`, shown at streak ≥ 2, shows `🔥 ×1.5` / `×2`), sound toggle, theme toggle (Sun in dark / Moon in light).

### 4.2 Tactile 3D Buttons (`Button.jsx` → `variant`)
All: `rounded-[14px] min-h-12 px-5 py-[11px] font-head font-extrabold`, `transition`, `hover:brightness-105`, `active:translate-y-[2px] active:border-b-2`, disabled `opacity-40 grayscale-[.3]`.

| Variant | Gradient | Border | Bottom edge | Text | Glow |
|---|---|---|---|---|---|
| `gold` (Check / Next / primary) | `from-amber-300 to-amber-500` (`#FCD34D→#F59E0B`) | `1.5px #FDE68A` | `border-b-4 border-b-amber-700` (`#B45309`) | `#1E1302` | `0 6px 18px rgba(245,158,11,.24)` |
| `violet` (💡 تلميح) | `from-violet-400 to-violet-600` | `#C4B5FD` | `border-b-4 border-b-violet-900` | white | `rgba(124,58,237,.25)` |
| `emerald` (Complete / 📋 Copy) | `from-emerald-400 to-emerald-600` | `#6EE7B7` | `border-b-4 border-b-emerald-800` | white | `rgba(16,185,129,.25)` |
| `ghost` (secondary) | `bg-surface2` | `line-strong` | `border-b-4 rgba(0,0,0,.35)` (light: `#CBD2DF`) | ink | — |

Coefficient stepper (`pm3d`): 38×38 gold 3D button with `−`/`+` in JetBrains Mono 900, flanking a 44×44 `cbox` (mono 800, amber-ink, highlighted amber border + glow when > 1), followed by a formula pill `fpill` (`metal` → amber border glow, `gas` → cyan, `prod` → emerald). State symbols render smaller in ink2 as a subscript.

### 4.3 Cards & choices
- `Card`: `bg-surface border border-line-strong rounded-[22px] shadow-card`.
- Option buttons (`opt`): full width, `bg-surface2` (light: surface), 1.5px line-strong + 4px bottom edge, key chip (30×30, Arabic letters أ ب ج د هـ). Hover → amber border + amber-bg. Correct → emerald; wrong → red + shake.
- Feedback box (`fb`): `border-inline-start: 4px` + tinted background: `ok` emerald, `bad` red, `warn` amber, default cyan. Pop-in animation.
- Tags: rounded-full `.76rem` 700; cyan default, `gold`, `green`.

### 4.4 Glowing Balance Scale (`PhysicsBalanceScale.jsx`)
- Stage: `radial-gradient(ellipse at 50% 45%, rgba(16,185,129,.08), transparent 68%)` over surface2, `rounded-[18px]`.
- SVG `viewBox 0 0 580 236`, pivot `(290,68)`, arm 152, drop 86. Emerald triangular pillar + base glow when balanced, amber otherwise.
- Beam: brass double stroke (8px dark + 4px light). Tilt angle = `clamp(diff × 2.8°, ±11°)`, animated with **Framer Motion spring** (`stiffness ~120, damping ~9`) — overshoot is intentional.
- Pans hang from rotated arm ends; atoms are glowing spheres (halo r+2 at 18% opacity, body with light stroke, specular dot, mono label). Element sphere colors (`EL_META`): Ca `#F59E0B`, Na `#FB923C`, Zn `#94A3B8`, K `#A855F7`, O `#38BDF8`, H `#CBD5E1`, N `#818CF8`, Cl `#2DD4BF`, C `#64748B` (+ Al, Mg, S, Ag added in the same family).
- Top status pill: `✓ متزن` (emerald) / `غير متزن` (amber).
- Under the stage: emerald/red **atom status cards** (`Ca: 2 = 2 ✓`), `✨ كفّتا الميزان متساويتان! ✨` banner, equation bar (LTR, dark inset `rgba(9,14,26,.55)`), and the **pedagogical reminder bar** ("نغيّر المعاملات فقط ولا نلمس الأرقام السفلية") with Hint + Check buttons.
- Check order: unbalanced → red fb listing atoms; balanced but gcd > 1 → amber "أبسط نسبة"; correct → confetti + emerald fb + emerald "next" button.

### 4.5 Flip cards
Grid `minmax(240px,1fr)`, height 215px, perspective 1000, `.55s cubic-bezier(.22,1,.36,1)`. Front: big mono icon in amber-ink + title + amber "اضغط للقلب" chip. Back: emerald tinted.

### 4.6 Segmented Explainer
Stage (surface2, 16px radius) → caption box (min-height 74px, `aria-live="polite"`) → player row: Prev (ghost), segmented bar (emerald→amber when reached), Play/Pause (ghost), Next (gold). Auto-advance every 6.5 s; any manual click **restarts** the timer.

### 4.7 Footer Nav
Fixed bottom glass bar (`bg-glass backdrop-blur-[14px] border-t`), safe-area padding. Order (RTL): `السابق` (ghost, fixed width) · `💡 تلميح` (violet, hidden when step has no hints) · `التالي ◀` (gold, flex-1, disabled until step done).

### 4.8 Toasts & Modals
- Toasts: top-center pills, 1.85 s. `xp` gold gradient (dark text), `badge` violet gradient, `practice` emerald-bg + emerald border (Practice Mode: "✓ صحيح (وضع التدريب)").
- Modal: `rgba(5,9,20,.68)` backdrop + `blur(4px)`, box max-w 460px, card radius.
- Confetti canvas: colors `#F59E0B #10B981 #38BDF8 #A78BFA #FCD34D`, 75 pieces, ~130 frames, disabled under `prefers-reduced-motion`.

### 4.9 Student card & Classroom copy card
- Avatar: 56×56 gold gradient tile with element symbol (mono 800). Avatar picker = 44×44 tiles; selected = amber.
- Rank bar: 8px, emerald→amber gradient.
- `ClassroomCopyCard`: stars, stat grid (mono amber numbers), name/team/date, code chip (`font-mono`, LTR, letter-spacing .8px), **emerald** `📋 نسخ النتيجة لإرسالها في Classroom` button, fallback note "أو أرِ هذه الشاشة لمعلمك".

---

## 5. Motion

- Framer Motion for: scale beam spring, electron orbital transfers, bubbles, precipitate settling, color transitions, toasts, modals.
- Springs: UI `{type:'spring', stiffness: 260, damping: 22}`; scale beam `{stiffness: 120, damping: 9}` (visible overshoot).
- Respect `prefers-reduced-motion` (CSS kills transitions; Framer `useReducedMotion` disables loops).

## 6. Sound (Web Audio, procedural, muteable)
`ok` C5-G5-C6 sine arpeggio · `bad` 220→175 Hz triangle · `badge` C-E-G-C · `tap` 480 Hz soft. Gain ≤ 0.1, 0.22 s envelopes. Toggle persisted in store.

---

## 7. Pedagogical contract (applies to every session)

1. **Pre-training** flip cards (2–3) in concept sessions.
2. **Prediction Hook** (no penalty) on key misconceptions → reveal with explanation.
3. **Segmented explainer** (3–4 frames, real SVG chemistry).
4. **2-level Hint** modal (`💡 تلميح`) in every lab/game; using any hint blocks `🧠 العقل المستقل`.
5. **Spaced retrieval warm-up** (3 Qs) at the start of S3, S4, S6, S7, S8, S10, S11, S12.
6. **XP**: base points; first-try streak multiplier `×1.5` at 3, `×2` at 5; non-first-try = half points. **Wrong answers never deduct XP** — they only reset the streak and show a constructive scientific explanation.
7. **Anti-XP farming**: every rewardable item has a deterministic key `"{sid}:{stepIdx}:{itemId}"` stored in `earned`. If already earned → Practice Mode toast, 0 XP. Exit tickets can still improve the saved best score.
8. **Mastery gate**: Exit ticket ≥ 70 % first-try → stars (100 % = 3, ≥ 85 % = 2, else 1) + session badge + verification code `W{n}-{KEY}-{score}/{total}-{hash4}`.
9. **Classroom submission**: copy block = الاسم، الفريق، العالم، الحصة، الدرجة، نقاط الخبرة، رمز التحقق، التاريخ.
10. **Metacognitive reflection** textarea (optional) after exit tickets and world harvests.
