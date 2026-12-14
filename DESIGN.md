# Zwel Mhan Htet • Blue

Preserve the blue logo, large bilingual name and educator portraits. Use Arial for the display name and Padauk for Myanmar. Keep separate localized pages and dark mode. The latest direction adds Tesla-inspired premium restraint: more whitespace, quieter surfaces, thin borders and precise alignment, without copying Tesla branding.

```css
:root {
  --radius: 1rem;
  --navy: #101931;
  --paper: #ffffff;
  --background: #ffffff;
  --foreground: #101931;
  --card: #ffffff;
  --card-foreground: #101931;
  --primary: #264ff4;
  --primary-foreground: #ffffff;
  --secondary: #ecf0fc;
  --secondary-foreground: #101931;
  --muted: #f3f6ff;
  --muted-foreground: #45516a;
  --accent: #e0e8ff;
  --accent-foreground: #1836ad;
  --destructive: #b91c1c;
  --border: #d5def4;
  --input: #8e98ad;
  --ring: #264ff4;
}
.dark {
  --background: #0b1225;
  --foreground: #f2f5ff;
  --card: #16223d;
  --card-foreground: #f2f5ff;
  --primary: #94b3ff;
  --primary-foreground: #0b1225;
  --secondary: #101c36;
  --secondary-foreground: #f2f5ff;
  --muted: #1b2949;
  --muted-foreground: #b8c7e8;
  --accent: #223960;
  --accent-foreground: #dbe7ff;
  --destructive: #ff9393;
  --border: #344970;
  --input: #59719e;
  --ring: #94b3ff;
}
```

The owner chose a balanced two-column lesson grid, collapsing below 768px. Center content within 1120px with gutters of 16, 32 and 48px. Space steps are 4, 8, 12, 16, 24, 32, 48 and 64px. Cards use a 16px radius and a single diffuse shadow. Use pills for actions and a visible focus ring.
Use 16, 18, 24, 36 and 64px at weights 400 and 700. Padauk uses 94% scale, line height 1.7 and its available bold face for headings. Keep Myanmar spacing natural.
One primary action per screen. Use cards for lessons, a labeled input for a short prompt, inline feedback for errors and plain text for empty and loading states. No modal or table for reading tasks. Write as a friendly teacher. Use “Try a lesson” and “သင်ခန်းစာ စမ်းကြည့်မယ်”.
The compact mobile header uses a 44px menu target and a full-width list overlay below the header row that leaves the page in place at widths up to 980px. Keep language and theme controls visible.
English paragraphs, quotations and labels use the reading-size token (0.9375rem). Keep form controls at 1rem. Normalize Myanmar paragraphs, quotations and labels to 0.94rem with 1.7 line height across all pages and cards.

The homepage uses separate copy and portrait columns, stacking below 768px. The portrait fills its framed panel, never overlaps the text and needs no absolute positioning or decorative arrows. Its aspect ratio is 4:5 on desktop and tablet, 4:3 on phones. The display name scales from 40px to 104px; Myanmar signatures have their own readable size and natural line height.

Use shared section spacing (48px on phones and 64px from 768px) and card padding (24px on phones and 32px from 768px). Stretch paired cards consistently, allowing lesson examples to expand naturally. Pills have a minimum 48px height, icon controls 44px. Keep subtle hover feedback and respect reduced-motion preferences. Check 320px through wide desktop widths in both locales and themes.
