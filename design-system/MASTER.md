# TransitPal — Design System (Master)

> Global Source of Truth for UI/UX. Generated 2026-04-20 via `/ui-ux-pro-max` skill synthesis.
> All pages inherit this file unless `design-system/pages/<page>.md` overrides.

---

## 1. Product Context

- **Type**: Travel utility / transit lookup web app
- **Users**: Taiwanese travelers (age 20–45), first-time visitors to Tokyo / Shanghai
- **Device mix**: 70% mobile browsers, 30% desktop
- **Environments**: walking, subway stations, strong daylight, one-handed use
- **Interface language**: Traditional Chinese (zh-TW)

## 2. Style — "Calm Transit Utility"

**Visual direction**: restrained, paper-like, ink-on-paper clarity. Inspired by transit diagrams (Massimo Vignelli NYC, Jiro Hikosaka Tokyo Metro) — neutral base + semantic color + strong color-coded line chips.

**Do**
- Generous whitespace, clear hierarchy via size + weight, not via color
- Flat surfaces with subtle 1px borders; soft single-layer shadow only for elevated cards
- Line colors ALWAYS appear as **chips / badges / 4px left-border accents / 6px dots**
- Rounded corners `rounded-xl` (12px) for cards; `rounded-lg` (8px) for inputs/buttons

**Don't**
- No gradients on surfaces (reserved for 1 brand accent moment only)
- No emoji as UI icons — use `lucide-react`
- No candy palette, no purple-pink hero, no glassmorphism in light mode
- No line color as full-width background (collides with warning states)
- No drop shadows layered 2+ deep

## 3. Color System (shadcn/ui CSS variables)

HSL values without the `hsl()` wrapper, per shadcn/ui convention. Drop into `app/globals.css` verbatim.

### 3.1 Light mode
```css
:root {
  /* Surface — warm neutral, paper feel */
  --background:           40 30% 98%;   /* #FBF9F6 */
  --foreground:           222 20% 12%;  /* #181C24 ink */

  --card:                 0 0% 100%;    /* pure white for elevated surfaces */
  --card-foreground:      222 20% 12%;

  --popover:              0 0% 100%;
  --popover-foreground:   222 20% 12%;

  /* Primary — desaturated deep blue (transit indigo, not competing with any line) */
  --primary:              222 47% 20%;  /* #1B263B */
  --primary-foreground:   0 0% 100%;

  /* Secondary — subtle neutral panel */
  --secondary:            220 15% 94%;  /* #EDEFF3 */
  --secondary-foreground: 222 20% 20%;

  /* Muted — backgrounds for pills, quiet rows */
  --muted:                220 15% 96%;  /* #F1F3F6 */
  --muted-foreground:     220 10% 42%;  /* #636A75 minimum contrast for body muted */

  /* Accent — single brand moment (hover highlights, focus aura secondary) */
  --accent:               200 85% 45%;  /* #147EB9 travel teal-blue */
  --accent-foreground:    0 0% 100%;

  /* Semantic — destructive = system error, not warning */
  --destructive:          0 72% 45%;    /* #C62828 error red */
  --destructive-foreground: 0 0% 100%;

  /* Warning — last-train yellow/amber */
  --warning:              35 95% 48%;   /* #F08B00 */
  --warning-foreground:   30 45% 15%;   /* #3A2C12 */

  /* Critical — last-train red-orange (intentionally warmer/orange than Marunouchi red) */
  --critical:             10 85% 52%;   /* #E85927 */
  --critical-foreground:  0 0% 100%;

  /* Success — route found, on-time */
  --success:              152 55% 38%;  /* #2A9969 */
  --success-foreground:   0 0% 100%;

  /* Borders / inputs / focus ring */
  --border:               220 13% 88%;  /* #DBE0E6 */
  --input:                220 13% 88%;
  --ring:                 200 85% 45%;  /* matches --accent */

  --radius: 0.75rem;                    /* 12px default */
}
```

### 3.2 Dark mode
```css
.dark {
  --background:           222 25% 9%;   /* #10141C deep transit-tunnel blue-black */
  --foreground:           210 20% 92%;

  --card:                 222 22% 12%;  /* #151A24 */
  --card-foreground:      210 20% 92%;

  --popover:              222 22% 14%;
  --popover-foreground:   210 20% 92%;

  --primary:              210 40% 88%;
  --primary-foreground:   222 47% 12%;

  --secondary:            222 18% 18%;
  --secondary-foreground: 210 20% 92%;

  --muted:                222 18% 16%;
  --muted-foreground:     220 10% 65%;

  --accent:               200 85% 55%;
  --accent-foreground:    222 47% 10%;

  --destructive:          0 72% 55%;
  --destructive-foreground: 0 0% 100%;

  --warning:              35 95% 58%;
  --warning-foreground:   30 45% 10%;

  --critical:             10 85% 60%;
  --critical-foreground:  0 0% 100%;

  --success:              152 55% 50%;
  --success-foreground:   222 47% 10%;

  --border:               222 18% 22%;
  --input:                222 18% 22%;
  --ring:                 200 85% 55%;
}
```

### 3.3 Metro line brand colors (utility layer, NOT in theme vars)

Store per-city in `data/<city>/lines.json` under `line.color`. Render as:
```tsx
// Chip / badge — 身份
<span
  className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold text-white"
  style={{ backgroundColor: line.color }}
>
  {line.names.zh_TW}
</span>

// 4px left-border accent on step rows
<div className="border-l-4 pl-3" style={{ borderColor: line.color }}>...</div>
```

**Contrast handling**: when `line.color` luminance < 0.6, use white text; otherwise use `foreground`. Helper lives in `lib/i18n/station-names.ts` (temporary) → can migrate to `lib/ui/contrast.ts` later.

## 4. Typography

### 4.1 Font stack
```css
--font-sans:
  "Noto Sans TC", "Inter",
  ui-sans-serif, system-ui, -apple-system, "Segoe UI",
  "PingFang TC", "Microsoft JhengHei", sans-serif;

--font-mono:
  "JetBrains Mono", ui-monospace, "SFMono-Regular",
  "Menlo", "Consolas", monospace;
```
Load via `next/font/google`:
- `Noto_Sans_TC` weights `[400, 500, 700]`, subsets `["latin"]` (TC subset auto via variable), `display: "swap"`
- `Inter` weights `[400, 500, 600, 700]`, `display: "swap"`

Chain order matters — Noto Sans TC first so 繁中字形不會 fallback；Inter 接英數數字，兩者 x-height 接近。

### 4.2 Type scale (mobile first)

| Role               | Size    | Line-height | Weight | Use                                      |
|--------------------|---------|-------------|--------|------------------------------------------|
| Display            | 28/32px | 1.2         | 700    | Home hero, empty state                   |
| H1 (page title)    | 24px    | 1.3         | 700    | Route result page header                 |
| H2 (section)       | 20px    | 1.35        | 600    | Card title ("最快路線")                  |
| H3 (sub-section)   | 16px    | 1.4         | 600    | Step titles                              |
| Body               | 16px    | 1.6         | 400    | Descriptions, hints                      |
| Caption/meta       | 14px    | 1.5         | 400    | Timestamps, secondary info               |
| Small/label        | 12px    | 1.4         | 500    | Badges, chips, form labels               |
| Numeric (time/fare)| 20-28px | 1.2         | 700    | Add `font-variant-numeric: tabular-nums` |

**Mobile minimum body 16px** — prevents iOS Safari zoom on focus and satisfies `readable-font-size` rule.

## 5. Spacing (8pt grid + 4pt sub)

`0, 1(4px), 2(8px), 3(12px), 4(16px), 5(20px), 6(24px), 8(32px), 10(40px), 12(48px), 16(64px)`

- Tight groups (label↔input): 4px
- Related elements: 8px
- Adjacent sections: 16px
- Card padding: 16px mobile / 24px desktop
- Section blocks: 32px
- Safe-area + floating nav gap: 16px

## 6. Component Tokens

### 6.1 Touch targets (CRITICAL — mobile first)
- Minimum 44×44px hit area everywhere
- Primary CTA button: `h-12 px-5` (48px) mobile / `h-11` desktop
- Inputs: `h-12` (48px) — prevents iOS zoom, easy one-handed tap
- Icon buttons: `size-11` minimum
- Tap ripple area `after:inset-[-4px]` when visual button is smaller than target

### 6.2 Card (route suggestion)
```
bg-card text-card-foreground
border border-border
rounded-xl
shadow-sm         // single subtle layer
p-4 sm:p-5
hover:border-accent/40 hover:shadow-md
transition-[box-shadow,border-color] duration-200
cursor-pointer
focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
```
Route type indicator: 4px left border in `--accent` (fastest) / `--success` (fewest transfers) / `--warning` (cheapest) — NOT the line color.

### 6.3 Input (search / station)
```
h-12 w-full rounded-lg
border border-input bg-background px-4 text-base
placeholder:text-muted-foreground
focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring
disabled:cursor-not-allowed disabled:opacity-60
```
- Never use `text-sm` on mobile inputs
- Pair with `<label>` for `aria-labelledby`; visually-hidden OK via `sr-only`

### 6.4 Button primary
```
inline-flex items-center justify-center gap-2
h-12 px-5 rounded-lg
bg-primary text-primary-foreground
font-medium text-base
hover:bg-primary/90 active:bg-primary/80
focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
disabled:opacity-50 disabled:cursor-not-allowed
transition-colors duration-200
```
Loading state: `aria-busy="true"`, show spinner, keep original width to prevent layout shift.

### 6.5 Line chip (metro line badge)
```tsx
<span
  className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold leading-5"
  style={{ backgroundColor: line.color, color: contrastOn(line.color) }}
>
  {line.names.zh_TW}
</span>
```

## 7. Last-Train Warning (explicit spec, FR-4)

Three states, each uses **filled background + icon + text** so they're distinguishable from neutral line chips. Never communicate state by color alone.

| State      | Trigger      | Visual                                                                                            |
|------------|--------------|---------------------------------------------------------------------------------------------------|
| `normal`   | > 30 min     | Hidden                                                                                            |
| `warning`  | 15–30 min    | `bg-warning/15 text-warning-foreground border border-warning/40` + `<Clock />` icon + "距末班車 XX 分鐘" |
| `critical` | < 15 min     | `bg-critical text-critical-foreground` + `<AlertTriangle />` icon + "⚠ 僅剩 XX 分鐘"             |
| `missed`   | past         | `bg-muted text-muted-foreground` (grayed) + strikethrough + "已過末班車，首班 05:30"               |

Place at TOP of the route card, above the route type label — the loudest thing on the card when active.

## 8. Motion

- Micro-interactions 150–200ms, `ease-out`
- Card expand/collapse 240ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`
- Skeleton loading > 300ms wait; spinner < 300ms
- Always honor `prefers-reduced-motion: reduce` → disable transform animations, keep opacity fades
- No auto-rotating carousels, no parallax on mobile

## 9. Accessibility (non-negotiable)

- All interactive elements keyboard-reachable; Tab order = visual order
- Visible focus ring (`--ring`) on every focusable element
- Color contrast: body 4.5:1, large text 3:1, UI components 3:1
- Line color is ALWAYS accompanied by line name text (never color alone for identity)
- Warning states: icon + text + color (triple-coded)
- `<Dialog>` (shadcn) for station card popup — auto trap focus + ESC to close
- QR Code has `<img alt="掃描此 QR Code 分享此站">` alt + visible text fallback

## 10. Responsive breakpoints

Mobile-first. Use Tailwind defaults but target:
- `< 640px` (sm): single column, full-width cards
- `≥ 640px`: card max-width 600px center
- `≥ 1024px` (lg): route suggestions in 3-col grid on desktop (mobile stays stacked)
- `≥ 1280px`: add side panel for line diagram (future M4)

Do not use `xl:` / `2xl:` to gate core functionality — everything must work at 320px.

## 11. Anti-Patterns to avoid

- ❌ Using line color (e.g., Marunouchi red) as warning/error signal
- ❌ Full-width colored card backgrounds that compete with line chips
- ❌ Gradients on buttons/cards (reserve for 1 hero moment if at all)
- ❌ Hover states that cause layout shift (`hover:scale-105` on cards)
- ❌ Sub-16px text on mobile inputs (causes iOS zoom)
- ❌ Focus indicator via `outline: none` without replacement ring
- ❌ Emoji as functional UI icon — always use `lucide-react`
- ❌ Glassmorphism `bg-white/10` in light mode (invisible)

## 12. Stack implementation notes

- `tailwind.config.ts` `darkMode: "class"`, extend theme with the CSS variables above mapped to `colors.background`, etc., plus `colors.warning`, `colors.critical`, `colors.success`
- `components.json` baseColor `neutral`, CSS vars true
- `next/font` loads Noto Sans TC + Inter → expose via CSS variable on `<html>` → Tailwind `fontFamily.sans`
- Add `@tailwindcss/forms` is NOT required (shadcn inputs are already well-styled)
- Animation util: include `tailwindcss-animate` plugin for shadcn transitions

## 13. Pre-delivery checklist (from skill)

- [ ] No emojis as icons (lucide only)
- [ ] Line colors only as chips / left-borders / dots
- [ ] Warning states use icon + text + color (triple-coded)
- [ ] All inputs ≥ 48px tall, all buttons ≥ 44px tap area
- [ ] Focus ring visible on every interactive element
- [ ] Body text ≥ 16px on mobile
- [ ] Contrast ≥ 4.5:1 for body, ≥ 3:1 for large / UI
- [ ] `prefers-reduced-motion` respected
- [ ] Both light + dark tested
- [ ] No horizontal scroll at 320px
- [ ] `cursor-pointer` on all clickable cards
