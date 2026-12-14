import en from "@/messages/en.json";
import my from "@/messages/my.json";
import { NextIntlClientProvider } from "@/components/provider";
import { Theme, Prompt, OpenExample, LegacyLinks } from "@/components/controls";
import { Card } from "@/components/ui/card";
import {
  Sparkles,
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
        <header className="wrap flex justify-between gap-2 items-center py-6 border-b border-border">
          <a
            className="flex items-center gap-2 font-bold md:text-lg"
            href={home}
          >
            <Sparkles className="text-primary shrink-0" />
            {t.brand}
          </a>
          <nav className="site-nav flex font-bold">
            {pages.map((key) => (
              <a
                key={key}
                aria-current={key === page ? "page" : undefined}
                href={home + path(key)}
              >
                {t[key]}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a
              lang={other}
              className="inline-flex items-center gap-2 min-h-12 px-2 font-bold"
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
                    <a className="pill" href={home + "lessons/"}>
                      {t.action}
                      <ArrowRight size={18} />
                    </a>
                    <a className="pill alt" href={home + "contact/"}>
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
              <section className="bg-secondary py-12">
                <div className="wrap">
                  <h2>{t.heading}</h2>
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
