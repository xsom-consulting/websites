"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { Mascot } from "./Mascot";
import type { Look, Mood, Signal } from "./mascot";
import { SECRET_GUARD_RELEASE, substitute } from "./secret-guard-copy";
import "@/app/aparte-mascotte.css";

type Line = string | { sub: string };
interface Scene {
  readonly key: string;
  readonly mood: Mood;
  readonly signal?: Signal;
  /** Survolée : elle grandit. Sinon, pictogramme de 22 points à côté de la zone de saisie. */
  readonly hover?: boolean;
  readonly name: string;
  readonly body: string;
  readonly app: string;
  readonly user: readonly Line[];
  readonly image?: boolean;
  readonly struck?: boolean;
  readonly reply: string;
  readonly hint: { readonly tone?: "redacted" | "blocked"; readonly title: string; readonly lines: readonly string[] };
}

/**
 * La mascotte sur l'écran : sa place (à côté du coin haut droit de la zone de saisie), ses humeurs et ses bulles.
 * Les textes des bulles sont ceux de l'application (`shared/i18n.ts`, `shared/buddy.ts`), les plus longs écourtés.
 */
const COPY = {
  fr: {
    title: ["La mascotte vit ", "à côté de votre texte."],
    lead: "Au repos, c’est un petit triangle posé à côté de la zone de saisie. Elle suit la fenêtre où vous travaillez, grandit quand vous la survolez, et dit en une phrase ce qui vient de se passer.",
    pick: "Les états de la mascotte",
    composer: "Demandez à l’assistant…",
    zoom: "agrandie",
    looks: { title: "Quatre apparences, à votre goût", items: [["standard", "Vivante", "par défaut, elle suit le pointeur des yeux"], ["discreet", "Discrète", "l’invite et son bandeau"], ["minimal", "Minimale", "le logo, une seule encre"], ["none", "Aucune", "l’icône de la barre des menus, et une notification si un envoi est bloqué"]] as const },
    foot: `Dessins et textes de l’application ${SECRET_GUARD_RELEASE.client}. Sous macOS ; version d’essai sous Windows.`,
    scenes: [
      { key: "active", mood: "active", signal: "allowed", hover: true, name: "Protégé", body: "Survolée, elle grandit et donne son dernier contrôle.", app: "Claude Code · VS Code", user: ["Range les fichiers du dossier docs par date."], reply: "Je commence par lister le dossier docs.", hint: { title: "Besoin de quelque chose ?", lines: ["Dernier contrôle à l’instant : rien à signaler", "Cliquez sur moi pour le détail.", "Clic droit : langue et options."] } },
      { key: "masked", mood: "masked", signal: "redacted", name: "Secret masqué", body: "Le message est parti, sans la vraie valeur.", app: "Claude Code · VS Code", user: ["Vérifie les paiements avec ", { sub: `sk_live_${substitute("fr", 1, "clé secrète Stripe")}` }], reply: "⚠ Message expurgé avant l’envoi, 1 secret remplacé. Le modèle n’a pas reçu la vraie valeur.", hint: { tone: "redacted", title: "Secret masqué dans votre message", lines: ["Le secret a été remplacé avant l’envoi. L’assistant ne l’a pas reçu.", "Faux positif ? Clic droit sur moi."] } },
      { key: "attachment", mood: "masked", signal: "redacted", name: "Pièce jointe masquée", body: "L’image part en copie, le secret recouvert de blanc.", app: "Claude Code · VS Code", user: ["Vérifie cette facture."], image: true, reply: "Le total est juste : 860 + 288 + 35 = 1 183 €. L’IBAN est masqué, je ne peux pas le lire.", hint: { tone: "redacted", title: "Secret masqué dans une pièce jointe", lines: ["L’assistant a reçu la pièce jointe sans la valeur.", "Faux positif ? Clic droit sur moi."] } },
      { key: "blocked", mood: "blocked", signal: "blocked", name: "Envoi bloqué", body: "Rien n’est parti : avec Codex, un secret arrête l’envoi.", app: "Codex · VS Code", user: ["Teste la connexion avec ce mot de passe…"], struck: true, reply: "Envoi bloqué : secret détecté (valeur ni affichée ni transmise).", hint: { tone: "blocked", title: "Votre message n’est pas parti", lines: ["Rien n’est parti. Retirez le secret, puis renvoyez.", "Faux positif ? Clic droit sur moi."] } },
      { key: "attention", mood: "attention", name: "À vous de décider", body: "Un agent veut lancer une commande qui détruit.", app: "Claude Code · Terminal", user: ["Fais de la place sur le disque."], reply: "Bash(rm -rf ~/projets/anciens) · en attente de votre accord", hint: { title: "Commande d’agent en attente de votre accord", lines: ["Suppression, écrasement ou envoi de fichiers.", "Clic droit : langue et options."] } },
      { key: "unguarded", mood: "unguarded", name: "Non contrôlé ici", body: "Elle le dit aussi quand elle ne contrôle rien.", app: "Claude Desktop · sans le Mode précis", user: ["Résume-moi ce compte rendu."], reply: "Voici les trois points à retenir.", hint: { title: "Non contrôlé ici", lines: ["Fleet Guard ne contrôle pas ce que vous envoyez depuis cette application.", "Clic droit : langue et options."] } },
      { key: "problem", mood: "problem", name: "Contrôle impossible", body: "Le service ne répond plus : elle fait la morte.", app: "Claude Code · VS Code", user: ["Corrige la page d’accueil."], struck: true, reply: "Contrôle impossible : l’envoi est bloqué.", hint: { title: "Client Fleet sans nouvelles", lines: ["Une question ? Cliquez sur moi.", "Clic droit : langue et options."] } },
    ] satisfies readonly Scene[],
  },
  en: {
    title: ["The mascot lives ", "next to your text."],
    lead: "At rest, it is a small triangle next to the input field. It follows the window you work in, grows when you hover over it, and says in one sentence what just happened.",
    pick: "The mascot’s states",
    composer: "Ask the assistant…",
    zoom: "enlarged",
    looks: { title: "Four looks, as you prefer", items: [["standard", "Lively", "by default, its eyes follow the pointer"], ["discreet", "Discreet", "the prompt and its band"], ["minimal", "Minimal", "the logo, in a single ink"], ["none", "None", "the menu bar icon, and a notification if a send is blocked"]] as const },
    foot: `Drawings and texts of the ${SECRET_GUARD_RELEASE.client} application. On macOS; trial version on Windows.`,
    scenes: [
      { key: "active", mood: "active", signal: "allowed", hover: true, name: "Protected", body: "Hovered, it grows and gives its last check.", app: "Claude Code · VS Code", user: ["Sort the files in the docs folder by date."], reply: "I will start by listing the docs folder.", hint: { title: "Need anything?", lines: ["Last check just now: nothing to report", "Click me for details.", "Right-click: language and options."] } },
      { key: "masked", mood: "masked", signal: "redacted", name: "Secret masked", body: "The message was sent, without the real value.", app: "Claude Code · VS Code", user: ["Check the payments with ", { sub: `sk_live_${substitute("en", 1, "Stripe secret key")}` }], reply: "⚠ Message redacted before sending, 1 secret replaced. The model never received the real value.", hint: { tone: "redacted", title: "Secret masked in your message", lines: ["The secret was replaced before sending. The assistant did not receive it.", "False positive? Right-click me."] } },
      { key: "attachment", mood: "masked", signal: "redacted", name: "Attachment masked", body: "A copy of the image is sent, the secret covered in white.", app: "Claude Code · VS Code", user: ["Check this invoice."], image: true, reply: "The total is right: 860 + 288 + 35 = €1,183. The IBAN is masked, I cannot read it.", hint: { tone: "redacted", title: "Secret masked in an attachment", lines: ["The assistant received the attachment without the value.", "False positive? Right-click me."] } },
      { key: "blocked", mood: "blocked", signal: "blocked", name: "Sending blocked", body: "Nothing was sent: with Codex, a secret stops the send.", app: "Codex · VS Code", user: ["Test the connection with this password…"], struck: true, reply: "Sending blocked: secret detected (value neither shown nor sent).", hint: { tone: "blocked", title: "Your message was not sent", lines: ["Nothing was sent. Remove the secret, then send again.", "False positive? Right-click me."] } },
      { key: "attention", mood: "attention", name: "Your call", body: "An agent wants to run a destructive command.", app: "Claude Code · Terminal", user: ["Free up some disk space."], reply: "Bash(rm -rf ~/projects/old) · waiting for your approval", hint: { title: "Agent command waiting for your approval", lines: ["Deletion, overwrite or file upload.", "Right-click: language and options."] } },
      { key: "unguarded", mood: "unguarded", name: "Not checked here", body: "It also says so when it checks nothing.", app: "Claude Desktop · without precise mode", user: ["Summarise these minutes."], reply: "Here are the three points to remember.", hint: { title: "Not checked here", lines: ["Fleet Guard does not check what you send from this app.", "Right-click: language and options."] } },
      { key: "problem", mood: "problem", name: "Check impossible", body: "The service no longer answers: it plays dead.", app: "Claude Code · VS Code", user: ["Fix the home page."], struck: true, reply: "Check impossible: sending is blocked.", hint: { title: "No news from the Fleet Client", lines: ["A question? Click me.", "Right-click: language and options."] } },
    ] satisfies readonly Scene[],
  },
};

const LOOK_SIZE: Record<Look, number> = { standard: 68, discreet: 40, minimal: 34 };

export function SgMascotte() {
  const { lang } = useT();
  const copy = COPY[lang];
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(1);
  const [over, setOver] = useState(false);
  const held = useRef(false);
  const scenes: readonly Scene[] = copy.scenes;
  const scene = scenes[at];

  // Défile seule tant que personne n'a choisi un état, à l'écran seulement, jamais si l'animation est réduite.
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.4 });
    observer.observe(el);
    const timer = window.setInterval(() => { if (visible && !held.current) setAt((i) => (i + 1) % scenes.length); }, 4200);
    return () => { observer.disconnect(); clearInterval(timer); };
  }, [scenes.length]);

  return (
    <section id="mascotte" className="ap-block" aria-labelledby="ap-mascot-title">
      <div className="ap-wrap">
        <div className="ap-head">
          <h2 id="ap-mascot-title">{copy.title[0]}<span className="ap-hl">{copy.title[1]}</span></h2>
          <p className="ap-lede">{copy.lead}</p>
        </div>

        <div ref={root} className="ap-mas">
          <div className="ap-mas__win" data-scene={scene.key} aria-live="off">
            <p className="ap-mas__bar"><i /><i /><i /><span>{scene.app}</span></p>
            <div className="ap-mas__talk" key={scene.key}>
              <div className="ap-mas__me" data-struck={scene.struck || undefined}>
                {scene.image && <Image src="/signal-media/aparte-facture-apres.webp" alt="" width={1440} height={1185} sizes="200px" />}
                <p>{scene.user.map((part, i) => (typeof part === "string" ? part : <mark key={i}>{part.sub}</mark>))}</p>
              </div>
              <p className="ap-mas__ai">{scene.reply}</p>
            </div>
            <div className="ap-mas__field" onPointerLeave={() => setOver(false)}>
              <div className="xm-hint" data-tone={scene.hint.tone} key={scene.key}>
                <b>{scene.hint.title}</b>
                {scene.hint.lines.map((line) => <span key={line}>{line}</span>)}
              </div>
              <p>{copy.composer}</p>
              <span className="ap-mas__loupe" aria-hidden="true"><Mascot mood={scene.mood} signal={scene.signal} size={84} /><small>{copy.zoom}</small></span>
              <span className="ap-mas__spot" onPointerEnter={() => setOver(true)} data-big={scene.hover || over || undefined}>
                <Mascot mood={scene.mood} signal={scene.signal} mini={!(scene.hover || over)} />
              </span>
            </div>
          </div>

          <ul className="ap-mas__list" aria-label={copy.pick}>
            {scenes.map((item, i) => (
              <li key={item.key}>
                <button type="button" aria-pressed={i === at} onClick={() => { held.current = true; setAt(i); }}>
                  <Mascot mood={item.mood} size={46} />
                  <span><b>{item.name}</b>{item.body}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="ap-looks">
          <h3>{copy.looks.title}</h3>
          <ul>
            {copy.looks.items.map(([look, name, body]) => (
              <li key={look}>
                <span className="ap-looks__art">{look === "none" ? <i aria-hidden="true">–</i> : <Mascot mood="active" look={look} size={LOOK_SIZE[look]} />}</span>
                <b>{name}</b><span>{body}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="ap-where">{copy.foot}</p>
      </div>
    </section>
  );
}
