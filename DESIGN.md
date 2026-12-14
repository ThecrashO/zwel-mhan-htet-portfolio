## Warm & Friendly (`warm-friendly`)

Warm cream canvas with white cards that float on soft, wide shadows. Burnt-orange actions, generous 16px corners and pill-shaped buttons. Rounded Nunito headings over DM Sans body text.

**Personality:** warm, friendly, soft, rounded, welcoming, playful. **Use for:** consumer apps, food, education, community, small local businesses. **Avoid for:** finance, legal, enterprise tools.
**Fonts:** headings Nunito, body DM Sans. **Myanmar:** headings Padauk, body Padauk. **Radius:** 1rem.
**Shape:** pill buttons, cards on a soft shadow, no border (border in dark mode). **Density:** balanced.

```css
:root {
  --radius: 1rem;
  --background: #fffaf3;
  --foreground: #2b1d12;
  --card: #ffffff;
  --card-foreground: #2b1d12;
  --primary: #c2410c;
  --primary-foreground: #ffffff;
  --secondary: #fdeedc;
  --secondary-foreground: #2b1d12;
  --muted: #f6ece0;
  --muted-foreground: #6b5442;
  --accent: #ffedd5;
  --accent-foreground: #7c2d12;
  --destructive: #b91c1c;
  --border: #eadccb;
  --input: #d9c4ac;
  --ring: #c2410c;
}
.dark {
  --background: #1c140d;
  --foreground: #fbefe2;
  --card: #261b12;
  --card-foreground: #fbefe2;
  --primary: #fb923c;
  --primary-foreground: #1c140d;
  --secondary: #33251a;
  --secondary-foreground: #fbefe2;
  --muted: #33251a;
  --muted-foreground: #c9b29b;
  --accent: #3d2a1a;
  --accent-foreground: #fed7aa;
  --destructive: #f87171;
  --border: #3d2d20;
  --input: #57412e;
  --ring: #fb923c;
}
```

| Pair | Light | Dark | Needs |
|---|---|---|---|
| body text (foreground on background) | 15.7 | 16.1 | 4.5 |
| text on cards (card-foreground on card) | 16.3 | 14.9 | 4.5 |
| text on muted surfaces (foreground on muted) | 14.0 | 13.1 | 4.5 |
| primary button text (primary-foreground on primary) | 5.2 | 8.0 | 4.5 |
| links (primary on background) | 5.0 | 8.0 | 4.5 |
| secondary button text (secondary-foreground on secondary) | 14.3 | 13.1 | 4.5 |
| helper text (muted-foreground on background) | 6.8 | 8.9 | 4.5 |
| helper text on muted (muted-foreground on muted) | 6.1 | 7.3 | 4.5 |
| hover and selected text (accent-foreground on accent) | 8.2 | 10.0 | 4.5 |
| error text and delete button (destructive on background) | 6.2 | 6.6 | 4.5 |
| focus outline (ring on background) | 5.0 | 8.0 | 3 |

## Zwel Mhan Htet
Use the web-kit warm-friendly palette unchanged. The owner chose a balanced two-column lesson grid, collapsing below 768px. Center content within 1120px with gutters of 16, 32 and 48px. Space steps are 4, 8, 12, 16, 24, 32, 48 and 64px. Cards use a 16px radius and a single diffuse shadow. Use pills for actions and a visible focus ring.
Use 16, 18, 24, 36 and 64px at weights 400 and 700. Padauk uses 94% scale, line height 1.7 and its available bold face for headings. Keep Myanmar spacing natural.
One primary action per screen. Use cards for lessons, a labeled input for a short prompt, inline feedback for errors and plain text for empty and loading states. No modal or table for reading tasks. Write as a friendly teacher. Use “Try a lesson” and “သင်ခန်းစာ စမ်းကြည့်မယ်”.
