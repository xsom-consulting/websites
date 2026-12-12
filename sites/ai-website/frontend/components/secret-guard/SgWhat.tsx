"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { CONTACT_EMAIL } from "@/lib/site-copy";
import { substitute } from "./secret-guard-copy";

const CONTACT = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("xSOM Aparté")}`;

/**
 * Les valeurs de la démonstration, inventées à partir d'une graine fixe : elles ont la forme
 * d'une clé et d'un mot de passe, n'existent nulle part, et sont identiques côté serveur et navigateur.
 */
function invented(seed: number) {
  let x = seed;
  const next = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const pick = (chars: string, n: number) => Array.from({ length: n }, () => chars[Math.floor(next() * chars.length)]).join("");
  const base62 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const key = ["sk", "live", pick(base62, 20)].join("_");
  const password = pick(base62, 12);
  return { key, password };
}
const VALUES = invented(20261204);

type Part = string | { path: string } | { real: string; sub: string };

const COPY = {
  fr: {
    title: ["Expurger, ", "c’est quoi ?"],
    lead: "Retirer ce qui ne doit pas sortir, juste avant l’envoi. Dans votre message, mais aussi dans la pièce jointe et dans le fichier dont vous ne donnez que le chemin.",
    poste: "Votre poste",
    filter: "Aparté",
    ia: "Assistant d’IA",
    seen: "Ce que voit l’IA",
    out: [
      "Écris .env.production avec ",
      { real: VALUES.key, sub: `sk_live_${substitute("fr", 1, "clé secrète Stripe")}` },
      " et les accès de ",
      { path: "config/prod.env" },
      ", puis vérifie la facture jointe.",
    ] as Part[],
    file: { name: "config/prod.env", how: "Chemin cité : fichier ouvert", line: ["DB_PASS=", { real: VALUES.password, sub: substitute("fr", 2, "mot de passe") }] as Part[] },
    image: { name: "facture.png", how: "Pièce jointe : image lue" },
    written: "Écriture · .env.production",
    reply: [
      ["STRIPE_KEY=", { real: VALUES.key, sub: `sk_live_${substitute("fr", 1, "clé secrète Stripe")}` }],
      ["DB_PASS=", { real: VALUES.password, sub: substitute("fr", 2, "mot de passe") }],
    ] as Part[][],
    counter: (n: number) => `${n} valeur${n > 1 ? "s" : ""} expurgée${n > 1 ? "s" : ""}`,
    leaked: "Vraies valeurs sorties : 0",
    checks: ["Message", "Fichier", "Image"],
    steps: [
      "Vous écrivez, vous joignez, vous citez un chemin.",
      "Aparté ouvre, vérifie et expurge tout, sur votre machine.",
      "L’IA travaille avec des Substituts.",
      "La vraie valeur est remise dans le fichier, chez vous seulement.",
    ],
    points: ["Transparent à l’utilisation", "Le contexte aussi est vérifié", "Vos secrets, et les données de vos clients"],
    note: "Exemple avec Claude Code, valeurs inventées.",
    contact: "Une question, un usage particulier ?",
    action: "Nous contacter",
  },
  en: {
    title: ["Redacting, ", "what is it?"],
    lead: "Removing what must not leave, just before sending. In your message, but also in the attachment and in the file you only gave the path of.",
    poste: "Your workstation",
    filter: "Aparté",
    ia: "AI assistant",
    seen: "What the AI sees",
    out: [
      "Write .env.production with ",
      { real: VALUES.key, sub: `sk_live_${substitute("en", 1, "Stripe secret key")}` },
      " and the credentials in ",
      { path: "config/prod.env" },
      ", then check the attached invoice.",
    ] as Part[],
    file: { name: "config/prod.env", how: "Path cited: file opened", line: ["DB_PASS=", { real: VALUES.password, sub: substitute("en", 2, "password") }] as Part[] },
    image: { name: "facture.png", how: "Attachment: image read" },
    written: "Write · .env.production",
    reply: [
      ["STRIPE_KEY=", { real: VALUES.key, sub: `sk_live_${substitute("en", 1, "Stripe secret key")}` }],
      ["DB_PASS=", { real: VALUES.password, sub: substitute("en", 2, "password") }],
    ] as Part[][],
    counter: (n: number) => `${n} value${n > 1 ? "s" : ""} redacted`,
    leaked: "Real values sent: 0",
    checks: ["Message", "File", "Image"],
    steps: [
      "You write, attach a file, give a path.",
      "Aparté opens, checks and redacts it all, on your machine.",
      "The AI works with Substitutes.",
      "The real value is put back in the file, only on your side.",
    ],
    points: ["Transparent in use", "The context is checked too", "Your secrets, and your clients’ data"],
    note: "Example with Claude Code, made-up values.",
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

/** Le passage d'une pièce dans le filtre : le message d'abord, puis le fichier, puis l'image. */
const STAGGER = 0.24;
const pieceAt = (crossing: number, i: number) => clamp((crossing - i * STAGGER) / 0.5);

/** Une valeur qui se brouille en traversant le filtre, de la vraie au Substitut ou l'inverse. */
function Value({ part, q, restore }: { part: { real: string; sub: string }; q: number; restore: boolean }) {
  const from = restore ? part.sub : part.real;
  const to = restore ? part.real : part.sub;
  if (q <= 0) return <mark data-v={restore ? "sub" : "real"}>{from}</mark>;
  if (q >= 1) return <mark data-v={restore ? "back" : "sub"}>{to}</mark>;
  const len = Math.round(from.length + (to.length - from.length) * q);
  const kept = Math.floor((1 - q) * len * 0.6);
  return <mark data-v="noise">{from.slice(0, kept) + noise(len - kept)}</mark>;
}

/** Une phrase : ses valeurs passent l'une après l'autre, à partir du rang `first`. */
function Message({ parts, crossing, restore, first = 0 }: { parts: Part[]; crossing: number; restore: boolean; first?: number }) {
  let n = first;
  return (
    <p className="ap-x__text">
      {parts.map((part, i) => {
        if (typeof part === "string") return <span key={i}>{part}</span>;
        if ("path" in part) return <code key={i}>{part.path}</code>;
        return <Value key={i} part={part} q={pieceAt(crossing, n++)} restore={restore} />;
      })}
    </p>
  );
}

/**
 * Ce qu'est l'expurgation, montré en faisant défiler : le message et son contexte (un fichier
 * cité par son chemin, une image jointe), le filtre, l'IA, le retour. La valeur masquée dans
 * une image ne revient pas : le produit ne réinjecte que les Substituts de texte, dans un fichier écrit ou une
 * commande admise. Les Substituts et l'image masquée sont ceux du Client Fleet.
 */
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
  const done = [0, 1, 2].map((i) => pieceAt(outCross, i) >= 1);
  const redacted = done.filter(Boolean).length;
  const image = pieceAt(outCross, 2);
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
                <small data-on={out >= 1 || undefined}>{redacted > 0 ? copy.counter(redacted) : " "}</small>
                <small data-on={p >= T.end || undefined}>{copy.leaked}</small>
              </span>
              <ul className="ap-x__checks" data-on={out > 0.02 || undefined}>
                {copy.checks.map((label, i) => <li key={label} data-ok={done[i] || undefined}><i />{label}</li>)}
              </ul>
            </div>

            <div className="ap-x__node" data-node="ia" data-lit={step === 2 || undefined}>
              <svg viewBox="0 0 24 24"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" /></svg>
              <span>{copy.ia}</span>
              <em data-on={step === 2 || undefined}><i /><i /><i /></em>
            </div>
            <div className="ap-x__dock" data-at="ia" />
            <p className="ap-x__note">{copy.note}</p>

            <div className="ap-x__packet" data-dir="out" style={{ ...place(outPos), opacity: geo ? 1 - seg(p, T.swap - 0.04, T.replyFrom) : 0 }}>
              {out >= 1 && <span className="ap-x__tag">{copy.seen}</span>}
              <Message parts={copy.out} crossing={outCross} restore={false} />
              <div className="ap-x__context">
                <div className="ap-x__piece" data-state={pieceAt(outCross, 1) <= 0 ? "raw" : done[1] ? "ok" : "scan"}>
                  <b>{copy.file.name}</b>
                  <em>{copy.file.how}</em>
                  <Message parts={copy.file.line} crossing={outCross} restore={false} first={1} />
                </div>
                <div className="ap-x__piece" data-state={image <= 0 ? "raw" : done[2] ? "ok" : "scan"}>
                  <b>{copy.image.name}</b>
                  <em>{copy.image.how}</em>
                  <div className="ap-x__shot" style={{ "--cut": `${(1 - image) * 100}%` } as React.CSSProperties}>
                    <Image src="/signal-media/aparte-facture-iban-apres.webp" alt="" width={660} height={160} unoptimized />
                    <Image src="/signal-media/aparte-facture-iban-avant.webp" alt="" width={660} height={160} unoptimized />
                  </div>
                </div>
              </div>
            </div>
            <div className="ap-x__packet" data-dir="back" style={{ ...place(backPos), opacity: geo ? seg(p, T.swap - 0.02, T.replyFrom) : 0 }}>
              <p className="ap-x__file">{copy.written}</p>
              {copy.reply.map((line, i) => <Message key={i} parts={line} crossing={backCross} restore first={i} />)}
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
