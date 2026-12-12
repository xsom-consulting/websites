# Image et PDF passés dans le Client Fleet (aparte.xsom.fr, « Vos images et vos PDF aussi »)

- Documents fictifs, faits pour la page : une facture (`facture.png`) et un dossier d'exploitation (`dossier.pdf`).
  Noms, montants, numéros, clé et mot de passe inventés ; code banque `99999`, non attribué ; téléphone de la plage
  réservée à la fiction.
- `aparte-facture-avant.webp` : l'image d'origine. `aparte-facture-apres.webp` : la copie masquée rendue par le code du
  Client Fleet 0.9.81 (`redaction.RunMedia`, moteur Secret Guard v0.16.1), sans retouche, conversion WebP seulement.
- `aparte-facture-iban-{avant,apres}.webp` : le même encart, découpé dans ces deux images (animation « Expurger »).
- `aparte-dossier-pdf.webp` : la page du PDF, coupée sous le texte. Son texte expurgé (`SgFiles.tsx`) est la sortie de
  `redaction.ConvertPDF` du même code, recopiée telle quelle.
- Exécuté le 12 décembre 2026 sous Linux, Politique qui expurge tous les Niveaux de risque, reconnaissance de texte par
  Tesseract 5.3 (sur un Mac, le produit utilise celle de macOS).
