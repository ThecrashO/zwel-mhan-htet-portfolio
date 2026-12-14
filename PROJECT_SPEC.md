# Zwel Mhan Htet
Last synced with code e1c9c36 on 2026-12-14
## Audience and goal
Beginners discover Zwel's AI teaching, try sample prompts and contact him through Facebook.
## Live behavior
FR-1 Visitors can see the educator portrait and biography.
FR-2 Visitors can select a prompt topic or expand an image prompt example.
FR-3 Both supplied Facebook pages are reachable from the contact section.
No accounts, database, payments, submitted forms or required environment variables. Content is static. The production host is Vercel.
## Decisions
2026-12-14 The owner requested AI-only positioning. Language options describe the interface only. The owner selected Warm & Friendly with a balanced lesson grid for the web-kit rebuild.

FR-4 Visitors can switch between English and Burmese pages and toggle light and dark modes. The theme follows the device until changed. The static Next.js export uses local fonts and photos.

FR-5 Each locale has distinct Home, Lessons, About and Contact pages. The language selector preserves the page. Home lesson links open the selected example. Existing localized home bookmarks with #lessons, #about or #contact redirect to the matching page.
2026-12-14 The owner requested the original blue design again. It supersedes Warm & Friendly and retains all localized routes, interactive lessons and dark mode.
FR-6 The compact header keeps theme and language visible. Navigation collapses into a full-width overlay list toggled by a hamburger button through 980px and closes on selection, Escape or outside interaction.
