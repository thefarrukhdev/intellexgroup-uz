import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { GirihPattern } from "@/components/girih/girih-pattern";
import { GIRIH_INNER_MIN } from "@/lib/girih";

export default function LocaleNotFound() {
  const t = useTranslations("NotFound");

  return (
    <section
      data-tone="dark"
      className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-ink pb-20 pt-32 text-paper"
    >
      <GirihPattern
        cell={140}
        inner={GIRIH_INNER_MIN}
        className="-z-10 text-paper [mask-image:radial-gradient(ellipse_60%_70%_at_70%_40%,black,transparent)]"
        strokeOpacity={0.18}
      />
      <div className="shell">
        <p className="font-mono text-sm text-lapis-bright">404</p>
        <h1 className="display mt-6 max-w-[14ch] text-[clamp(2.75rem,8vw,7rem)]">{t("title")}</h1>
        <p className="mt-6 max-w-md text-lg text-paper/65">{t("body")}</p>
        <Link
          href="/"
          className="mt-10 inline-flex h-12 items-center rounded-full bg-paper px-6 text-sm font-medium text-ink transition-colors hover:bg-lapis-bright hover:text-paper"
        >
          ← {t("home")}
        </Link>
      </div>
    </section>
  );
}
