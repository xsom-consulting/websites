"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { CONTACT_EMAIL } from "@/lib/site-copy";

const CONTACT = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("xSOM Aparté")}`;

/**
 * Les valeurs de la démonstration, inventées à partir d'une graine fixe : elles ont la forme
 * d'une clé et d'un IBAN, n'existent nulle part, et sont identiques côté serveur et navigateur.
 */
function invented(seed: number) {
  let x = seed;
  const next = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const pick = (chars: string, n: number) => Array.from({ length: n }, () => chars[Math.floor(next() * chars.length)]).join("");
  const base62 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const digits = "0123456789";
  const key = ["sk", "live", pick(base62, 20)].join("_");
  const iban = ["FR76", pick(digits, 4), pick(digits, 4), pick(digits, 4), pick(digits, 4), pick(digits, 3)].join(" ");
  return { key, iban };
}
const VALUES = invented(20261204);

type Part = string | { real: string; sub: string };

const COPY = {
  fr: {
    title: ["Expurger, ", "c’est quoi ?"],
    lead: "Retirer d’un message ce qui ne doit pas sortir, juste avant qu’il parte. Faites défiler : voici ce qui se passe à chaque envoi.",
    poste: "Votre poste",
    filter: "Aparté",
    ia: "Assistant d’IA",
    seen: "Ce que voit l’IA",
    out: [
      "Déploie en production avec ",
      { real: VALUES.key, sub: "[clé n°1]" },
      " et prépare le virement vers ",
      { real: VALUES.iban, sub: "[IBAN n°1]" },
    ] as Part[],
    reply: [
      "C’est fait : déployé avec ",
      { real: VALUES.key, sub: "[clé n°1]" },
      ", virement prêt vers ",
      { real: VALUES.iban, sub: "[IBAN n°1]" },
      ".",
    ] as Part[],
    counter: (n: number) => `${n} valeur${n > 1 ? "s" : ""} expurgée${n > 1 ? "s" : ""}`,
    leaked: "Vraies valeurs sorties : 0",
    steps: [
      "Vous écrivez, comme d’habitude.",
      "Aparté expurge, sur votre machine.",
      "L’IA travaille avec des Substituts.",
      "La vraie valeur revient, chez vous seulement.",
    ],
    points: ["Transparent à l’utilisation", "Rien ne passe", "Vos secrets, et les données de vos clients"],
    contact: "Une question, un usage particulier ?",
    action: "Nous contacter",
  },
  en: {
    title: ["Redacting, ", "what is it?"],
    lead: "Removing from a message what must not leave, just before it is sent. Scroll: this is what happens on every send.",
    poste: "Your workstation",
    filter: "Aparté",
    ia: "AI assistant",
    seen: "What the AI sees",
    out: [
      "Deploy to production with ",
      { real: VALUES.key, sub: "[key #1]" },
      " and prepare the transfer to ",
      { real: VALUES.iban, sub: "[IBAN #1]" },
    ] as Part[],
    reply: [
      "Done: deployed with ",
      { real: VALUES.key, sub: "[key #1]" },
      ", transfer ready to ",
      { real: VALUES.iban, sub: "[IBAN #1]" },
      ".",
    ] as Part[],
    counter: (n: number) => `${n} value${n > 1 ? "s" : ""} redacted`,
    leaked: "Real values sent: 0",
    steps: [
      "You write, as usual.",
      "Aparté redacts, on your machine.",
      "The AI works with Substitutes.",
      "The real value comes back, only on your side.",
    ],
    points: ["Transparent in use", "Nothing gets through", "Your secrets, and your clients’ data"],
    contact: "A question, a specific use?",
    action: "Contact us",
  },
} as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const GLYPHS = "█▓▒░#%&@$*+=<>/|0123456789ABCDEF";
const noise = (n: number) => Array.from({ length: n }, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]).join("");

/** Le moment de l'envoi : départ, traversée du filtre, arrivée, puis la réponse au retour. */
const T = { outFrom: 0.08, outTo: 0.42, replyFrom: 0.54, replyTo: 0.86, swap: 0.5, end: 0.86 };

type Point = { x: number; y: number };
type Geometry = { poste: Point; ia: Point; filter: Point };

/** Une phrase dont les valeurs sensibles se brouillent quand elle traverse le filtre. */
function Message({ parts, crossing, restore }: { parts: Part[]; crossing: number; restore: boolean }) {
  let n = 0;
  return (
    <p className="ap-x__text">
      {parts.map((part, i) => {
        if (typeof part === "string") return <span key={i}>{part}</span>;
        const q = clamp((crossing - n++ * 0.18) / 0.55);
        const from = restore ? part.sub : part.real;
        const to = restore ? part.real : part.sub;
        if (q <= 0) return <mark key={i} data-v={restore ? "sub" : "real"}>{from}</mark>;
        if (q >= 1) return <mark key={i} data-v={restore ? "back" : "sub"}>{to}</mark>;
        const len = Math.round(from.length + (to.length - from.length) * q);
        const kept = Math.floor((1 - q) * len * 0.6);
        return <mark key={i} data-v="noise">{from.slice(0, kept) + noise(len - kept)}</mark>;
      })}
    </p>
  );
}

/** Ce qu'est l'expurgation, montré en faisant défiler : le message, le filtre, l'IA, le retour. */
export function SgWhat() {
  const { lang } = useT();
  const copy = COPY[lang];
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const [geo, setGeo] = useState<Geometry | null>(null);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setP(1);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      setP(clamp(-rect.top / Math.max(1, rect.height - window.innerHeight)));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    const box = stage.current;
    if (!box) return;
    const measure = () => {
      const base = box.getBoundingClientRect();
      const center = (name: string): Point => {
        const r = box.querySelector(`[data-at="${name}"]`)!.getBoundingClientRect();
        return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2 };
      };
      setGeo({ poste: center("poste"), ia: center("ia"), filter: center("filter") });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // Où se trouve le filtre sur le trajet poste → IA (0 au départ, 1 à l'arrivée).
  const cross = geo
    ? ((geo.filter.x - geo.poste.x) * (geo.ia.x - geo.poste.x) + (geo.filter.y - geo.poste.y) * (geo.ia.y - geo.poste.y)) /
      Math.max(1, (geo.ia.x - geo.poste.x) ** 2 + (geo.ia.y - geo.poste.y) ** 2)
    : 0.5;
  const at = (s: number, from: Point, to: Point) => ({ x: from.x + (to.x - from.x) * s, y: from.y + (to.y - from.y) * s });

  const out = ease(seg(p, T.outFrom, T.outTo));
  const back = ease(seg(p, T.replyFrom, T.replyTo));
  const outCross = (out - cross + 0.1) / 0.3;
  const backCross = (back - (1 - cross) + 0.1) / 0.3;
  const redacted = outCross >= 1 ? 2 : outCross > 0.55 ? 1 : 0;
  const scanning = (out > 0 && out < 1 && Math.abs(out - cross) < 0.16) || (back > 0 && back < 1 && Math.abs(back - (1 - cross)) < 0.16);
  const step = p < T.outFrom ? 0 : p < T.outTo ? 1 : p < T.replyFrom ? 2 : 3;
  const outPos = geo ? at(out, geo.poste, geo.ia) : null;
  const backPos = geo ? at(back, geo.ia, geo.poste) : null;
  const place = (pt: Point | null) => (pt ? { transform: `translate(${pt.x}px, ${pt.y}px) translate(-50%, -50%)` } : { opacity: 0 });

  return (
    <section ref={section} id="expurger" className="ap-x" aria-labelledby="ap-what-title" data-step={step} data-done={p >= T.end || undefined}>
      <div className="ap-x__sticky">
        <div className="ap-wrap">
          <div className="ap-head">
            <h2 id="ap-what-title">{copy.title[0]}<span>{copy.title[1]}</span></h2>
            <p className="ap-lede">{copy.lead}</p>
          </div>

          <div ref={stage} className="ap-x__stage" aria-hidden="true">
            <div className="ap-x__node" data-node="poste" data-lit={step === 0 || step === 3 || undefined}>
              <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M1 20h22" /></svg>
              <span>{copy.poste}</span>
            </div>
            <div className="ap-x__dock" data-at="poste" />

            <div className="ap-x__filter" data-at="filter" data-scan={scanning || undefined}>
              <i className="ap-x__beam" />
              <b><span className="ap-x__logo">&gt;–</span>{copy.filter}</b>
              <span>
                <small data-on={redacted > 0 || undefined}>{redacted > 0 ? copy.counter(redacted) : " "}</small>
                <small data-on={p >= T.end || undefined}>{copy.leaked}</small>
              </span>
            </div>

            <div className="ap-x__node" data-node="ia" data-lit={step === 2 || undefined}>
              <svg viewBox="0 0 24 24"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" /></svg>
              <span>{copy.ia}</span>
              <em data-on={step === 2 || undefined}><i /><i /><i /></em>
            </div>
            <div className="ap-x__dock" data-at="ia" />

            <div className="ap-x__packet" data-dir="out" style={{ ...place(outPos), opacity: geo ? 1 - seg(p, T.swap - 0.04, T.replyFrom) : 0 }}>
              {out >= 1 && <span className="ap-x__tag">{copy.seen}</span>}
              <Message parts={copy.out} crossing={outCross} restore={false} />
            </div>
            <div className="ap-x__packet" data-dir="back" style={{ ...place(backPos), opacity: geo ? seg(p, T.swap - 0.02, T.replyFrom) : 0 }}>
              <Message parts={copy.reply} crossing={backCross} restore />
            </div>
          </div>

          <ol className="ap-x__steps">
            {copy.steps.map((text, i) => <li key={text} data-on={i === step || undefined} data-past={i < step || undefined}><span>{String(i + 1).padStart(2, "0")}</span>{text}</li>)}
          </ol>

          <div className="ap-x__end">
            <ul>{copy.points.map((point) => <li key={point}>{point}</li>)}</ul>
            <p><span>{copy.contact}</span><a className="ap-btn ap-btn--ghost" href={CONTACT}>{copy.action}</a></p>
          </div>
        </div>
      </div>
    </section>
  );
}
