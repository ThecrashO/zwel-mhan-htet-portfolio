"use client";
import { useState, useEffect } from "react";
import { NextIntlClientProvider, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Moon, Sun, ArrowDown, Sparkles } from "lucide-react";
import en from "@/messages/en.json";
import my from "@/messages/my.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { colors } from "@/lib/tokens";

export default function Guide() {
  const [burmese, set] = useState(false);
  const lang = burmese ? "my" : "en";
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return (
    <NextIntlClientProvider
      locale={lang}
      messages={burmese ? my : en}
      timeZone="UTC"
    >
      <main lang={lang} className="max-w-6xl mx-auto px-4 md:px-8 py-8">
        <Samples toggle={() => set(!burmese)} />
      </main>
    </NextIntlClientProvider>
  );
}
function Samples({ toggle }: { toggle: () => void }) {
  const t = useTranslations();
  const { resolvedTheme, setTheme } = useTheme();
  const [show, setShow] = useState(false);
  return (
    <>
      <header className="flex flex-wrap justify-between gap-2 items-center pb-6 border-b border-border">
        <strong className="flex gap-2 items-center">
          <Sparkles className="text-primary" />
          {t("brand")}
        </strong>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={toggle}>
            {t("language")}
          </Button>
          <Button
            variant="secondary"
            aria-label={t("theme")}
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <Moon className="dark:hidden" />
            <Sun className="hidden dark:block" />
          </Button>
        </div>
      </header>
      <section className="grid md:grid-cols-2 gap-8 my-12 items-center">
        <div className="space-y-4">
          <strong className="text-primary">{t("role")}</strong>
          <h1>{t("title")}</h1>
          <p className="text-lg text-muted-foreground">{t("intro")}</p>
          <Button onClick={() => document.querySelector("input")?.focus()}>
            {t("action")}
            <ArrowDown />
          </Button>
        </div>
        <Card>
          <h3>{t("lesson")}</h3>
          <label className="block mt-4 mb-2" htmlFor="topic">
            {t("label")}
          </label>
          <Input id="topic" placeholder={t("example")} />
          <Button
            variant="secondary"
            className="mt-4"
            aria-expanded={show}
            onClick={() => setShow(!show)}
          >
            {t("sample")}
          </Button>
          {show && <p className="pt-4">{t("result")}</p>}
        </Card>
      </section>
      <div className="grid md:grid-cols-3 gap-4 mb-8 bg-muted p-4 rounded-2xl">
        <p>{t("empty")}</p>
        <p>{t("loading")}</p>
        <p className="text-destructive">{t("error")}</p>
      </div>
      <h2>{t("palette")}</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6">
        {colors.map((c) => (
          <div key={c} className="break-words">
            <div
              className="h-12 rounded-xl border border-border mb-2"
              style={{ background: "var(--" + c + ")" }}
            />
            {c}
          </div>
        ))}
      </div>
      <h3>{t("space")}</h3>
      <div className="flex flex-wrap gap-4 mt-4">
        {[4, 8, 12, 16, 24, 32, 48, 64].map((n) => (
          <div key={n}>
            <div className="h-4 rounded bg-primary" style={{ width: n }} />
            {n}
          </div>
        ))}
      </div>
    </>
  );
}
