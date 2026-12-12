"use client";

import { useRef, useState } from "react";
import { useHomeReveal } from "@/components/home/useHomeReveal";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteLink } from "@/components/site/SiteLink";
import { useT } from "@/lib/i18n";
import { SECRET_GUARD_REPOSITORY, signupUrl } from "@/lib/sites";
import { SECRET_GUARD_COPY, SECRET_GUARD_LICENCES } from "./secret-guard-copy";
import { AparteHero } from "./AparteHero";
import { ApHeader } from "./ApHeader";
import { SgCatalog, SgClients, SgFaq, SgProof } from "./SgAparte";
import { SgTry } from "./demo/SgTry";
import { SgFiles } from "./SgFiles";
import { SgMascotte } from "./SgMascotte";
import { SgWhat } from "./SgWhat";

const LICENCE_URL = { detection: SECRET_GUARD_LICENCES.apache, expurgation: SECRET_GUARD_LICENCES.busl } as const;

/**
 * La page d'Aparté (`aparte.xsom.fr`), dans l'identité de la maquette du 23/11 : la promesse et
 * le téléchargement à 0 €, ce qu'est l'expurgation, une image et un PDF vraiment passés dans le produit, la mascotte, le Mac à essayer, les mesures, ce qui est
 * protégé, la preuve à montrer à ses clients, l'inscription en une étape, xSOM Fleet pour les
 * entreprises, les licences et les questions. Tout vit sous `.xsg` (`aparte.css`).
 */
export function SecretGuardPage() {
  const root = useRef<HTMLDivElement>(null);
  useHomeReveal(root);
  const { lang } = useT();
  const copy = SECRET_GUARD_COPY[lang];
  const [email, setEmail] = useState("");
  return (
    <div ref={root} className="guard-landing guard-home xhome xsg">
      <ApHeader />
      <main>
        <AparteHero />
        <SgWhat />
        <SgFiles />
        <SgMascotte />
        <SgTry />
        <SgProof />
        <SgCatalog />
        <SgClients />

        <section id="installer" className="ap-block" aria-labelledby="ap-install-title">
          <div className="ap-wrap">
            <div className="ap-head">
              <h2 id="ap-install-title">{copy.install.title}</h2>
              <p className="ap-lede">{copy.install.lead}</p>
            </div>
            {/* Sans JavaScript, le formulaire mène à la page d'inscription nue : l'adresse ne part
                jamais dans une requête, elle ne voyage que dans le fragment (`signupUrl`). */}
            <form className="ap-signup" action="https://plateforme.xsom.fr/inscription" method="get" onSubmit={(e) => { e.preventDefault(); window.location.assign(signupUrl(email)); }}>
              <input type="hidden" name="produit" value="aparte" />
              <label className="sr-only" htmlFor="ap-signup-email">{copy.install.email.label}</label>
              <input id="ap-signup-email" type="email" autoComplete="email" placeholder={copy.install.email.placeholder} value={email} onChange={(e) => setEmail(e.target.value)} />
              <button type="submit" className="ap-btn ap-btn--big">{copy.install.action}</button>
            </form>
            <p className="ap-where">{copy.install.email.note}</p>
            <ul className="sg-systems ap-systems">
              {copy.install.systems.map((system) => (
                <li key={system.key} data-key={system.key}>
                  <em>{system.tag}</em>
                  <h3>{system.name}</h3>
                  <p>{system.body}</p>
                </li>
              ))}
            </ul>
            <p className="sg-version ap-where">{copy.install.version}</p>
          </div>
        </section>

        <section id="fleet" className="ap-block" aria-labelledby="ap-fleet-title">
          <div className="ap-wrap">
            <div className="ap-fleet">
              <div>
                <h2 id="ap-fleet-title">{copy.fleet.title}</h2>
                <p className="ap-lede">{copy.fleet.body}</p>
              </div>
              <div>
                <ul>{copy.fleet.points.map((point) => <li key={point}>{point}</li>)}</ul>
                <SiteLink to={{ site: "fleet" }} className="ap-btn ap-btn--ghost">{copy.fleet.action} <span aria-hidden="true">↗</span></SiteLink>
              </div>
            </div>
          </div>
        </section>

        <section id="licences" className="ap-block" aria-labelledby="ap-licences-title">
          <div className="ap-wrap">
            <div className="ap-head"><h2 id="ap-licences-title">{copy.licences.title}</h2></div>
            <ul className="ap-licences">
              {copy.licences.items.map((item) => (
                <li key={item.key} data-key={item.key}>
                  <span className="ap-exp__n">{item.name} · <code>{item.path}</code></span>
                  <h3><SiteLink to={{ href: LICENCE_URL[item.key] }}>{item.licence} <span aria-hidden="true">↗</span></SiteLink></h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ul>
            <p className="ap-center">
              <SiteLink to={{ href: SECRET_GUARD_REPOSITORY }} className="ap-btn ap-btn--ghost">{copy.licences.action} <span aria-hidden="true">↗</span></SiteLink>
            </p>
          </div>
        </section>

        <SgFaq />
      </main>
      <SiteFooter site="guard" />
    </div>
  );
}
