import { Navigation } from "@/components/navigation";
import en from "@/messages/en.json";
import my from "@/messages/my.json";
import { NextIntlClientProvider } from "@/components/provider";
import { Theme, Prompt, OpenExample, LegacyLinks } from "@/components/controls";
import { Card } from "@/components/ui/card";
import {
  ArrowRight,
  ArrowUpRight,
  ImageIcon,
  TextCursorInput,
  Languages,
  MessageCircle,
  Newspaper,
} from "lucide-react";
import Image from "next/image";
type Props = { params: Promise<{ lang: string }> };
const base = "https://zwel-mhan-htet-portfolio.vercel.app";
const pages = ["home", "lessons", "about", "contact"] as const;
type Section = (typeof pages)[number];
const path = (key: Section) => (key === "home" ? "" : key + "/");
export function metadata(page: Section) {
  return async function ({ params }: Props) {
    const suffix = path(page);
    const { lang } = await params;
    const t = lang === "my" ? my : en;
    return {
      title:
        (page === "home" ? "" : t[page] + " • ") + t.brand + " • " + t.role,
      description: {
        home: t.bio,
        lessons: t.introLessons,
        about: t.story,
        contact: t.reach,
      }[page],
      alternates: {
        canonical: base + "/" + lang + "/" + suffix,
        languages: { en: base + "/en/" + suffix, my: base + "/my/" + suffix },
      },
      openGraph: { images: [base + "/teacher.jpg"] },
    };
  };
}
export function portfolio(page: Section) {
  return async function Portfolio({ params }: Props) {
    const home = "/" + (await params).lang + "/";
    const suffix = path(page);
    const { lang } = await params;
    const t = lang === "my" ? my : en;
    const other = lang === "my" ? "en" : "my";
    return (
      <NextIntlClientProvider locale={lang} messages={t} timeZone="UTC">
        <header className="wrap flex justify-between gap-2 items-center py-2 border-b border-border">
          <a
            className="flex items-center gap-2 font-bold md:text-lg"
            href={home}
          >
            <svg
              width="32"
              viewBox="0 0 46 38"
              className="text-primary shrink-0"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M1 2H34L16 28H28L23 36H0L18 10H1ZM38 2H46L33 23H24Z" />
            </svg>
            {t.brand}
          </a>
          <Navigation>
            {pages.map((key) => (
              <a
                key={key}
                aria-current={key === page ? "page" : undefined}
                href={home + path(key)}
              >
                {t[key]}
              </a>
            ))}
          </Navigation>
          <div className="flex items-center gap-2">
            <a
              lang={other}
              className="inline-flex items-center gap-2 min-h-11 px-2 font-bold"
              href={"/" + other + "/" + suffix}
            >
              <Languages size={18} />
              {t.language}
            </a>
            <Theme />
          </div>
        </header>
        <main lang={lang} className="flex-1">
          {page === "home" && <LegacyLinks />}
          {page === "home" && (
            <>
              {" "}
              <section className="blue-hero">
                <Image
                  className="speaker"
                  src="/teacher.jpg"
                  alt={t.portrait}
                  width={720}
                  height={720}
                  priority
                />
                <strong className="eyebrow">{t.role}</strong>
                <h1 lang="en">
                  {en.first}
                  <br />
                  {en.last}
                  <span className="text-primary">.</span>
                  <span className="signature" lang="my">
                    {my.brand}
                  </span>
                </h1>
                <p>{t.hero}</p>
                <div className="flex flex-wrap gap-4 mt-8">
                  <a className="pill" href={home + "lessons/"}>
                    {t.explore}
                    <ArrowRight size={18} />
                  </a>
                  <a className="pill alt" href={home + "about/"}>
                    {t.aboutMe}
                  </a>
                </div>
                <svg aria-hidden="true" viewBox="0 0 160 105" className="art">
                  <path d="M5 63Q78 102 81 40C84 -14 20 54 98 62Q128 64 151 35M122 38L152 33L147 61" />
                </svg>
                <svg
                  aria-hidden="true"
                  className="art rays"
                  viewBox="0 0 65 70"
                >
                  <path d="M6 36L14 6M20 44L52 17M28 58L59 53" />
                </svg>
              </section>
              <section className="py-16">
                <div className="wrap">
                  <strong className="eyebrow">{t.heading}</strong>
                  <h2 className="mt-4">
                    {t.action}
                    <span className="text-primary">.</span>
                  </h2>
                  <div className="grid md:grid-cols-2 gap-6 mt-6">
                    {[t.lesson, t.image].map((name, i) => (
                      <a
                        key={name}
                        className="block"
                        href={home + "lessons/#" + (i ? "image" : "prompt")}
                      >
                        <Card className="flex items-center">
                          <div className="flex items-center gap-4">
                            <span className="text-primary">
                              {i ? <ImageIcon /> : <TextCursorInput />}
                            </span>
                            <h3>{name}</h3>
                            <ArrowRight className="ml-auto shrink-0" />
                          </div>
                        </Card>
                      </a>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}
          {page === "lessons" && (
            <section id="lessons" className="bg-secondary py-16">
              <OpenExample />
              <div className="wrap">
                <h1>{t.heading}</h1>
                <p className="mt-4 text-lg">{t.introLessons}</p>
                <div className="grid md:grid-cols-2 gap-6 mt-8 items-start">
                  {[false, true].map((image) => (
                    <Card key={String(image)}>
                      <div className="flex justify-between items-center mb-6 text-primary">
                        <span className="rounded-2xl bg-accent p-3 text-accent-foreground">
                          {image ? <ImageIcon /> : <TextCursorInput />}
                        </span>
                        <strong>{image ? "02" : "01"}</strong>
                      </div>
                      <h2 className="text-2xl">{image ? t.image : t.lesson}</h2>
                      <p className="my-4 text-muted-foreground">
                        {image ? t.describe : t.prompt}
                      </p>
                      <details id={image ? "image" : "prompt"}>
                        <summary>{image ? t.sample : t.build}</summary>
                        {image ? <blockquote>{t.tea}</blockquote> : <Prompt />}
                      </details>
                    </Card>
                  ))}
                </div>
              </div>
            </section>
          )}
          {page === "about" && (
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
                <h1>{t.brand}</h1>
                <p className="text-lg">{t.bio}</p>
                <h2>{t.method}</h2>
                <p className="text-lg text-muted-foreground">{t.story}</p>
                <p>{t.practice}</p>
                <a href={home + "lessons/"} className="pill">
                  {t.explore}
                  <ArrowRight />
                </a>
              </div>
            </section>
          )}
          {page === "contact" && (
            <section className="wrap py-16">
              <h1>{t.contact}</h1>
              <p className="text-lg mt-4">{t.reach}</p>
              <div className="grid md:grid-cols-2 gap-6 mt-8">
                {[true, false].map((service) => (
                  <Card key={String(service)}>
                    <div className="flex flex-col gap-6 h-full items-start">
                      <span className="text-primary">
                        {service ? (
                          <MessageCircle size={32} />
                        ) : (
                          <Newspaper size={32} />
                        )}
                      </span>
                      <h2>{service ? t.questions : t.updates}</h2>
                      <p className="mb-auto">{service ? t.ask : t.news}</p>
                      <a
                        href={
                          service
                            ? "https://www.facebook.com/ZwelMhanHtet.Ai.Service"
                            : "https://www.facebook.com/ZwelMhanHtetAI"
                        }
                        className={service ? "pill" : "pill alt"}
                      >
                        {service ? t.service : t.follow}
                        <ArrowUpRight className="shrink-0" />
                      </a>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </main>
        <footer className="bg-muted py-8">
          <div className="wrap flex items-center justify-between flex-wrap gap-4">
            <strong>
              {t.brand} · {t.role}
            </strong>
            <a
              className="pill alt"
              href={page === "contact" ? home : home + "contact/"}
            >
              {page === "contact" ? t.home : t.contact}
              <ArrowRight size={18} />
            </a>
          </div>
        </footer>
      </NextIntlClientProvider>
    );
  };
}
