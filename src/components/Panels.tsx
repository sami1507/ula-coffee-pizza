import {
  Dispatch,
  ReactNode,
  SetStateAction,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Link2,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import {
  brands,
  contact,
  extras,
  keyFor,
  options,
  product,
  Selection,
  unit,
} from "../data/menu";
import { Arrow, Money, Quantity, Signature, useUI, Modal } from "./ui";
type Setter<T> = Dispatch<SetStateAction<T>>;
type Props = {
  modal: Modal;
  selected: Selection;
  setSelected: Setter<Selection>;
  cart: Selection[];
  setCart: Setter<Selection[]>;
  url: string;
  nav: ReactNode;
  reset: () => void;
};
export default function Panels(props: Props) {
  const { modal, nav, reset } = props;
  const { setModal, t } = useUI();
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    const trigger = document.activeElement as HTMLElement;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node.showModal();
    return () => {
      node.close();
      document.body.style.overflow = old;
      trigger?.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    ref.current!.scrollTop = 0;
    ref.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [modal]);
  return (
    <dialog
      className={modal!}
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        setModal(null);
      }}
      onClick={(e) => {
        if (e.target === ref.current) setModal(null);
      }}
    >
      <div className="panel">
        <button
          className="close circle"
          aria-label={t("إغلاق", "Close")}
          onClick={() => setModal(null)}
        >
          <X size={21} />
        </button>
        {modal === "navigation" && (
          <>
            <h2 id="modal-title">{t("استكشف", "Explore")}</h2>
            <nav>{nav}</nav>
          </>
        )}
        {modal === "detail" && <Details {...props} />}
        {modal === "cart" && <Cart {...props} />}
        {modal === "done" && (
          <div className="status">
            <span className="seal">
              <Check />
            </span>
            <h2 id="modal-title">
              {t(
                "اكتملت التجربة، لم يُرسل طلب للمطعم",
                "Demo complete. No order was sent to the restaurant.",
              )}
            </h2>
            <button className="primary" onClick={reset}>
              {t("إعادة التجربة", "Start again")}
              <Arrow />
            </button>
          </div>
        )}
        {modal === "share" && <Share url={props.url} />}
      </div>
    </dialog>
  );
}
function Details({ selected: s, setSelected }: Props) {
  const { lang, t, kind, add } = useUI(),
    p = product(kind, s.id),
    pizza = kind === "pizza";
  const update = (changes: Partial<Selection>) =>
    setSelected({ ...s, ...changes });
  return (
    <>
      <div className="feature">
        <img src={p.photo} alt={p.name[lang]} />
        <div>
          <h2 id="modal-title">{p.name[lang]}</h2>
          <p>{p.description[lang]}</p>
          {!pizza && <strong>{t("٢٥٠ غرام", "250 g")}</strong>}
        </div>
      </div>
      {pizza && (
        <div className="recipe">
          <p>{p.ingredients?.[lang]}</p>
          <small>
            {t("مسببات الحساسية حسب الوصفة التجريبية", "Demo recipe allergens")}{" "}
            · {p.allergens?.[lang]}
          </small>
        </div>
      )}
      <fieldset>
        <legend>{pizza ? t("الحجم", "Size") : t("الطحنة", "Grind")}</legend>
        <div className="choices">
          {options[kind].map((o, i) => (
            <label key={i}>
              <input
                type="radio"
                name="option"
                checked={s.option === i}
                onChange={() => update({ option: i })}
              />
              <span>{o.name[lang]}</span>
              {o.price > 0 && <bdi dir="ltr">+{o.price} ₪</bdi>}
            </label>
          ))}
        </div>
      </fieldset>
      {pizza && (
        <fieldset>
          <legend>{t("إضافات اختيارية", "Optional extras")}</legend>
          {extras.map((o, i) => (
            <label className="extra" key={i}>
              <input
                type="checkbox"
                checked={s.extras.includes(i)}
                onChange={(e) =>
                  update({
                    extras: e.target.checked
                      ? [...s.extras, i].sort()
                      : s.extras.filter((j) => j !== i),
                  })
                }
              />
              <span>{o.name[lang]}</span>
              <bdi dir="ltr">+{o.price} ₪</bdi>
            </label>
          ))}
        </fieldset>
      )}
      <div className="purchase">
        <Quantity qty={s.qty} onChange={(qty) => update({ qty })} />
        <button className="primary" onClick={() => add(s)}>
          {pizza
            ? t("أضف للطلب", "Add to order")
            : t("أضف للسلة", "Add to bag")}
          <Money n={s.qty * unit(kind, s)} />
        </button>
      </div>
    </>
  );
}
function Cart({ cart, setCart }: Props) {
  const { lang, t, kind, setModal } = useUI();
  return (
    <>
      <h2 id="modal-title">{t("سلّتك", "Your bag")}</h2>
      {cart.length === 0 ? (
        <div className="status">
          <ShoppingBag size={52} strokeWidth={1.1} />
          <p>{t("السلّة فاضية", "Your bag is empty")}</p>
          <a href="#menu" className="primary" onClick={() => setModal(null)}>
            {t("تصفّح المنتجات", "Explore the menu")} <ChevronDown size={18} />
          </a>
        </div>
      ) : (
        <>
          {cart.map((s, i) => {
            const p = product(kind, s.id);
            return (
              <article className="cart-row" key={keyFor(s)}>
                <img src={p.photo} alt="" />
                <div>
                  <div className="row">
                    <h3>{p.name[lang]}</h3>
                    <Money n={unit(kind, s) * s.qty} />
                  </div>
                  <p>
                    {kind === "coffee" && t("٢٥٠ غ · ", "250 g · ")}
                    {[
                      options[kind][s.option],
                      ...s.extras.map((n) => extras[n]),
                    ]
                      .map((x) => x.name[lang])
                      .join(" · ")}
                  </p>
                  <div className="row">
                    <Quantity
                      qty={s.qty}
                      onChange={(qty) =>
                        setCart(
                          cart.map((it, j) => (i === j ? { ...it, qty } : it)),
                        )
                      }
                    />
                    <button
                      className="circle"
                      aria-label={t("حذف ", "Remove ") + p.name[lang]}
                      onClick={() => setCart(cart.filter((_, j) => j !== i))}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
          <button className="under" onClick={() => setCart([])}>
            {t("تفريغ السلة", "Clear bag")}
          </button>
          <div className="row total">
            {t("المجموع", "Total")}
            <Money
              n={cart.reduce((sum, s) => sum + unit(kind, s) * s.qty, 0)}
            />
          </div>
          <button
            className="primary wide"
            onClick={() => {
              setCart([]);
              setModal("done");
            }}
          >
            {t("تجربة تأكيد الاستلام", "Try pickup confirmation")}
            <Arrow />
          </button>
        </>
      )}
    </>
  );
}
function Share({ url }: { url: string }) {
  const { lang, kind, t } = useUI();
  const [feedback, setFeedback] = useState("");
  const [manual, setManual] = useState("");
  const message = contact.message[kind];
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback(t("تم النسخ", "Copied"));
      setManual("");
    } catch {
      setManual(value);
      setFeedback(
        t("حدّد النص وانسخه يدويًا", "Select the text and copy manually"),
      );
    }
  }
  return (
    <>
      <Signature />
      <h2 id="modal-title">{contact.action[lang]}</h2>
      <p>
        {brands[kind].name[lang]} · {brands[kind].title[lang]}
      </p>
      <div className="share-actions">
        <button className="secondary" onClick={() => copy(url)}>
          <Link2 size={18} />
          {t("انسخ الرابط", "Copy link")}
        </button>
        {contact.whatsapp ? (
          <a
            className="primary"
            target="_blank"
            rel="noopener noreferrer"
            href={
              "https://wa.me/" +
              contact.whatsapp +
              "?text=" +
              encodeURIComponent(message)
            }
          >
            {t("احكي معنا", "Talk to us")} <ArrowUpRight />
          </a>
        ) : (
          <button className="primary" onClick={() => copy(message)}>
            <Copy size={18} />
            {t("انسخ الرسالة", "Copy message")}
          </button>
        )}
      </div>
      <p role="status">{feedback}</p>
      {manual && (
        <textarea
          autoFocus
          readOnly
          dir="auto"
          aria-label={feedback}
          value={manual}
          onFocus={(e) => e.target.select()}
        />
      )}
    </>
  );
}
