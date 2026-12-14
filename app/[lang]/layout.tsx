import Shell from "../shell";
import { notFound } from "next/navigation";
export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "my" }];
}
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "my") notFound();
  return <Shell lang={lang}>{children}</Shell>;
}
