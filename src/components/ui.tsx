import { createContext, useContext } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  Minus,
  Plus,
} from "lucide-react";
import type { Kind, Lang, Selection } from "../data/menu";
export type Modal = "detail" | "cart" | "share" | "done" | "navigation" | null;
export type UI = {
  kind: Kind;
  lang: Lang;
  t: (ar: string, en: string) => string;
  reduced: boolean;
  setModal: (m: Modal) => void;
  detail: (id: string) => void;
  add: (s: Selection) => void;
};
export const Context = createContext<UI>(null!);
export const useUI = () => useContext(Context);
export function Money({ n }: { n: number }) {
  return (
    <bdi className="money" dir="ltr">
      {n} ₪
    </bdi>
  );
}
export function Arrow({ diagonal = false, back = false, size = 21 }) {
  const left = (useUI().lang === "ar") !== back;
  const Icon = diagonal
    ? left
      ? ArrowUpLeft
      : ArrowUpRight
    : left
      ? ArrowLeft
      : ArrowRight;
  return <Icon size={size} strokeWidth={1.7} aria-hidden />;
}
export function Signature() {
  const { t } = useUI();
  return (
    <span className="signature">
      <span>{t("تصميم وتطوير علا", "Design & development by Ula")}</span>
      <b dir="ltr">
        Ula<i>.</i>Code
      </b>
    </span>
  );
}
export function Quantity({
  qty,
  onChange,
}: {
  qty: number;
  onChange: (qty: number) => void;
}) {
  const { t } = useUI();
  return (
    <div className="qty" dir="ltr">
      <button
        type="button"
        aria-label={t("نقص الكمية", "Decrease quantity")}
        disabled={qty === 1}
        onClick={() => onChange(qty - 1)}
      >
        <Minus size={17} />
      </button>
      <output>{qty}</output>
      <button
        type="button"
        aria-label={t("زد الكمية", "Increase quantity")}
        onClick={() => onChange(qty + 1)}
      >
        <Plus size={17} />
      </button>
    </div>
  );
}
export function BeanLogo() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">
      <path d="M39 5C27 0 7 12 5 28c-.7 6 1 10 5 13 13-6 6-28 29-36ZM13 43c12 5 31-8 31-24 0-5-1-9-4-12-17 7-11 28-27 36Z" />
    </svg>
  );
}
