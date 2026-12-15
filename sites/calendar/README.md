# calendar.xsom.fr

Page de prise de rendez-vous de xSOM Consulting. Fichiers **générés**, ne pas les modifier à la main : la source est
`server/http/rdv-page.ts` du dépôt de Trace (notion_inhouse), recopiée par

    node scripts/rdv-statique.mjs --sortie "<ce dépôt>/sites/calendar"

La page est statique (aucune fonction Vercel) : le navigateur du visiteur appelle directement l'API publique de Trace,
qui n'accepte que l'origine `https://calendar.xsom.fr`. Nom, e-mail et sujet ne passent pas par Vercel.
Projet Vercel : Root Directory = `sites/calendar`.
