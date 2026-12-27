import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { PillButton } from "@/components/ui/pill";

interface ContactSuccessProps {
  titleId: string;
  onClose: () => void;
}

export function ContactSuccess({ titleId, onClose }: ContactSuccessProps) {
  const t = useTranslations("ContactModal");
  return (
    <div className="modal-success py-8" role="status">
      <span className="flex h-11 w-11 items-center justify-center rounded-md border border-lapis-bright text-lapis-bright">
        <Check className="modal-check h-5 w-5" aria-hidden="true" />
      </span>
      <h2 id={titleId} className="mt-6 text-3xl display">
        {t("successTitle")}
      </h2>
      <p className="mt-3 max-w-sm text-paper/70">{t("successDesc")}</p>
      <PillButton surface="dark" variant="outline" onClick={onClose} className="mt-8">
        {t("close")}
      </PillButton>
    </div>
  );
}
