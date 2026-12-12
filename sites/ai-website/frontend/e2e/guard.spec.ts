import { expect, test } from "@playwright/test";

/**
 * aparte.xsom.fr, Secret Guard en libre-service : la promesse et l'inscription gratuite,
 * ce que ça fait, comment l'installer, ce qui ne quitte jamais la machine, les licences
 * exactes, puis xSOM Fleet. Le site ne crée aucun compte : le formulaire mène à la page
 * d'inscription de plateforme.xsom.fr, l'adresse dans le fragment (`#email=`).
 */

test("the Aparté page states its promise, its free tier and its two calls to action", async ({ page }) => {
  // L'ancienne adresse de l'extension mène à la page du produit.
  await page.goto("/extension");
  await expect(page).toHaveURL(/\/secret-guard$/);

  await expect(page.locator(".ap-brand b")).toHaveText("Aparté");
  const hero = page.locator("#inscription");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Ne bloquez plus l’IA.");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Expurgez vos secrets.");
  await expect(hero).toContainText("par des Substituts");
  await expect(hero).toContainText("pour les indépendants");
  await expect(hero).toContainText("sans partenariat ni approbation");
  // « Télécharger · 0 € » passe par l'inscription, qui mène au téléchargement.
  await expect(hero.getByRole("link", { name: /Télécharger/ })).toHaveAttribute("href", "https://plateforme.xsom.fr/inscription?produit=aparte");
  await expect(hero.getByRole("link", { name: "Tester en ligne" })).toHaveAttribute("href", "#essayer");
  await expect(page.locator(".ap-top").getByRole("link", { name: /Télécharger/ })).toHaveAttribute("href", "https://plateforme.xsom.fr/inscription?produit=aparte");
});

test("redaction, measured figures, what it protects, and how to install it", async ({ page }) => {
  await page.goto("/secret-guard");
  // L'expurgation se raconte en quatre temps, au défilement ; l'IA ne voit que des Substituts.
  const exp = page.locator("#expurger");
  await expect(exp.getByRole("heading", { level: 2 })).toContainText("Expurger");
  await expect(exp.locator(".ap-x__steps li")).toHaveCount(4);
  await expect(exp.locator(".ap-x__end li").nth(1)).toHaveText("Le contexte aussi est vérifié");
  await expect(page.locator(".ap-top").getByRole("link", { name: "Expurgation" })).toHaveAttribute("href", "#expurger");

  // Une image et un PDF passés dans le vrai Client Fleet : la copie masquée et la version texte, telles quelles.
  const files = page.locator("#fichiers");
  await expect(files).toContainText("facture.xsom-masque.png");
  await expect(files.locator(".ap-doc__md mark")).toHaveText([/^\[secret masqué par xSOM n°1 : mot de passe, pas la vraie valeur\]$/, /^sk_live_\[secret masqué par xSOM n°2 : clé secrète Stripe, pas la vraie valeur\]$/]);

  // La mascotte : chaque état montre la bulle de l'application ; quatre apparences.
  const mascot = page.locator("#mascotte");
  await mascot.getByRole("button", { name: /Envoi bloqué/ }).click();
  await expect(mascot.locator(".xm-hint")).toContainText("Votre message n’est pas parti");
  await expect(mascot.locator(".ap-mas__spot .xm")).toHaveAttribute("data-mood", "blocked");
  await mascot.getByRole("button", { name: /Non contrôlé ici/ }).click();
  await expect(mascot.locator(".xm-hint")).toContainText("Fleet Guard ne contrôle pas ce que vous envoyez depuis cette application.");
  await expect(mascot.locator(".ap-looks li b")).toHaveText(["Vivante", "Discrète", "Minimale", "Aucune"]);

  // Les chiffres sont datés et sourcés.
  const proof = page.locator("#mesures");
  await expect(proof.locator(".ap-stats li")).toHaveCount(4);
  await expect(proof).toContainText("Mesure du 22/11/2026, moteur v0.10.4");

  // Le journal présenté aux clients est un exemple, annoncé comme tel.
  await expect(page.locator("#clients")).toContainText("Exemple.");

  const install = page.locator("#installer");
  // Une seule étape : l'adresse, puis la page d'inscription, l'adresse dans le fragment.
  await page.route("https://plateforme.xsom.fr/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>Inscription</title>" }));
  await expect(install.locator(".sg-systems h3")).toHaveText(["macOS", "Linux", "Windows", "Navigateur"]);
  await expect(install.locator('.sg-systems [data-key="windows"]')).toContainText("Version d’essai");
  await expect(install.locator('.sg-systems [data-key="browser"]')).toContainText("Bientôt");
  await expect(install.locator(".sg-version")).toContainText("Client Fleet 0.9.81, publié le 10 décembre 2026 · moteur v0.16.1");
  await install.getByLabel("Votre adresse").fill("vous@exemple.fr");
  await install.getByRole("button", { name: "Créer mon compte gratuit" }).click();
  await expect(page).toHaveURL("https://plateforme.xsom.fr/inscription?produit=aparte#email=vous%40exemple.fr");
});

test("the licences are exact, and companies are sent to xSOM Fleet", async ({ page }) => {
  await page.goto("/secret-guard");
  const licences = page.locator("#licences");
  await expect(licences.getByRole("link", { name: /Apache-2\.0/ })).toHaveAttribute("href", "https://www.apache.org/licenses/LICENSE-2.0");
  await expect(licences.getByRole("link", { name: /Business Source License 1\.1/ })).toHaveAttribute("href", "https://github.com/xsom-consulting/secret-guard/blob/main/expurgation/LICENSE");
  await expect(licences).toContainText("moins de 100 personnes et moins de 1 M$ de revenu");
  await expect(licences).toContainText("licence écrite de xSOM");
  await expect(licences.getByRole("link", { name: /Regarder le code sur GitHub/ })).toHaveAttribute("href", "https://github.com/xsom-consulting/secret-guard");

  const fleet = page.locator("#fleet");
  await expect(fleet).toContainText("Pour les entreprises et les équipes");
  await expect(fleet).toContainText("Pro et Entreprise");
  await expect(fleet.getByRole("link", { name: /Découvrir xSOM Fleet/ })).toHaveAttribute("href", "/fleet");

  // Ni extension VS Code de xSOM annoncée, ni fichier, ni prix autre que 0 € (affiché pour les
  // indépendants depuis le 23/11/2026), ni mot interdit. VS Code peut être nommé comme l'éditeur
  // où tourne Claude Code (démonstration, catalogue).
  const html = await page.content();
  expect(html).not.toMatch(/extension VS Code|VS Code extension|en préparation/);
  expect(html).not.toMatch(/\.vsix/i);
  expect(html).not.toContain("poc-AI_guard");
  expect(html).not.toMatch(/(?<![\d,.])(?:[1-9]\d*(?:[.,]\d+)?|0[.,]\d*[1-9]\d*)\s?€/);
  expect(html).not.toMatch(/conforme|certifié|garanti/i);
});

test("the Secret Guard page carries its own title, Open Graph poster and JSON-LD", async ({ request }) => {
  const html = await (await request.get("/", { headers: { host: "aparte.xsom.fr" } })).text();
  expect(html).toContain('property="og:image" content="https://aparte.xsom.fr/signal-media/secret-guard-loop.jpg"');
  const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
  expect(json).toBeTruthy();
  const data = JSON.parse(json!);
  expect(data["@type"]).toBe("SoftwareSourceCode");
  expect(data.license).toEqual(["https://www.apache.org/licenses/LICENSE-2.0", "https://github.com/xsom-consulting/secret-guard/blob/main/expurgation/LICENSE"]);
  expect(data.codeRepository).toBe("https://github.com/xsom-consulting/secret-guard");
  expect(data.offers).toBeUndefined();
});

test("the Secret Guard page speaks English with the same sections", async ({ browser, baseURL }) => {
  const context = await browser.newContext();
  await context.addCookies([{ name: "xsom_lang", value: "en", url: baseURL! }]);
  const page = await context.newPage();
  await page.route("https://plateforme.xsom.fr/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>Sign up</title>" }));
  await page.goto("/secret-guard");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Stop blocking AI.");
  await expect(page.locator("#expurger")).toContainText("Redacting");
  await expect(page.locator("#mesures")).toContainText("Measured on 22/11/2026");
  await expect(page.locator("#licences")).toContainText("Business Source License 1.1");
  await expect(page.locator("#fleet")).toContainText("Pro and Enterprise");
  await expect(page.locator("#inscription").getByRole("link", { name: /Download/ })).toHaveAttribute("href", "https://plateforme.xsom.fr/inscription?produit=aparte");
  await context.close();
});

for (const width of [390, 768, 1440]) {
  test(`the Secret Guard page stays contained at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/secret-guard");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width === 390) {
      // Deux licences tiendraient côte à côte dans 390 px : elles doivent être EMPILÉES.
      const points = page.locator("#licences .ap-licences li");
      const first = await points.nth(0).boundingBox();
      const second = await points.nth(1).boundingBox();
      expect(second!.y).toBeGreaterThan(first!.y);
    }
  });
}
