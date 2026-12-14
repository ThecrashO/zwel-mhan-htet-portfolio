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
        <header className="wrap site-header">
          <a className="brand-link" href={home}>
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
          <div className="header-controls">
            <a
              lang={other}
              className="language-link"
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
              <section className="blue-hero">
                <div className="wrap hero-layout">
                  <div className="hero-copy">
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
                    <div className="hero-actions">
                      <a className="pill" href={home + "lessons/"}>
                        {t.explore}
                        <ArrowRight size={18} />
                      </a>
                      <a className="pill alt" href={home + "about/"}>
                        {t.aboutMe}
                      </a>
                    </div>
                  </div>
                  <div className="hero-visual">
                    <Image
                      className="speaker"
                      src="/teacher.jpg"
                      alt={t.portrait}
                      width={720}
                      height={720}
                      sizes="(max-width: 767px) 100vw, 50vw"
                      priority
                    />
                  </div>
                </div>
              </section>
              <section className="page-section">
                <div className="wrap">
                  <strong className="eyebrow">{t.heading}</strong>
                  <h2 className="mt-4">
                    {t.action}
                    <span className="text-primary">.</span>
                  </h2>
                  <div className="card-grid mt-8">
                    {[t.lesson, t.image].map((name, i) => (
                      <a
                        key={name}
                        className="lesson-link"
                        href={home + "lessons/#" + (i ? "image" : "prompt")}
                      >
                        <Card className="flex items-center">
                          <div className="flex items-center gap-4 w-full min-w-0">
                            <span className="text-primary shrink-0">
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
            <section id="lessons" className="bg-secondary page-section">
              <OpenExample />
              <div className="wrap">
                <div className="page-intro">
                  <h1>{t.heading}</h1>
                  <p className="mt-4">{t.introLessons}</p>
                </div>
                <div className="card-grid mt-8">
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
            <section id="about" className="wrap about-layout page-section">
              <Image
                src="/profile.jpg"
                width={320}
                height={320}
                alt={t.brand}
                className="about-portrait"
                sizes="(max-width: 767px) 320px, 33vw"
                loading="lazy"
              />
              <div className="about-copy space-y-4">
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
            <section className="wrap page-section">
              <div className="page-intro">
                <h1>{t.contact}</h1>
                <p className="mt-4">{t.reach}</p>
              </div>
              <div className="card-grid mt-8">
                {[true, false].map((service) => (
                  <Card key={String(service)}>
                    <div className="contact-card">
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
        <footer className="site-footer">
          <div className="wrap footer-layout">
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
