import { getLocale } from "next-intl/server";
import { ButtonLink } from "@/components/ui/Button";
import { getContent } from "@/lib/content";

export default async function NotFound() {
  const c = getContent(await getLocale());
  return (
    <section className="section-y">
      <div className="container-page max-w-xl text-center">
        <p className="eyebrow">404</p>
        <h1 className="text-h2 mt-3">{c.notFound.h1}</h1>
        <p className="mt-3 text-muted">{c.notFound.text}</p>
        <ButtonLink href="/imprimantes-3d" className="mt-8">{c.notFound.cta}</ButtonLink>
      </div>
    </section>
  );
}
