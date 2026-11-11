# DESIGN.md: Visual rules (strict)

Every page, component and session must follow these rules. If a rule seems to block a requirement, ask before breaking it.

Live reference: **`/styleguide`**. Tokens live in `src/app/globals.css`.

## Colors: only three

| Token | Hex | Tailwind | Use |
|---|---|---|---|
| Ink (black) | `#0A0A0A` | `ink` | Text, outlines, GI Product sections, dark surfaces |
| Forest (green) | `#1B5E3B` | `forest` | Primary actions, links, success, Fresh Farm badges |
| Paper (white) | `#FFFFFF` | `paper` | Page background, text on ink/forest |
| Line | ink at 10% | `line` | Dividers, card borders, skeleton blocks |
| Line strong | ink at 15% | `line-strong` | Default borders |
| Ink soft | ink at 70% | `ink-soft` / `text-muted-foreground` | Secondary text only (keeps 6.6:1 contrast) |

- No other colors. No red, amber or blue. Errors and warnings use ink plus an icon and clear wording. Success uses forest.
- Form inputs use a solid ink 1px border, for contrast.
- Scrims behind dialogs and drawers are ink at 40%.
- Never write raw hex values in components. Use the tokens.

## Typography

- Headings: **Fraunces** (serif), through `next/font`, using `font-heading`. Headings are automatic on `h1`–`h4`.
- Body and UI: **DM Sans**, using `font-sans`, the default.
- Never use Inter, Roboto, Poppins, Geist or system default fonts.
- Use big, confident headings. Suggested scale on mobile and desktop:
  - Display: `text-5xl` / `md:text-7xl`
  - H1: `text-4xl` / `md:text-5xl`
  - H2: `text-3xl`
  - H3: `text-xl`
- Body text is `text-base`, with `leading-relaxed` for long text.

## Hard rules

- **No gradients.**
- **No glows, blurred shadows or shadows of any kind, no glassmorphism or backdrop blur, and no neon.** Shadow and blur utilities are removed from the theme.
- Use flat solid fills. Separate things with **1px borders**, not shadows.
- **Border radius is 6px at most.** The theme caps every `rounded-*` class at 6px. Don't use `rounded-full` except for truly circular avatars.
- **Icons come only from `lucide-react`.** **No emojis** anywhere in the UI.
- Headings and hero text are **left-aligned**. No centered "Welcome to our store" hero.
- **Motion is part of the brand, but quiet.** Use only the classes in `globals.css` ("Motion"); they move `transform` and `opacity` only and ease out:
  - `.enter`, `SplitWords`: a one-time entrance on page load (headline words slide up, then the rest rises in, staggered with `--i`).
  - `.reveal`: sections rise as they scroll into view. `.settle`: large photos settle from slightly zoomed in.
  - `.zoom`: a card's photo eases a little closer on hover. `.draw-line`: an underline draws in. `.nudge-diag`/`.nudge-right`: arrows move toward where they point. `.door`: a category door's next colour wipes up.
  - Page changes fade and rise (React `ViewTransition` in `(shop)/template.tsx`); product photos glide from the card into the product page.
  - `Ticker`: one slow moving band, which pauses on hover and focus and has a pause button.
- Small state changes (colours, borders, buttons) stay short: 150 to 200ms. Entrances and reveals take 450 to 900ms.
- Never: bounce or overshoot, parallax, floating or pulsing elements (except skeletons), glow, or a card that lifts with a shadow.
- Everything respects `prefers-reduced-motion`: motion switches off and content shows at once. Content is always visible without JavaScript.
- Focus states are a solid 2px forest outline. Inside `.surface-ink` and `.surface-forest` sections it turns white. Never remove focus outlines.

## Components

- **Primary button:** solid forest, white text. On hover it turns ink.
- **Secondary button:** 1px ink outline, ink text. On hover it fills with ink and the text turns white.
- **Inverse button** (on ink sections): white fill, ink text.
- **Badges** are rectangular (3px radius):
  - forest fill for positive states ("Approved", "Harvested today")
  - forest outline
  - ink fill
  - neutral outline
- **Cards:** white, 1px `line-strong` border, no shadow.
- **Toasts:** white, 1px border, a lucide icon, bottom-center.
- **Tables:** 1px row dividers, header text in ink soft, small caps size.
- **Skeletons:** `line` blocks with a soft pulse.

## Layout

- **Mobile-first.** Most users are on phones and mobile data:
  - Keep pages light.
  - Use `next/image` with sizes set.
  - Avoid heavy client libraries.
- Use generous white space and an editorial feel: wide margins and an asymmetric grid where it helps.
- The page gutter is 16px on mobile (`px-4`), growing to `md:px-8`, with a max width of `max-w-6xl`.
- Tap targets are at least 40px tall.

## Category personality (still only three colors)

- **Handicraft:** large, textured photography in a gallery-style grid. Images dominate and the text is minimal.
- **GI Product:** an ink-background section (`surface-ink bg-ink text-paper`) with a small "Origin: [district]" label.
- **Fresh Farm:** a white, airy layout with forest badges such as "Harvested today" or "Harvested 2 days ago". Its card on `/shop` is a solid forest block.

## Where green is used as a surface

Green is used in a few large, solid blocks rather than sprinkled everywhere: the category bar under the header, the footer, the "Join as a Customer" card and the Fresh Farm card on `/shop` (`surface-forest bg-forest text-paper`). Everything else stays white with green for buttons, links and badges.

## Empty and edge states

Never leave a blank area. Every empty state has:

1. a lucide icon in a 1px bordered square,
2. a serif heading that says what's going on,
3. one sentence of explanation, and
4. a next action button.

## Interactivity (flat, subtle)

- slide-over cart drawer
- instant search
- filters that update without a full reload
- image gallery with thumbnails
- quantity steppers
- toasts
- skeleton loaders
- an order status timeline
