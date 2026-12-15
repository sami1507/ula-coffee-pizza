import {
  FormEvent,
  MutableRefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { gsap } from "gsap";
import { Check, Flame, Info, Plus, ShoppingBag } from "lucide-react";
import { brands, hours, menu, standard, visuals } from "../data/menu";
import { Arrow, Money, Signature, useUI } from "./ui";
const items = menu.pizza;
const wrap = (n: number) => ((n % items.length) + items.length) % items.length;
const step = 360 / items.length;
type Wheel = { wheel: MutableRefObject<((index: number) => void) | null> };
export default function Pizza({ wheel }: Wheel) {
  const { lang, t, detail, add, reduced } = useUI();
  // Keep a continuous turn count. Only the data index wraps on the fifth step.
  const [pos, setPos] = useState(0);
  const model = useRef({ angle: 0 });
  const target = useRef(0);
  const ring = useRef<HTMLDivElement>(null);
  const pointer = useRef<{
    x: number;
    y: number;
    id: number;
    start: number;
    axis?: "x" | "y";
  } | null>(null);
  const blockClick = useRef(false);
  const direction = lang === "ar" ? -1 : 1;
  const current = Math.round(pos);
  const active = wrap(current),
    p = items[active];
  const snap = useCallback(
    (n: number) => {
      target.current = n;
      const node = model.current;
      gsap.to(node, {
        angle: n,
        duration: reduced ? 0 : 0.54,
        ease: "power3.out",
        overwrite: true,
        onUpdate: () => setPos(node.angle),
      });
    },
    [reduced],
  );
  useEffect(() => {
    const node = model.current;
    wheel.current = (i) => {
      if (i !== 0) return snap(i);
      gsap.killTweensOf(node);
      node.angle = target.current = 0;
      setPos(0);
    };
    function key(e: KeyboardEvent) {
      if (
        document.querySelector("dialog[open]") ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.target instanceof HTMLInputElement ||
        ring.current!.getBoundingClientRect().bottom < 80
      )
        return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        snap(
          target.current + (e.key === "ArrowRight" ? direction : -direction),
        );
      }
    }
    window.addEventListener("keydown", key);
    return () => {
      wheel.current = null;
      window.removeEventListener("keydown", key);
      gsap.killTweensOf(node);
    };
  }, [direction, snap, wheel]);
  function finish(id: number) {
    const a = pointer.current;
    if (!a || a.id !== id) return;
    pointer.current = null;
    if (a.axis === "x") snap(Math.round(model.current.angle));
  }
  return (
    <>
      <section className="pizzeria">
        <div
          className="turntable"
          ref={ring}
          role="group"
          aria-roledescription={t("عجلة البيتزا", "Pizza carousel")}
          aria-label={t("المنيو", "Menu")}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            blockClick.current = false;
            pointer.current = {
              x: e.clientX,
              y: e.clientY,
              id: e.pointerId,
              start: model.current.angle,
            };
          }}
          onPointerMove={(e) => {
            const a = pointer.current;
            if (!a || e.pointerId !== a.id || a.axis === "y") return;
            const dx = e.clientX - a.x,
              dy = e.clientY - a.y;
            if (!a.axis) {
              if (Math.hypot(dx, dy) < 6) return;
              if (Math.abs(dy) > Math.abs(dx)) {
                a.axis = "y";
                return;
              }
              a.axis = "x";
              blockClick.current = true;
              gsap.killTweensOf(model.current);
              e.currentTarget.setPointerCapture(e.pointerId);
            }
            model.current.angle =
              a.start -
              (direction * dx) /
                Math.min(400, e.currentTarget.clientWidth * 0.54);
            setPos(model.current.angle);
          }}
          onPointerLeave={(e) => {
            if (pointer.current?.axis !== "x") finish(e.pointerId);
          }}
          onPointerUp={(e) => finish(e.pointerId)}
          onPointerCancel={(e) => finish(e.pointerId)}
          onLostPointerCapture={(e) => {
            if (e.currentTarget === e.target) finish(e.pointerId);
          }}
          onClickCapture={(e) => {
            if (blockClick.current && e.detail) {
              e.preventDefault();
              e.stopPropagation();
              blockClick.current = false;
            }
          }}
        >
          <div className="platter" dir="ltr">
            <img
              className="wood"
              src={brands.pizza.hero}
              fetchPriority="high"
              alt=""
              draggable={false}
              style={{
                transform: "rotate(" + -pos * step * direction + "deg)",
              }}
            />
            {items.map((pizza, i) => {
              const angle = (i - pos) * step * direction,
                degrees = (angle * Math.PI) / 180;
              const face = Math.cos(degrees);
              const scale = 0.62 + 0.38 * Math.pow((1 + face) / 2, 5);
              const delta = wrap(i - current + 2) - 2;
              return (
                <button
                  key={pizza.id}
                  tabIndex={i === active ? 0 : -1}
                  aria-hidden={Math.abs(delta) > 1}
                  aria-label={pizza.name[lang]}
                  className={"pie" + (i === active ? " active" : "")}
                  onClick={() => (delta ? snap(current + delta) : detail(p.id))}
                  style={{
                    transform:
                      "translate(-50%,-50%) rotate(" +
                      angle +
                      "deg) translateY(-69%) rotate(" +
                      (-angle + Math.sin(degrees) * 17) +
                      "deg) scale(" +
                      scale +
                      ")",
                    zIndex: Math.round((face + 1) * 20),
                    opacity: Math.max(0, Math.min(1, 2 + face * 3)),
                    filter:
                      "brightness(" +
                      (0.39 + 0.61 * Math.pow((face + 1) / 2, 3)) +
                      ")",
                  }}
                >
                  <img
                    alt=""
                    src={pizza.photo}
                    fetchPriority={i === 0 ? "high" : "low"}
                    draggable={false}
                  />
                </button>
              );
            })}
            <div className="garnish" key={p.id} aria-hidden="true">
              {p.garnish?.map((g, i) => (
                <img
                  alt=""
                  key={i}
                  src={visuals.ingredients[g]}
                  draggable={false}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="pizza-info">
          <div
            aria-live="polite"
            aria-atomic="true"
            className="pizza-text"
            key={p.id}
          >
            <div className="eyebrow">
              <Flame fill="currentColor" size={19} />
              {brands.pizza.title[lang]}
            </div>
            <h1 className={p.name[lang].length > 8 ? "long" : ""}>
              {p.name[lang]}
            </h1>
            <p>{p.description[lang]}</p>
            <div className="ingredients">{p.ingredients?.[lang]}</div>
          </div>
          <div className="pizza-controls">
            <button
              className="primary order"
              onClick={() => add(standard(p.id))}
            >
              <ShoppingBag size={20} />
              {t("أضف للطلب", "Add to order")}
              <Money n={p.price} />
            </button>
            <button className="details-link" onClick={() => detail(p.id)}>
              <Info size={18} />
              {t("التفاصيل والمكونات", "Details & ingredients")}
            </button>
          </div>
          <div className="dial">
            <button
              className="circle prev"
              aria-label={t("السابق", "Previous")}
              onClick={() => snap(target.current - 1)}
            >
              <Arrow back />
            </button>
            <span>
              {lang === "ar"
                ? (active + 1).toLocaleString("ar-EG")
                : active + 1}{" "}
              <small>{t("من ٥", "of 5")}</small>
            </span>
            <button
              className="circle next"
              aria-label={t("التالي", "Next")}
              onClick={() => snap(target.current + 1)}
            >
              <Arrow />
            </button>
          </div>
        </div>
        <div className="byline">
          <Signature />
        </div>
      </section>
      <section id="oven">
        <img
          loading="lazy"
          src={visuals.oven}
          alt={t(
            "بيتزا خارجة من فرن الحطب",
            "Pizza leaving the wood-fired oven",
          )}
        />
        <div>
          <div className="eyebrow">{t("فرننا", "Our oven")}</div>
          <h2>
            {t("عجينة على مهلها،", "Slow dough,")}
            <br />
            {t("ونار على أصولها.", "real fire.")}
          </h2>
        </div>
      </section>
      <section id="menu" className="quick">
        <h2>{t("المنيو", "The menu")}</h2>
        {items.map((p) => (
          <button key={p.id} onClick={() => detail(p.id)}>
            <img src={p.photo} loading="lazy" alt="" />
            <h3>{p.name[lang]}</h3>
            <Money n={p.price} />
            <i className="circle">
              <Plus size={21} />
            </i>
          </button>
        ))}
      </section>
      <Reservation />
    </>
  );
}
function localDate(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function Reservation() {
  const { t } = useUI();
  const [error, setError] = useState(""),
    [success, setSuccess] = useState(false),
    [today, setToday] = useState("");
  useEffect(() => setToday(localDate(new Date())), [success]);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name")).trim(),
      date = String(data.get("date")),
      time = String(data.get("time")),
      guests = Number(data.get("guests"));
    const when = new Date(date + "T" + time);
    if (!/\p{L}/u.test(name) || name.length < 2)
      return setError(
        t(
          "اكتب اسمك بحرفين على الأقل.",
          "Enter at least two characters for your name.",
        ),
      );
    if (!date || date < localDate(new Date()))
      return setError(
        t("اختار اليوم أو تاريخ جاي.", "Choose today or a future date."),
      );
    if (!time || time < hours.open || time > hours.last)
      return setError(
        t("اختار وقت ضمن ساعات الحجز.", "Choose a time within booking hours."),
      );
    if (!Number.isFinite(when.valueOf()) || when <= new Date())
      return setError(
        t("اختار موعد لسه ما مرّ.", "Choose a time in the future."),
      );
    if (!Number.isInteger(guests) || guests < 1 || guests > hours.maxGuests)
      return setError(
        t("عدد الضيوف من ١ إلى ١٢.", "Choose between 1 and 12 guests."),
      );
    e.currentTarget.reset();
    setError("");
    setSuccess(true);
  }
  return (
    <section id="reserve">
      <div>
        <div className="eyebrow">{t("حجز تجريبي", "Demo reservation")}</div>
        <h2>{t("احجز طاولة", "Book a table")}</h2>
        <p>
          {t("يوميًا", "Daily")} ·{" "}
          <bdi dir="ltr">
            {hours.open} – {hours.last}
          </bdi>
        </p>
      </div>
      {success ? (
        <div className="reserved" role="status">
          <Check />
          <h3>
            {t(
              "اكتملت تجربة الحجز. لم يُرسل حجز للمطعم.",
              "Demo complete. No reservation was sent.",
            )}
          </h3>
          <button className="secondary" onClick={() => setSuccess(false)}>
            {t("إعادة التجربة", "Try again")}
          </button>
        </div>
      ) : (
        <form autoComplete="off" noValidate onSubmit={submit}>
          <label>
            {t("الاسم", "Name")}
            <input
              name="name"
              required
              minLength={2}
              maxLength={60}
              placeholder={t("اسمك", "Your name")}
            />
          </label>
          <label>
            {t("التاريخ", "Date")}
            <input dir="ltr" name="date" required type="date" min={today} />
          </label>
          <label>
            {t("الوقت", "Time")}
            <input
              dir="ltr"
              name="time"
              required
              type="time"
              min={hours.open}
              max={hours.last}
            />
          </label>
          <label>
            {t("عدد الضيوف", "Guests")}
            <input
              name="guests"
              required
              type="number"
              min="1"
              max={hours.maxGuests}
              defaultValue="2"
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="primary">
            {t("جرّب الحجز", "Try reservation")}
            <Arrow />
          </button>
        </form>
      )}
    </section>
  );
}
