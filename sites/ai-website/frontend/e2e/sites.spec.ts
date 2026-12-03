import { expect, test } from "@playwright/test";

/**
 * Deux adresses publiques, un seul déploiement (`lib/sites.ts`). L'en-tête `Host`
 * simule chaque adresse ; les redirections sont lues sans être suivies. Une adresse
 * inconnue (localhost, prévisualisation) sert toutes les pages.
 */
const cases: [host: string, path: string, status: number, location?: string][] = [
  // L'ancienne adresse de xSOM Fleet renvoie vers la même page du site IA.
  ["fleet.xsom.fr", "/", 308, "https://ai.xsom.fr/fleet"],
  ["fleet.xsom.fr", "/?ref=mail", 308, "https://ai.xsom.fr/fleet?ref=mail"],
  ["fleet.xsom.fr", "/fleet", 308, "https://ai.xsom.fr/fleet"],
  ["fleet.xsom.fr", "/details", 308, "https://ai.xsom.fr/fleet/details"],
  ["fleet.xsom.fr", "/fleet/details", 308, "https://ai.xsom.fr/fleet/details"],
  ["fleet.xsom.fr", "/menaces", 308, "https://ai.xsom.fr/menaces"],
  ["fleet.xsom.fr", "/mentions-legales", 308, "https://ai.xsom.fr/mentions-legales"],
  ["fleet.xsom.fr", "/robots.txt", 308, "https://ai.xsom.fr/robots.txt"],
  ["aparte.xsom.fr", "/", 200],
  ["aparte.xsom.fr", "/secret-guard", 308, "https://aparte.xsom.fr/"],
  ["aparte.xsom.fr", "/produits", 308, "https://ai.xsom.fr/#produits"],
  ["aparte.xsom.fr", "/fleet", 308, "https://ai.xsom.fr/fleet"],
  ["aparte.xsom.fr", "/confidentialite", 200],
  ["aparte.xsom.fr", "/login", 404],
  ["ai.xsom.fr", "/", 200],
  ["ai.xsom.fr", "/secret-guard?ref=nav", 308, "https://aparte.xsom.fr/?ref=nav"],
  ["ai.xsom.fr", "/fleet", 200],
  ["ai.xsom.fr", "/fleet/details", 200],
  ["aparte.xsom.fr", "/details", 404],
  ["ai.xsom.fr", "/menaces", 200],
  ["ai.xsom.fr", "/produits", 308, "https://ai.xsom.fr/#produits"],
  ["ai.xsom.fr", "/cookies", 200],
  ["ai.xsom.fr", "/login", 404],
  ["localhost:3100", "/", 200],
  ["localhost:3100", "/fleet", 200],
  ["localhost:3100", "/fleet/details", 200],
  ["localhost:3100", "/secret-guard", 200],
  ["localhost:3100", "/menaces", 200],
  ["localhost:3100", "/conditions-utilisation", 200],
];

for (const [host, path, status, location] of cases) {
  test(`${host}${path} → ${status}`, async ({ request }) => {
    const response = await request.get(path, { headers: { host }, maxRedirects: 0 });
    expect(response.status()).toBe(status);
    if (location) expect(response.headers().location).toBe(location);
  });
}

test("hors des deux adresses, l'ancienne adresse des produits mène à la section qui la remplace", async ({ request }) => {
  const response = await request.get("/produits", { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toBe("/#produits");
});

test("ai.xsom.fr/fleet shows the Fleet page", async ({ request }) => {
  const response = await request.get("/fleet", { headers: { host: "ai.xsom.fr" } });
  expect(await response.text()).toContain("Les assistants de code pour toute l’entreprise, sans fuite de secrets.");
});

test("aparte.xsom.fr shows Aparté at its root", async ({ request }) => {
  const response = await request.get("/", { headers: { host: "aparte.xsom.fr" } });
  expect(await response.text()).toContain("Expurgez vos secrets.");
});

test("ai.xsom.fr shows the AI division at its root", async ({ request }) => {
  const response = await request.get("/", { headers: { host: "ai.xsom.fr" } });
  expect(await response.text()).toContain("Conseil et produits pour l’IA d’entreprise.");
});

/** Titre, adresse canonique et marque de chaque site, lus dans la première réponse. */
const metadata: [host: string, path: string, title: string, canonical: string][] = [
  ["ai.xsom.fr", "/", "xSOM · IA · la division IA de xSOM Consulting", "https://ai.xsom.fr/"],
  ["ai.xsom.fr", "/fleet", "xSOM Fleet · la gestion de l’IA d’entreprise", "https://ai.xsom.fr/fleet"],
  ["ai.xsom.fr", "/fleet/details", "", "https://ai.xsom.fr/fleet/details"],
  ["aparte.xsom.fr", "/", "xSOM Aparté · gardez votre IA, rassurez vos clients", "https://aparte.xsom.fr/"],
];

for (const [host, path, title, canonical] of metadata) {
  test(`${host}${path} declares its own title and canonical address`, async ({ request }) => {
    const html = await (await request.get(path, { headers: { host } })).text();
    if (title !== "") expect(html).toContain(`<title>${title}</title>`);
    expect(html).toMatch(new RegExp(`<link rel="canonical" href="${canonical.replace(/\/$/, "")}/?"/>`));
    expect(html).not.toContain("AI Studio");
    expect(html).not.toContain("AI Guard");
  });
}

test("a legal page is common to both addresses, with each address's canonical", async ({ request }) => {
  for (const [host, origin] of [["ai.xsom.fr", "https://ai.xsom.fr"], ["aparte.xsom.fr", "https://aparte.xsom.fr"]]) {
    const html = await (await request.get("/mentions-legales", { headers: { host } })).text();
    expect(html).toContain(`<link rel="canonical" href="${origin}/mentions-legales"/>`);
    expect(html).toContain("Mentions légales");
  }
});

test("robots.txt, sitemap.xml and llms.txt follow the host", async ({ request }) => {
  const get = async (path: string, host: string) => (await request.get(path, { headers: { host } })).text();

  for (const [host, origin] of [["ai.xsom.fr", "https://ai.xsom.fr"], ["aparte.xsom.fr", "https://aparte.xsom.fr"]]) {
    const robots = await get("/robots.txt", host);
    expect(robots).toContain("Allow: /");
    expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
    const sitemap = await get("/sitemap.xml", host);
    expect(sitemap).toContain(`<loc>${origin}/</loc>`);
    for (const other of ["https://ai.xsom.fr", "https://aparte.xsom.fr"].filter((o) => o !== origin)) {
      expect(sitemap).not.toContain(other);
    }
  }
  expect(await get("/sitemap.xml", "ai.xsom.fr")).toContain("<loc>https://ai.xsom.fr/menaces</loc>");
  for (const path of ["/fleet", "/fleet/details"]) expect(await get("/sitemap.xml", "ai.xsom.fr")).toContain(`<loc>https://ai.xsom.fr${path}</loc>`);

  expect(await get("/llms.txt", "ai.xsom.fr")).toMatch(/^# xSOM · IA/);
  expect(await get("/llms.txt", "ai.xsom.fr")).toContain("(https://ai.xsom.fr/fleet/details)");
  const guard = await get("/llms.txt", "aparte.xsom.fr");
  expect(guard).toMatch(/^# Secret Guard/);
  expect(guard).toContain("https://github.com/xsom-consulting/secret-guard");

  // Hors des deux adresses, rien n'est à indexer.
  expect(await get("/robots.txt", "localhost:3100")).toBe("User-agent: *\nDisallow: /\n");
  expect(await get("/sitemap.xml", "localhost:3100")).not.toContain("<loc>");
});
