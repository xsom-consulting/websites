/**
 * Un seul déploiement, deux adresses publiques. Chaque adresse montre son site :
 * - `ai.xsom.fr` : la division IA de xSOM (prestations, produits, menaces) et, sous
 *   `/fleet`, xSOM Fleet, qui garde sa marque et son menu ;
 * - `aparte.xsom.fr` : Secret Guard, la protection des secrets face aux assistants d'IA,
 *   gratuite jusqu'à 3 Postes (inscription sur `plateforme.xsom.fr`).
 *
 * `fleet.xsom.fr`, l'ancienne adresse de xSOM Fleet, renvoie vers `ai.xsom.fr/fleet`.
 *
 * Le site de conseil de xSOM Consulting reste `www.xsom.fr` (autre dépôt, autre
 * hébergement) : chaque site y renvoie.
 *
 * Toute autre adresse (localhost, prévisualisations Vercel) sert toutes les pages
 * telles quelles, pour le développement et les tests.
 */

export type Site = "ai" | "fleet" | "guard";

export const SITES: readonly Site[] = ["ai", "fleet", "guard"];

/** L'adresse qui sert chaque site : xSOM Fleet vit sur celle de la division IA. */
export const SITE_ORIGINS: Record<Site, string> = {
  ai: "https://ai.xsom.fr",
  fleet: "https://ai.xsom.fr",
  guard: "https://aparte.xsom.fr",
};

/** Le site de conseil de xSOM Consulting. */
export const MAIN_SITE_ORIGIN = "https://www.xsom.fr";

/** Le dépôt public du moteur de détection de Secret Guard. */
export const SECRET_GUARD_REPOSITORY = "https://github.com/xsom-consulting/secret-guard";

/** La plateforme xSOM Fleet : console, connexion et inscription. */
export const PLATFORM_ORIGIN = "https://plateforme.xsom.fr";

/**
 * La page d'inscription ouverte (adresse courriel ou GitHub, sans code), à l'image d'Aparté
 * (`?produit=aparte` : page, onglet et courriel signés Aparté).
 */
export const SIGNUP_URL = `${PLATFORM_ORIGIN}/inscription?produit=aparte`;

/**
 * L'adresse d'inscription, l'adresse courriel pré-remplie dans le fragment (`#email=`) :
 * un fragment ne part dans aucune requête, seule la page d'inscription le lit dans le
 * navigateur. Ce site ne garde ni n'envoie l'adresse ailleurs. Sans adresse, la page
 * d'inscription nue.
 */
export function signupUrl(email = ""): string {
  const address = email.trim();
  return address === "" ? SIGNUP_URL : `${SIGNUP_URL}#email=${encodeURIComponent(address)}`;
}

/** Le chemin de la page de chaque site quand une seule adresse les sert toutes. */
export const SITE_HOME_PATH: Record<Site, string> = { ai: "/", fleet: "/fleet", guard: "/secret-guard" };

/** L'ancienne adresse de xSOM Fleet, et les pages qu'elle servait sous sa racine. */
const LEGACY_FLEET_HOST = "fleet.xsom.fr";
const LEGACY_FLEET_PAGES: Record<string, string> = { "/": "/fleet", "/details": "/fleet/details" };

const LEGAL = ["/mentions-legales", "/confidentialite", "/cookies", "/conditions-utilisation"];

/** Pages publiques propres au site de la division IA. */
const AI_PAGES = ["/menaces"];

/** Anciennes adresses du site des offres IA : elles mènent à la section qui les remplace. */
const LEGACY_AI_ANCHORS: Record<string, string> = { "/produits": "/#produits" };

export type SiteRoute =
  | { kind: "next" }
  | { kind: "rewrite"; path: string }
  | { kind: "redirect"; url: string };

const under = (path: string, prefixes: readonly string[]) =>
  prefixes.some((p) => path === p || path.startsWith(`${p}/`));

const bareHost = (hostname: string) => hostname.split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");

/** Le site d'une adresse (en-tête `Host`, port éventuel compris), ou `null`. */
export function siteForHost(hostname: string): Site | null {
  return SITES.find((s) => SITE_ORIGINS[s] === `https://${bareHost(hostname)}`) ?? null;
}

/** Où mène une page demandée sur une ancienne adresse, ou `null` si l'adresse est en service. */
export function legacyHostRedirect(hostname: string, path: string, search: string): string | null {
  if (bareHost(hostname) !== LEGACY_FLEET_HOST) return null;
  return `${SITE_ORIGINS.ai}${LEGACY_FLEET_PAGES[path] ?? path}${search}`;
}

/** Le site qui possède une page publique, ou `null` si la page est commune. */
function ownerOf(path: string): Site | null {
  if (path === "/" || under(path, [...AI_PAGES, SITE_HOME_PATH.fleet])) return "ai";
  if (under(path, ["/secret-guard"])) return "guard";
  return null;
}

/** Le chemin d'une page d'un site dans le déploiement ; une ancre (« /#x ») s'accroche à son accueil (« /fleet#x »). */
function deploymentPath(site: Site, path: string): string {
  if (site === "ai") return path;
  const home = SITE_HOME_PATH[site];
  if (path === "/") return home;
  return path.startsWith("/#") ? `${home}${path.slice(1)}` : `${home}${path}`;
}

/**
 * L'adresse absolue d'une page d'un site : `path` est relatif à la racine de ce site
 * (« / » pour sa page d'accueil, « /#produits » pour une ancre).
 */
export function siteUrl(site: Site, path = "/"): string {
  return `${SITE_ORIGINS[site]}${site === "fleet" ? deploymentPath(site, path) : path}`;
}

/**
 * Le lien vers une page d'un site, depuis un site donné. Sur une adresse de production,
 * un lien d'un site à l'autre est absolu ; ailleurs (localhost, prévisualisation), il
 * reste dans le déploiement courant, où toutes les pages sont servies.
 */
export function crossSiteHref(from: Site | null, target: Site, path = "/"): string {
  if (from === null) return deploymentPath(target, path);
  const url = siteUrl(target, path);
  return SITE_ORIGINS[from] === SITE_ORIGINS[target] ? url.slice(SITE_ORIGINS[target].length) : url;
}

/** Le chemin public d'une page de déploiement : l'accueil d'Aparté (`/secret-guard`) devient « / ». */
function publicPath(owner: Site, path: string): string {
  return owner === "guard" && path === SITE_HOME_PATH.guard ? "/" : path;
}

/**
 * Décide du sort d'une requête selon l'adresse. Les pages légales sont communes. Une
 * page publique demandée sur la mauvaise adresse est redirigée vers la bonne, avec sa
 * requête. La racine de `guard` affiche sa page sans changer d'URL.
 */
export function routeForSite(site: Site | null, path: string, search: string): SiteRoute {
  const legacy = LEGACY_AI_ANCHORS[path];
  // Une ancienne adresse mène à ce qui la remplace : sur une adresse de production, vers
  // le site IA ; ailleurs, dans le même déploiement, par un chemin relatif.
  if (legacy !== undefined) return { kind: "redirect", url: site === null ? legacy : `${SITE_ORIGINS.ai}${legacy}` };
  if (site === null || under(path, LEGAL)) return { kind: "next" };
  if (path === "/" && site !== "ai") return { kind: "rewrite", path: SITE_HOME_PATH[site] };
  const owner = ownerOf(path);
  if (owner !== null && (owner !== site || publicPath(owner, path) !== path)) {
    return { kind: "redirect", url: `${SITE_ORIGINS[owner]}${publicPath(owner, path)}${search}` };
  }
  return { kind: "next" };
}
