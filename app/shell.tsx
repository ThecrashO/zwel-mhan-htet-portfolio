import localFont from "next/font/local";
import { ThemeProvider } from "next-themes";
import "./globals.css";
const display = localFont({
  src: "../node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2",
  variable: "--display",
});
const body = localFont({
  src: "../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  variable: "--body",
});
const padauk = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/padauk/files/padauk-myanmar-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/padauk/files/padauk-myanmar-700-normal.woff2",
      weight: "700",
    },
  ],
  variable: "--padauk",
});
export default function Shell({
  children,
  lang = "en",
}: {
  children: React.ReactNode;
  lang?: string;
}) {
  return (
    <html
      lang={lang}
      suppressHydrationWarning
      className={[display.variable, body.variable, padauk.variable].join(" ")}
    >
      <body>
        <ThemeProvider attribute="class" defaultTheme="system">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
