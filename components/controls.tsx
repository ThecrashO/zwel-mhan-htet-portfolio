"use client";
import { Button } from "./ui/button";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { useState } from "react";
import { useTranslations } from "next-intl";
export function Theme() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations();
  return (
    <Button
      variant="secondary"
      aria-label={t("theme")}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Moon className="dark:hidden" />
      <Sun className="hidden dark:block" />
    </Button>
  );
}
export function Prompt() {
  const t = useTranslations();
  const [index, set] = useState(0);
  return (
    <>
      <label className="block my-4">
        {t("topic")}
        <select
          className="block w-full p-3 mt-2 bg-card rounded-xl border border-muted-foreground"
          value={index}
          onChange={(e) => set(Number(e.target.value))}
        >
          {["one", "two", "three"].map((key, i) => (
            <option key={key} value={i}>
              {t(key)}
            </option>
          ))}
        </select>
      </label>
      <blockquote aria-live="polite">
        {t(["result", "report", "video"][index])}
      </blockquote>
    </>
  );
}
