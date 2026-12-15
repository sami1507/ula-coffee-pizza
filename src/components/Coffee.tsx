import {
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  CSSProperties,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { ArrowDown, Mouse, Plus } from "lucide-react";
import { brands, story, visuals, menu } from "../data/menu";
import { Arrow, Money, Signature, useUI } from "./ui";

const ramp = (x: number, a: number, b: number) =>
  Math.min(1, Math.max(0, (x - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);
const smooth = (x: number, a: number, b: number) => ease(ramp(x, a, b));
const move = (x: string, y: string, angle = 0, scale = 1) =>
  "translate3d(" +
  x +
  "," +
  y +
  ",0) rotate(" +
  angle +
  "deg) scale(" +
  scale +
  ")";
const random = (n: number) =>
  Math.round((Math.abs(Math.sin(419 * n + 5) * 248.6) % 1) * 10000) / 10000;
const grain = Array.from({ length: 26 }, (_, i) => ({
  idx: i,
  offset: random(i + 2),
  width: 4 + random(i) * 4,
  spin: i % 2 ? 310 : -480,
}));
// Positions relative to the grinder. The first items are out-of-focus foreground beans.
const scattered = [
  [-35, 26, 17, 26, 3.2],
  [127, 79, 13, 129, 1.7],
  [119, 16, 8, -34, 0],
  [-10, 65, 9, 62, 0],
  [106, 53, 6, 44, 0.6],
  [-23, 5, 10, -65, 0.8],
  [8, 28, 6, 38, 0],
  [140, -10, 11, 65, 2],
  [100, 100, 7, 14, 0],
  [92, 102, 7, 85, 0],
  [84, 101, 6, 63, 0],
  [114, 99, 6, 74, 0],
  [9, 101, 7, 9, 0],
  [-2, 100, 8, -52, 0],
  [-9, 99, 6, 50, 0],
  [-12, 103, 7, 104, 0],
  [17, 102, 5, 85, 0],
  [-23, 101, 5, -14, 0],
  [64, 103, 6, -24, 0],
  [76, 104, 6, 70, 0],
];
function Grinder({ p, lift }: { p: number; lift: number }) {
  const { t, lang } = useUI();
  return (
    <div
      className="mill"
      aria-hidden={p > 0.26}
      style={{
        transform: move(
          -50 - 18 * smooth(p, 0.095, 0.154) + "%",
          -95 * lift + "cqh",
        ),
        visibility: p > 0.289 ? "hidden" : "visible",
      }}
    >
      <div
        className="base-shadow"
        style={{ opacity: 1 - smooth(p, 0.09, 0.17) }}
      />
      <div className="rain" aria-hidden="true">
        {grain.map(({ idx: i, offset, width, spin }) => {
          const q = (i / grain.length + 1.9 * p) % 1;
          const y = q * (0.64 + 0.36 * q);
          return (
            <img
              key={i}
              alt=""
              src={visuals.beans[i % 6]}
              style={{
                width: width + "%",
                left: (offset - 0.5) * (63 - 16 * y) + 50 + "%",
                top: y * 125 - 12 + "%",
                opacity: 1 - smooth(y, 0.93, 1),
                transform: move("-50%", "-50%", offset * 360 + spin * p * 3),
              }}
            />
          );
        })}
      </div>
      <img
        className="machine"
        alt={t("مطحنة قهوة بوعاء زجاجي", "Coffee grinder with a glass hopper")}
        fetchPriority="high"
        src={brands.coffee.hero}
      />
      {scattered.map(([x, y, w, r, blur], i) => {
        const floor = i >= 8;
        return (
          <img
            alt=""
            className={floor ? "resting" : "floating"}
            key={i}
            src={visuals.beans[[2, 5, 0, 1, 4, 2][i % 6]]}
            style={{
              left: (lang === "en" && i === 0 ? -8 : x) + "%",
              top: (lang === "en" && i === 0 ? 14 : y) + "%",
              width: w + "%",
              filter: blur ? "blur(" + blur + "px)" : undefined,
              opacity: 1 - smooth(p, 0.09, 0.17),
              transform: move(
                "-50%",
                floor
                  ? "-95%"
                  : "calc(-50% + " + p * (i % 2 ? 94 : 132) + "cqh)",
                r + (floor ? 0 : p * 610),
              ),
            }}
          />
        );
      })}
    </div>
  );
}
const Steam = () => (
  <svg className="steam" viewBox="0 0 200 180" fill="none" aria-hidden>
    {[0, 1, 2].map((i) => (
      <path
        key={i}
        transform={"translate(" + i * 40 + " 0)"}
        d="M53 184 C 115 132 3 95 50 54 S 42 13 58 -25"
        stroke="white"
        strokeWidth={i === 1 ? 15 : 9}
      />
    ))}
  </svg>
);
// Draw a stream of falling particles on the same progress clock as the spout.
function Grounds({
  p,
  lift,
  drop,
  flow,
}: {
  p: number;
  lift: number;
  drop: number;
  flow: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el || !flow) return;
    const ctx = el.getContext("2d")!;
    const w = el.width,
      h = el.height;
    ctx.clearRect(0, 0, w, h);
    let seed = 567;
    const rand = () => (seed = Math.imul(16807, seed) >>> 0) / 4294967296;
    const colors = [
      "#2d1106",
      "#401604",
      "#6e3716",
      "#361806",
      "#1c0d06",
      "#8b5327",
    ];
    for (let n = 0; n < 5100; n++) {
      const age = (rand() + p * 5) % 1;
      const y = age * (0.61 + 0.39 * age);
      const drift = (rand() + rand() + rand() - 1.5) * (0.12 + y * 0.14);
      const size = 0.9 + rand() * 2.7;
      ctx.fillStyle = colors[n % colors.length];
      ctx.fillRect((0.5 + drift) * w, y * h, size, size * (1 + age));
    }
  }, [p, flow]);
  return (
    <canvas
      ref={canvas}
      width="110"
      height="1100"
      aria-hidden
      className="grounds"
      style={{
        opacity: flow,
        top: "calc(86cqh - var(--mh) * .318 - " + 95 * lift + "cqh)",
        height:
          "calc(" +
          (drop + 95 * lift) +
          "cqh + var(--mh) * .318 - .88 * var(--bh))",
      }}
    />
  );
}
function Brewer({
  p,
  lift,
  compact,
}: {
  p: number;
  lift: number;
  compact: boolean;
}) {
  const { t } = useUI();
  const entry = smooth(p, 0.265, 0.37) * (1 - smooth(p, 0.566, 0.63)),
    pour = smooth(p, 0.365, 0.403) * (1 - smooth(p, 0.55, 0.59));
  const level = smooth(p, 0.39, 0.585);
  const flow = smooth(p, 0.149, 0.17) * (1 - smooth(p, 0.248, 0.28));
  const drop = (compact ? 155 : 71) * (1 - smooth(p, 0.119, 0.243));
  return (
    <>
      <div
        className="server"
        aria-hidden={p < 0.16 || p > 0.67}
        style={{
          transform: move("-47.4%", drop + "cqh"),
          opacity: 1 - smooth(p, 0.628, 0.673),
        }}
      >
        <div className="base-shadow" />
        <img
          fetchPriority="low"
          alt={t("قطّارة وإبريق زجاجي", "Glass dripper and server")}
          src={visuals.brewer}
        />
        <svg className="liquid" viewBox="0 0 320 350" aria-hidden>
          <defs>
            <clipPath id="carafe">
              <path d="M89 197Q83 219 58 267C39 316 65 340 147 341C228 342 263 326 239 265L211 197Z" />
            </clipPath>
            <linearGradient id="coffee" x2="1" y2=".05">
              <stop stopColor="#602408" />
              <stop offset=".13" stopColor="#351001" />
              <stop offset=".16" stopColor="#713818" />
              <stop offset=".24" stopColor="#2a0d01" />
              <stop offset=".81" stopColor="#210c05" />
              <stop offset=".94" stopColor="#5a2307" />
              <stop offset="1" stopColor="#b96821" />
            </linearGradient>
          </defs>
          <g clipPath="url(#carafe)">
            <g transform={"translate(0 " + (357 - 115 * level) + ")"}>
              <rect width="320" height="170" fill="url(#coffee)" />
              <ellipse
                cx="150"
                cy="0"
                rx="109"
                ry="12"
                fill="#361308"
                stroke="#d68d40"
                strokeWidth="3"
              />
              <ellipse
                cx="154"
                cy="-3"
                rx="76"
                ry="6"
                fill="none"
                stroke="#975226"
                strokeWidth="1.5"
              />
            </g>
            <path
              opacity={pour}
              stroke="#4a1a02"
              strokeWidth="2"
              d="M150 180v130"
            />
          </g>
        </svg>
        <div style={{ opacity: smooth(p, 0.38, 0.49) }}>
          <Steam />
        </div>
      </div>
      <Grounds {...{ p, lift, flow, drop }} />
      <div
        className="pot"
        aria-hidden
        style={{
          opacity: entry,
          transform: move(-110 * (1 - entry) + "%", "0"),
        }}
      >
        <img
          fetchPriority="low"
          alt=""
          src={visuals.kettle}
          style={{ transform: "rotate(" + (entry * 20 + pour * 11) + "deg)" }}
        />
        <i
          style={{
            transform: "scaleY(" + pour + ")",
            opacity: Math.min(1, pour * 4),
          }}
        />
      </div>
    </>
  );
}
function Cup({ p }: { p: number }) {
  const { lang, t, detail } = useUI();
  return (
    <div className="cup-group">
      <div
        className="cup"
        style={{
          transform: move("-50%", -25 - 25 * smooth(p, 0.645, 0.76) + "%"),
        }}
      >
        <div className="base-shadow" />
        <Steam />
        <img
          src={visuals.cup}
          alt={t("فنجان خزفي", "Ceramic coffee cup")}
          fetchPriority="low"
        />
      </div>
      <div className="orbit">
        {menu.coffee.map((prod, i) => {
          const v = smooth(p, 0.74 + i * 0.027, 0.91 + i * 0.027),
            arc = Math.sin(Math.PI * v);
          return (
            <button
              key={prod.id}
              className={"bean-card c" + i}
              disabled={v < 0.99}
              onClick={() => detail(prod.id)}
              style={{ "--fly": v, "--arc": arc, opacity: v } as CSSProperties}
            >
              <img alt="" src={prod.photo} fetchPriority="low" />
              <span>
                {prod.name[lang]}
                <Money n={prod.price} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
function Copy({ phase, alpha }: { phase: number; alpha: number }) {
  const { t, lang } = useUI(),
    stage = story[phase];
  return (
    <div
      className={"story-copy phase-" + phase}
      style={{
        opacity: alpha,
        transform: "translateY(calc(-50% + " + (1 - alpha) * 23 + "px))",
      }}
      inert={alpha < 0.25}
    >
      <div className="eyebrow">{brands.coffee.title[lang]}</div>
      <h1>
        {stage.title[lang]}
        <i />
      </h1>
      <p>{stage.line[lang]}</p>
      <a className="primary" href="#menu">
        {t("اختار قهوتك", "Choose your coffee")}
        <Arrow size={23} />
      </a>
    </div>
  );
}
const Stage = memo(function Stage({
  p,
  fixedPhase,
}: {
  p: number;
  fixedPhase?: number;
}) {
  const { t, lang } = useUI();
  const [compact, setCompact] = useState(false);
  useLayoutEffect(() => {
    const mq = matchMedia("(max-width:760px),(max-aspect-ratio:1/1)");
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const phase = fixedPhase ?? (p < 0.202 ? 0 : p < 0.675 ? 1 : 2);
  const lift = smooth(p, 0.104, 0.29);
  const fade =
    phase === 0
      ? 1 - smooth(p, 0.148, 0.188)
      : phase === 1
        ? smooth(p, 0.21, 0.246) * (1 - smooth(p, 0.596, 0.645))
        : smooth(p, compact ? 0.666 : 0.678, 0.723);
  const dark = phase === 1;
  const q = ramp(p, 0.6, 0.74);
  const y = compact ? 1.025 - 1.33 * q : 1.04 - 1.52 * q;
  const h = compact ? 0.285 : 0.4;
  // The crest and the clip boundary share the same travel, in viewport fractions.
  const path =
    "M0 " +
    (y + 0.57 * h) +
    " C.17 " +
    (y + 0.78 * h) +
    " .18 " +
    (y + 0.21 * h) +
    " .33 " +
    (y + 0.44 * h) +
    " S.57 " +
    (y + 0.92 * h) +
    " .69 " +
    (y + 0.68 * h) +
    " S.91 " +
    (y + 0.35 * h) +
    " 1 " +
    (y + 0.49 * h) +
    "V2 H0Z";
  const single = fixedPhase !== undefined;
  return (
    <section
      style={{ "--steam-delay": -p * 17 + "s" } as CSSProperties}
      className={
        "stage" + (dark ? " light" : "") + (phase === 2 ? " final" : "")
      }
      data-phase={phase}
      id={single ? "step-" + phase : undefined}
    >
      <div
        className="copper"
        style={{
          transform:
            "translate3d(0," + (105 - 107 * smooth(p, 0.127, 0.24)) + "%,0)",
        }}
      />
      <img
        className="branch"
        alt=""
        src={visuals.branch}
        style={{ opacity: 0.17 * fade }}
      />
      <div className="art">
        {phase < 2 && (
          <div
            aria-hidden
            className="ghost"
            style={{
              opacity: fade,
              transform: move("-50%", -45 - p * 38 + "%"),
            }}
          >
            {story[phase].title.en}
          </div>
        )}
        {(!single || phase === 0) && <Grinder p={p} lift={lift} />}
        {(!single || phase === 1) && (
          <Brewer p={p} lift={lift} compact={compact} />
        )}
      </div>
      {(!single || phase === 2) && (
        <>
          <svg width="0" height="0" aria-hidden>
            <defs>
              <clipPath id="reveal" clipPathUnits="objectBoundingBox">
                <path d={path} />
              </clipPath>
            </defs>
          </svg>
          <div
            className="sip"
            style={{
              visibility: q === 0 ? "hidden" : "visible",
              clipPath: q === 1 ? "none" : "url(#reveal)",
            }}
          >
            <img className="branch" alt="" src={visuals.branch} />
            <div className="art">
              <div className="ghost" aria-hidden>
                SIP
              </div>
              <Cup p={p} />
            </div>
          </div>
          <img
            fetchPriority="low"
            alt=""
            className="wave"
            src={visuals.splash}
            style={{
              visibility: q > 0 && q < 1 ? "visible" : "hidden",
              top: y * 100 + "%",
              height: h * 100 + "%",
              transform: "translateX(" + (-3.8 + q * 3.8) + "%)",
            }}
          />
        </>
      )}
      <Copy phase={phase} alpha={fade} />
      {!single && (
        <>
          <nav
            className="steps"
            style={{ opacity: fade }}
            aria-label={brands.coffee.title[lang]}
          >
            {story.map((s, i) => (
              <button
                key={i}
                aria-current={phase === i ? "step" : undefined}
                aria-label={s.title[lang]}
                onClick={() => go(s.position)}
              >
                <span>0{i + 1}</span>
              </button>
            ))}
          </nav>
          <div className="byline" style={{ opacity: fade }}>
            <Signature />
          </div>
          <button
            style={{ opacity: fade }}
            className="scroll-hint"
            onClick={() =>
              phase === 2
                ? document.getElementById("menu")?.scrollIntoView()
                : go(story[phase + 1].position)
            }
          >
            <Mouse size={21} strokeWidth={1.5} />
            {phase === 2
              ? t("المتجر", "Shop")
              : t("مرّر لتكمل الرحلة", "Scroll to explore")}
            <ArrowDown size={16} />
          </button>
        </>
      )}
    </section>
  );
});
function go(p: number) {
  const el = document.getElementById("story")!;
  window.scrollTo({
    top: (el.offsetHeight - el.firstElementChild!.clientHeight) * p,
    behavior: "smooth",
  });
}
export default function Coffee({ setTone }: { setTone: (v: boolean) => void }) {
  const { t, lang, detail, reduced } = useUI();
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    if (reduced) {
      setTone(false);
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current!;
    const paint = (trigger: ScrollTrigger) => {
      setP(trigger.progress);
      setTone(trigger.progress > 0.217 && trigger.progress < 0.699);
    };
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: () => "+=" + (el.offsetHeight - el.firstElementChild!.clientHeight),
      onUpdate: paint,
      onRefresh: paint,
    });
    paint(trigger);
    return () => trigger.kill();
  }, [reduced, setTone]);
  return (
    <>
      <div id="story" className={reduced ? "linear" : ""} ref={ref}>
        {reduced ? (
          story.map((s, i) => <Stage key={i} fixedPhase={i} p={s.position} />)
        ) : (
          <Stage p={p} />
        )}
      </div>
      <section className="catalog" id="menu">
        <div className="eyebrow">{t("أكياس ٢٥٠ غرام", "250 g bags")}</div>
        <h2>{t("اختار قهوتك", "Choose your coffee")}</h2>
        <div className="catalog-grid">
          {menu.coffee.map((p) => (
            <button className="roast" key={p.id} onClick={() => detail(p.id)}>
              <div>
                <img loading="lazy" alt="" src={p.photo} />
              </div>
              <h3>{p.name[lang]}</h3>
              <p>{p.description[lang]}</p>
              <span className="row">
                <Money n={p.price} />
                <i className="circle">
                  <Plus size={20} />
                </i>
              </span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
