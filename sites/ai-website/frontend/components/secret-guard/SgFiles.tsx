"use client";

import Image from "next/image";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { SECRET_GUARD_RELEASE, substitute } from "./secret-guard-copy";

/**
 * Deux documents fictifs passés dans le vrai code du Client Fleet (provenance :
 * `public/signal-media/aparte-fichiers.md`) : une image, dont chaque secret est recouvert de blanc sur une copie, et
 * un PDF, remis à l'assistant en version texte expurgée. Les sorties sont montrées telles quelles.
 */
const COPY = {
  fr: {
    title: ["Vos images et vos PDF, ", "aussi."],
    lead: "Deux documents inventés, passés dans le vrai code du Client Fleet. Voici ce que vous donnez, et ce que l’IA reçoit.",
    given: "Ce que vous donnez",
    received: "Ce que l’IA reçoit",
    image: {
      from: "facture.png",
      to: "facture.xsom-masque.png",
      title: "Une image : du blanc sur le secret",
      body: "Le texte est reconnu sur votre machine. Chaque secret est recouvert de blanc sur une copie, relue avant de partir. Votre original ne change pas.",
      slide: "Glisser pour comparer l’image d’origine et la copie masquée",
      before: "Facture d’origine : l’IBAN est lisible.",
      after: "La même facture, masquée : l’IBAN est recouvert de rectangles blancs, tout le reste est intact.",
    },
    pdf: {
      from: "dossier.pdf",
      to: "dossier.xsom.md",
      title: "Un PDF : une version texte, sans les secrets",
      body: "Avec Claude Code, un PDF est remis en version texte, écrite à côté de l’original. Titres et tableaux restent ; chaque secret devient un Substitut qui dit son type. Un PDF illisible ou protégé n’est pas transmis.",
      alt: "Page du PDF d’origine : un mot de passe et une clé Stripe y sont lisibles.",
    },
    foot: `Sorties réelles, sans retouche : code du Client Fleet ${SECRET_GUARD_RELEASE.client}, le 12 décembre 2026. Une image que l’analyse ne peut pas lire n’est pas transmise.`,
  },
  en: {
    title: ["Your images and PDFs, ", "too."],
    lead: "Two made-up documents, run through the real Fleet Client code. This is what you give, and what the AI receives.",
    given: "What you give",
    received: "What the AI receives",
    image: {
      from: "facture.png",
      to: "facture.xsom-masque.png",
      title: "An image: white over the secret",
      body: "The text is recognised on your machine. Each secret is covered in white on a copy, which is read again before it leaves. Your original does not change.",
      slide: "Drag to compare the original image and the masked copy",
      before: "Original invoice: the IBAN is readable.",
      after: "The same invoice, masked: the IBAN is covered by white rectangles, everything else is intact.",
    },
    pdf: {
      from: "dossier.pdf",
      to: "dossier.xsom.md",
      title: "A PDF: a text version, without the secrets",
      body: "With Claude Code, a PDF is handed over as a text version, written next to the original. Headings and tables stay; each secret becomes a Substitute that says its type. An unreadable or protected PDF is not sent.",
      alt: "Page of the original PDF: a password and a Stripe key are readable.",
    },
    foot: `Actual output, not retouched: Fleet Client ${SECRET_GUARD_RELEASE.client} code, 12 December 2026. Documents in French. An image the analysis cannot read is not sent.`,
  },
} as const;

/** La version texte rendue par le Client Fleet, ligne par ligne ; les Substituts sont mis en valeur à l'affichage. */
const markdown = (lang: "fr" | "en") => {
  const password = substitute(lang, 1, lang === "fr" ? "mot de passe" : "password");
  const key = `sk_live_${substitute(lang, 2, lang === "fr" ? "clé secrète Stripe" : "Stripe secret key")}`;
  return [
    "<!-- page 1 -->",
    "# Dossier d'exploitation",
    "Boulangerie Martin, site de commande en ligne. Version du 8 décembre 2026.",
    "### Accès à la base de données",
    `La base de production est sur db.boulangerie-martin.fr, port 5432. Le compte est admin, le mot de passe est ${password} et change chaque trimestre.`,
    "### Services utilisés",
    "**Service   Usage   Accès**",
    `Paiement   Encaissement des commandes   ${key}`,
    "Sauvegarde   Copie chaque nuit à 3 h   Par le prestataire",
    "### En cas de panne",
    "Relancer le service, puis vérifier la page de commande. Si la panne dure plus de 15 minutes, prévenir Julie Martin.",
  ];
};

const marked = (line: string) => line.split(/((?:sk_live_)?\[secret [^\]]+\])/).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));

export function SgFiles() {
  const { lang } = useT();
  const copy = COPY[lang];
  const [cut, setCut] = useState(18);
  return (
    <section id="fichiers" className="ap-block" aria-labelledby="ap-files-title">
      <div className="ap-wrap">
        <div className="ap-head">
          <h2 id="ap-files-title">{copy.title[0]}<span className="ap-hl">{copy.title[1]}</span></h2>
          <p className="ap-lede">{copy.lead}</p>
        </div>

        <div className="ap-doc">
          <div className="ap-doc__text">
            <h3>{copy.image.title}</h3>
            <p>{copy.image.body}</p>
            <p className="ap-doc__names"><code>{copy.image.from}</code><span aria-hidden="true">→</span><code>{copy.image.to}</code></p>
          </div>
          <div className="ap-doc__compare" style={{ "--cut": `${cut}%` } as React.CSSProperties}>
            <Image src="/signal-media/aparte-facture-apres.webp" alt={copy.image.after} width={1440} height={1185} sizes="(max-width: 900px) 100vw, 700px" />
            <div className="ap-doc__before"><Image src="/signal-media/aparte-facture-avant.webp" alt={copy.image.before} width={1440} height={1185} sizes="(max-width: 900px) 100vw, 700px" /></div>
            <span className="ap-doc__tag" data-side="left">{copy.given}</span>
            <span className="ap-doc__tag" data-side="right">{copy.received}</span>
            <i className="ap-doc__bar" aria-hidden="true" />
            <input type="range" min={0} max={100} value={cut} onChange={(e) => setCut(Number(e.target.value))} aria-label={copy.image.slide} />
          </div>
        </div>

        <div className="ap-doc ap-doc--pdf">
          <div className="ap-doc__text">
            <h3>{copy.pdf.title}</h3>
            <p>{copy.pdf.body}</p>
            <p className="ap-doc__names"><code>{copy.pdf.from}</code><span aria-hidden="true">→</span><code>{copy.pdf.to}</code></p>
          </div>
          <div className="ap-doc__pair">
            <figure><figcaption>{copy.given}</figcaption><Image src="/signal-media/aparte-dossier-pdf.webp" alt={copy.pdf.alt} width={1075} height={1040} sizes="(max-width: 900px) 100vw, 520px" /></figure>
            <figure data-side="right"><figcaption>{copy.received}</figcaption>
              <div className="ap-doc__md"><p>{copy.pdf.to}</p>{markdown(lang).map((line) => <div key={line} data-h={line.startsWith("#") || undefined}>{marked(line)}</div>)}</div>
            </figure>
          </div>
        </div>
        <p className="ap-where">{copy.foot}</p>
      </div>
    </section>
  );
}
