import Head from "next/head";
import { CSSProperties, useEffect, useRef, useState } from "react";
import {
  Flame,
  Globe2,
  Menu,
  RotateCcw,
  ShoppingBag,
  Check,
} from "lucide-react";
import { gsap } from "gsap";
import {
  brands,
  contact,
  extras,
  keyFor,
  menu,
  options,
  product,
  standard,
  Kind,
  Lang,
  Selection,
} from "../data/menu";
import { Context, Arrow, BeanLogo, Signature, Modal } from "./ui";
import Coffee from "./Coffee";
import Pizza from "./Pizza";
import Panels from "./Panels";

function valid(kind: Kind, s: Selection) {
  return (
    s &&
    product(kind, s.id) &&
    Number.isSafeInteger(s.qty) &&
    s.qty > 0 &&
    Number.isInteger(s.option) &&
    !!options[kind][s.option] &&
    Array.isArray(s.extras) &&
    s.extras.every(
      (i) => kind === "pizza" && Number.isInteger(i) && !!extras[i],
    )
  );
}
export type Props = { kind: Kind; lang: Lang; reel: boolean; origin: string };
export default function Showcase({ kind, lang, reel, origin }: Props) {
  const brand = brands[kind],
    coffee = kind === "coffee",
    other = coffee ? "pizza" : "coffee";
  const t = (ar: string, en: string) => (lang === "en" ? en : ar);
  const [cart, setCart] = useState<Selection[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [selected, setSelected] = useState(standard(menu[kind][0].id));
  const [toast, setToast] = useState("");
  const [reduced, setReduced] = useState(false);
  const [playing, setPlaying] = useState(reel);
  const [run, setRun] = useState(0);
  const [tone, setTone] = useState(false);
  const [solid, setSolid] = useState(false);
  const wheel = useRef<((index: number) => void) | null>(null);
  const key = "ula.cart." + kind;
  const count = cart.reduce((a, b) => a + b.qty, 0);
  const theme = Object.fromEntries(
    Object.entries(brand.colors).map(([k, v]) => ["--" + k, v]),
  ) as CSSProperties;
  const title = brand.name[lang] + " | " + brand.title[lang] + " · Ula.Code";
  const url = origin + "/" + kind + "?lang=" + lang;
  const timer = useRef(0);
  function detail(id: string) {
    setSelected(standard(id));
    setModal("detail");
  }
  function add(s: Selection) {
    setCart((prev) =>
      prev.some((p) => keyFor(p) === keyFor(s))
        ? prev.map((p) =>
            keyFor(p) === keyFor(s) ? { ...p, qty: p.qty + s.qty } : p,
          )
        : [...prev, s],
    );
    setModal(null);
    setToast(
      product(kind, s.id).name[lang] + t(" انضافت للسلة", " added to bag"),
    );
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(""), 2000);
  }
  function reset() {
    setModal(null);
    setToast("");
    wheel.current?.(0);
    window.scrollTo({ top: 0, behavior: "instant" });
    if (reel) {
      setCart([]);
      setPlaying(true);
      setRun((x) => x + 1);
    }
  }
  useEffect(() => {
    if (!reel)
      try {
        const arr = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(arr)) setCart(arr.filter((s) => valid(kind, s)));
      } catch {}
    setLoaded(true);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      setReduced(motion.matches);
    }
    function scroll() {
      setSolid(
        window.scrollY >
          (coffee && !motion.matches
            ? document.getElementById("story")!.offsetHeight -
              document.querySelector(".stage")!.clientHeight +
              5
            : 30),
      );
    }
    update();
    scroll();
    motion.addEventListener("change", update);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      motion.removeEventListener("change", update);
      window.removeEventListener("scroll", scroll);
      clearTimeout(timer.current);
    };
  }, [kind, key, reel, coffee]);
  useEffect(() => {
    if (loaded && !reel)
      try {
        localStorage.setItem(key, JSON.stringify(cart));
      } catch {}
  }, [loaded, reel, cart, key]);
  useEffect(() => {
    if (!reel || !loaded || !playing) return;
    if (reduced && run === 0) {
      setPlaying(false);
      return;
    }
    const timeline = gsap.timeline({
      paused: true,
      onComplete: () => setPlaying(false),
    });
    function stop() {
      timeline.kill();
      setPlaying(false);
    }
    const events = ["pointerdown", "keydown", "wheel", "touchstart"];
    let ready = false;
    const visibility = () => {
      if (document.hidden) timeline.pause();
      else if (ready) timeline.resume();
    };
    document.addEventListener("visibilitychange", visibility);
    events.forEach((e) =>
      window.addEventListener(e, stop, { capture: true, passive: true }),
    );
    const scroll = (to: () => number, duration: number, at: number) => {
      const start = { v: 0 };
      timeline.to(
        { y: 0 },
        {
          y: 1,
          duration,
          ease: coffee ? "none" : "power2.inOut",
          onStart: () => {
            start.v = window.scrollY;
          },
          onUpdate: function () {
            window.scrollTo({
              top: start.v + (to() - start.v) * this.ratio,
              behavior: "instant",
            });
          },
        },
        at,
      );
    };
    if (coffee) {
      scroll(
        () => {
          const el = document.getElementById("story")!;
          return el.offsetHeight - el.querySelector("section")!.clientHeight;
        },
        8,
        0,
      );
    } else {
      for (let i = 1; i <= 5; i++)
        timeline.call(() => wheel.current?.(i), [], i * 0.64);
      timeline.call(() => detail("burrata"), [], 3.94);
      timeline.call(() => add(standard("burrata")), [], 5.12);
      timeline.call(() => setModal("cart"), [], 5.64);
      timeline.call(
        () => setCart((old) => old.map((s) => ({ ...s, qty: 2 }))),
        [],
        6.25,
      );
      timeline.call(
        () => {
          setCart([]);
          setModal("done");
        },
        [],
        7.05,
      );
      timeline.call(() => setModal(null), [], 8.13);
      scroll(() => document.getElementById("oven")!.offsetTop - 74, 0.62, 8.18);
      scroll(
        () => document.getElementById("reserve")!.offsetTop - 76,
        0.72,
        9.45,
      );
      timeline.call(() => {}, [], 10.7);
    }
    let active = true;
    Promise.all([
      document.fonts.ready,
      ...Array.from(
        document.querySelectorAll<HTMLImageElement>(
          'main img:not([loading="lazy"])',
        ),
      ).map((im) => im.decode().catch(() => {})),
    ]).then(() => {
      ready = true;
      if (active && !document.hidden) timeline.play();
    });
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", visibility);
      events.forEach((e) => window.removeEventListener(e, stop, true));
      timeline.kill();
    };
    // A reel is a single isolated run. State changes during playback must not restart it.
  }, [loaded, playing, reel, run, reduced, coffee]);
  const links = coffee
    ? [
        [t("رحلة القهوة", "Our ritual"), "story"],
        [t("المتجر", "Shop"), "menu"],
      ]
    : [
        [t("فرننا", "Our oven"), "oven"],
        [t("المنيو", "Menu"), "menu"],
        [t("احجز طاولة", "Book a table"), "reserve"],
      ];
  const nav = links.map(([label, id]) => (
    <a key={id} href={"#" + id} onClick={() => setModal(null)}>
      {label}
    </a>
  ));
  return (
    <Context.Provider value={{ kind, lang, t, setModal, add, detail, reduced }}>
      <Head>
        <title>{title}</title>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <meta name="theme-color" content={brand.colors.surface} />
        <meta property="og:title" content={title} />
        <meta property="og:type" content="website" />
        <meta
          name="description"
          content={brand.title[lang] + " · " + brand.name[lang] + " · Ula.Code"}
        />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={origin + brand.preview} />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="icon" href="/icon.svg" />
        <link rel="preload" as="image" href={brand.hero} />
        {!coffee && (
          <link rel="preload" as="image" href={menu.pizza[0].photo} />
        )}
      </Head>
      <div className={kind} style={theme} data-playing={playing}>
        <header
          className={
            (solid ? "solid " : "") + (coffee && tone && !solid ? "light" : "")
          }
        >
          <a
            className="brand"
            href="#top"
            aria-label={brand.name.ar + " | " + brand.name.en}
          >
            {coffee ? (
              <BeanLogo />
            ) : (
              <Flame className="fire" fill="currentColor" />
            )}
            <b dir="ltr">{brand.name.en}</b>
            <i />
            <strong>{brand.name.ar}</strong>
          </a>
          <nav>{nav}</nav>
          <a className="switch" href={"/" + other + "?lang=" + lang}>
            {coffee
              ? t("جرّب البيتزا", "Try pizza")
              : t("جرّب القهوة", "Try coffee")}
            <Arrow diagonal size={17} />
          </a>
          <div className="tools">
            <a
              className="lang"
              href={"?lang=" + t("en", "ar") + (reel ? "&mode=reel" : "")}
              hrefLang={t("en", "ar")}
              aria-label={t("English", "العربية")}
            >
              <Globe2 size={18} />
              <span>{t("English", "العربية")}</span>
              <small>{t("EN", "ع")}</small>
            </a>
            <button
              className="bag"
              onClick={() => setModal("cart")}
              aria-label={t("السلة", "Bag") + " " + count}
            >
              <ShoppingBag size={23} />
              <b>{count}</b>
            </button>
            <button
              className="hamburger"
              onClick={() => setModal("navigation")}
              aria-label={t("التنقل", "Navigation")}
            >
              <Menu size={23} />
            </button>
          </div>
        </header>
        <main id="top">
          {coffee ? <Coffee setTone={setTone} /> : <Pizza wheel={wheel} />}
        </main>
        <footer>
          <Signature />
          <button className="primary" onClick={() => setModal("share")}>
            {contact.action[lang]}
            <Arrow diagonal />
          </button>
        </footer>
        <div
          className={"toast" + (toast && !modal ? " visible" : "")}
          role="status"
        >
          {toast && (
            <>
              <Check size={18} />
              {toast}
            </>
          )}
        </div>
        {reel && !playing && (
          <button
            className="replay"
            onClick={reset}
            aria-label={t("إعادة العرض", "Replay")}
          >
            <RotateCcw size={20} />
          </button>
        )}
        {modal && (
          <Panels
            {...{
              modal,
              cart,
              setCart,
              selected,
              setSelected,
              nav,
              url,
              reset,
            }}
          />
        )}
      </div>
    </Context.Provider>
  );
}
