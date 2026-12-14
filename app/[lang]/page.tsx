import en from "@/messages/en.json";
import my from "@/messages/my.json";
import { NextIntlClientProvider } from "@/components/provider";
import { Theme, Prompt } from "@/components/controls";
import { Card } from "@/components/ui/card";
import {
  Sparkles,
  ArrowDown,
  ArrowUpRight,
  ImageIcon,
  TextCursorInput,
  Languages,
} from "lucide-react";
import Image from "next/image";
type Props = { params: Promise<{ lang: string }> };
const base = "https://zwel-mhan-htet-portfolio.vercel.app";
export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  const t = lang === "my" ? my : en;
  return {
    title: t.brand + " • " + t.role,
    description: t.bio,
    alternates: {
      canonical: base + "/" + lang + "/",
      languages: { en: base + "/en/", my: base + "/my/" },
    },
    openGraph: { images: [base + "/teacher.jpg"] },
  };
}
export default async function Page({ params }: Props) {
  const { lang } = await params;
  const t = lang === "my" ? my : en;
  const other = lang === "my" ? "en" : "my";
  return (
    <NextIntlClientProvider locale={lang} messages={t} timeZone="UTC">
      <header className="wrap flex justify-between gap-2 items-center py-6 border-b border-border">
        <a
          className="flex items-center gap-2 font-bold md:text-lg"
          href="#home"
        >
          <Sparkles className="text-primary shrink-0" />
          {t.brand}
        </a>
        <nav className="hidden md:flex gap-8 font-bold">
          <a href="#lessons">{t.lessons}</a>
          <a href="#about">{t.about}</a>
          <a href="#contact">{t.contact}</a>
        </nav>
        <div className="flex items-center gap-2">
          <a
            lang={other}
            className="inline-flex items-center gap-2 min-h-12 px-2 font-bold"
            href={"/" + other + "/"}
          >
            <Languages size={18} />
            {t.language}
          </a>
          <Theme />
        </div>
      </header>
      <main id="home" lang={lang}>
        <section className="wrap grid items-center md:grid-cols-2 gap-8 py-12 md:py-16">
          <div className="space-y-6">
            <strong className="inline-flex items-center gap-2 text-primary">
              <span className="w-8 h-1 bg-primary" />
              {t.role}
            </strong>
            <h1>
              {t.title}
              <span className="text-primary">.</span>
            </h1>
            <p className="text-lg text-muted-foreground">{t.bio}</p>
            <div className="flex flex-wrap gap-4">
              <a className="pill" href="#lessons">
                {t.action}
                <ArrowDown size={18} />
              </a>
              <a className="pill alt" href="#contact">
                {t.contact}
                <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
          <figure className="portrait">
            <Image
              src="/teacher.jpg"
              alt={t.portrait}
              width={720}
              height={720}
              priority
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 90 90"
              className="absolute top-4 right-0 w-1/5 text-primary"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            >
              <path d="M12 50L25 9M27 60L65 24M39 74L81 65" />
            </svg>
            <figcaption>{t.brand}</figcaption>
          </figure>
        </section>
        <section id="lessons" className="bg-secondary py-16">
          <div className="wrap">
            <h2>{t.heading}</h2>
            <div className="grid md:grid-cols-2 gap-6 mt-8 items-start">
              {[false, true].map((image) => (
                <Card key={String(image)}>
                  <div className="flex justify-between items-center mb-6 text-primary">
                    <span className="rounded-2xl bg-accent p-3 text-accent-foreground">
                      {image ? <ImageIcon /> : <TextCursorInput />}
                    </span>
                    <strong>{image ? "02" : "01"}</strong>
                  </div>
                  <h3>{image ? t.image : t.lesson}</h3>
                  <p className="my-4 text-muted-foreground">
                    {image ? t.describe : t.prompt}
                  </p>
                  <details>
                    <summary>{image ? t.sample : t.build}</summary>
                    {image ? <blockquote>{t.tea}</blockquote> : <Prompt />}
                  </details>
                </Card>
              ))}
            </div>
          </div>
        </section>
        <section
          id="about"
          className="wrap grid md:grid-cols-3 items-center py-16 gap-8"
        >
          <Image
            src="/profile.jpg"
            width={320}
            height={320}
            alt={t.brand}
            className="rounded-2xl mx-auto"
            loading="lazy"
          />
          <div className="md:col-span-2 space-y-4">
            <strong className="text-primary">{t.about}</strong>
            <h2>{t.brand}</h2>
            <p className="text-lg text-muted-foreground">{t.story}</p>
          </div>
        </section>
      </main>
      <footer id="contact" className="bg-muted py-16">
        <div className="wrap flex flex-wrap items-center gap-4">
          <h2 className="mr-auto">{t.contact}</h2>
          <a
            className="pill alt"
            href="https://www.facebook.com/ZwelMhanHtetAI"
          >
            {t.follow}
            <ArrowUpRight size={18} />
          </a>
          <a
            className="pill"
            href="https://www.facebook.com/ZwelMhanHtet.Ai.Service"
          >
            {t.service}
            <ArrowUpRight size={18} />
          </a>
        </div>
      </footer>
    </NextIntlClientProvider>
  );
}
