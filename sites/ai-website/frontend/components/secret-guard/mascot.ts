/**
 * La mascotte de l'application compagnon, reprise telle quelle : dessins de `apps/companion/src/renderer/buddy.html`
 * et `lively.ts` (flèches du logo), styles de `buddy.css` (`app/aparte-mascotte.css`), textes de `shared/i18n.ts`.
 * Version reprise : Client Fleet 0.9.81. À refaire quand les dessins de l'application changent ; rien n'est inventé ici.
 */

export type Mood = "active" | "masked" | "attention" | "blocked" | "unguarded" | "problem" | "rest";
export type Signal = "allowed" | "redacted" | "blocked" | "warned";
export type Look = "standard" | "discreet" | "minimal";

const LIVELY = '<svg class="lively" viewBox="-150 -150 300 300" aria-hidden="true" data-unguarded="a"><g class="lv-body"><g class="lv-feet"><ellipse class="lv-foot lv-foot-l" cx="-34" cy="80" rx="16" ry="9"/><ellipse class="lv-foot lv-foot-r" cx="34" cy="80" rx="16" ry="9"/></g><g class="lv-spin"><path class="lv-plate" d="M0 -98 L84.9 49 L-84.9 49 Z"/><g><defs><mask id="ID-0" maskUnits="userSpaceOnUse" x="-220" y="-220" width="440" height="440"><rect x="-220" y="-220" width="440" height="440" fill="#fff"/><g><path d="M-21.2 -35.28 L-75.63 59 L108.19 59" fill="none" stroke="#000" stroke-width="29" stroke-linejoin="miter" stroke-miterlimit="10"/><path d="M134.19 59 L105.19 78 L105.19 40 Z" fill="#000" stroke="#000" stroke-width="12" stroke-linejoin="round"/></g><g><path d="M-19.95 36 L88.91 36 L-3 -123.2" fill="none" stroke="#000" stroke-width="29" stroke-linejoin="miter" stroke-miterlimit="10"/><path d="M-16 -145.71 L14.95 -130.1 L-17.95 -111.1 Z" fill="#000" stroke="#000" stroke-width="12" stroke-linejoin="round"/></g></mask><mask id="ID-1" maskUnits="userSpaceOnUse" x="-220" y="-220" width="440" height="440"><rect x="-220" y="-220" width="440" height="440" fill="#fff"/><g><path d="M-19.95 36 L88.91 36 L-3 -123.2" fill="none" stroke="#000" stroke-width="29" stroke-linejoin="miter" stroke-miterlimit="10"/><path d="M-16 -145.71 L14.95 -130.1 L-17.95 -111.1 Z" fill="#000" stroke="#000" stroke-width="12" stroke-linejoin="round"/></g></mask><mask id="ID-2" maskUnits="userSpaceOnUse" x="-220" y="-220" width="440" height="440"><rect x="-220" y="-220" width="440" height="440" fill="#fff"/></mask></defs><g mask="url(#ID-0)" class="lv-a0"><g><path d="M41.15 -0.72 L-13.28 -95 L-105.19 64.2" class="lv-arrow-line" stroke-width="17" stroke-linejoin="miter" stroke-miterlimit="10"/><path d="M-118.19 86.71 L-120.15 52.1 L-87.24 71.1 Z" class="lv-arrow-head"/></g></g><g mask="url(#ID-1)" class="lv-a1"><g><path d="M-21.2 -35.28 L-75.63 59 L108.19 59" class="lv-arrow-line" stroke-width="17" stroke-linejoin="miter" stroke-miterlimit="10"/><path d="M134.19 59 L105.19 78 L105.19 40 Z" class="lv-arrow-head"/></g></g><g mask="url(#ID-2)" class="lv-a2"><g><path d="M-19.95 36 L88.91 36 L-3 -123.2" class="lv-arrow-line" stroke-width="17" stroke-linejoin="miter" stroke-miterlimit="10"/><path d="M-16 -145.71 L14.95 -130.1 L-17.95 -111.1 Z" class="lv-arrow-head"/></g></g></g><g class="lv-face"><path class="lv-plate lv-patch" d="M0 -60 L52 30 L-52 30 Z"/><ellipse class="lv-cheek" cx="-42" cy="26" rx="10" ry="6"/><ellipse class="lv-cheek" cx="42" cy="26" rx="10" ry="6"/><g class="lv-eyes"><g class="lv-eye lv-eye-l" transform="translate(-25 2)"><g class="lv-open"><ellipse rx="13.5" ry="18"/><circle class="lv-shine" cx="4" cy="-7" r="5"/></g><path class="lv-line lv-happy" d="M-13 4 Q0 -12 13 4"/><path class="lv-line lv-sleep" d="M-13 -1 Q0 10 13 -1"/><path class="lv-line lv-wink" d="M-13 0 L13 0"/><path class="lv-line lv-dead" d="M-10 -10 L10 10 M10 -10 L-10 10"/></g><g class="lv-eye lv-eye-r" transform="translate(25 2)"><g class="lv-open"><ellipse rx="13.5" ry="18"/><circle class="lv-shine" cx="4" cy="-7" r="5"/></g><path class="lv-line lv-happy" d="M-13 4 Q0 -12 13 4"/><path class="lv-line lv-sleep" d="M-13 -1 Q0 10 13 -1"/><path class="lv-line lv-dead" d="M-10 -10 L10 10 M10 -10 L-10 10"/></g></g><g class="lv-brows"><path class="lv-line lv-brow lv-brow-l" d="M-38 -27 L-14 -27"/><path class="lv-line lv-brow lv-brow-r" d="M14 -27 L38 -27"/></g><g class="lv-mouth"><path class="lv-line lv-smile" d="M-12 28 Q0 39 12 28"/><ellipse class="lv-o" cx="0" cy="32" rx="6" ry="7.5"/><path class="lv-line lv-flat" d="M-10 32 L10 32"/><path class="lv-line lv-wavy" d="M-13 32 Q-6.5 26 0 32 Q6.5 38 13 32"/><path class="lv-tongue" d="M-1 32 H13 V41 A7 7 0 0 1 -1 41 Z"/></g><g class="lv-tape"><rect x="-50" y="12" width="100" height="34" rx="5"/><path d="M-40 19 L-22 39 M-22 19 L-40 39 M-9 19 L9 39 M9 19 L-9 39 M22 19 L40 39 M40 19 L22 39"/></g><g class="lv-blindfold"><rect x="-52" y="-12" width="104" height="24" rx="6"/><path d="M50 -2 L66 -14 M50 2 L66 10"/></g></g><g class="lv-stop"><circle cx="0" cy="34" r="42"/><rect x="-27" y="27" width="54" height="14" rx="2"/><ellipse class="lv-hand" cx="-44" cy="40" rx="10" ry="12"/><ellipse class="lv-hand" cx="44" cy="40" rx="10" ry="12"/></g><g class="lv-refresh" transform="translate(0 4) scale(1.3)"><g class="rf-turn"><path d="M22.55 8.21 A24 24 0 0 1 -22.55 8.21"/><path class="rf-head" d="M-25.63 -0.25 L-15.03 5.47 L-30.07 10.95 Z"/><path d="M-22.55 -8.21 A24 24 0 0 1 22.55 -8.21"/><path class="rf-head" d="M25.63 0.25 L30.07 -10.95 L15.03 -5.47 Z"/></g></g></g></g><g class="lv-extras"><g class="lv-zzz"><path d="M58 -64 h16 l-16 18 h16"/><path d="M82 -94 h11 l-11 13 h11"/></g><path class="lv-sparkle" d="M70 -70 L74 -58 L86 -54 L74 -50 L70 -38 L66 -50 L54 -54 L66 -58 Z"/><g class="lv-alert"><circle cx="72" cy="-64" r="17"/><path d="M72 -74 V-62 M72 -55 V-54"/></g><path class="lv-redx" d="M58 -80 L86 -52 M86 -80 L58 -52"/><path class="lv-question" d="M62 -80 Q62 -94 75 -94 Q88 -94 88 -82 Q88 -73 76 -69 V-62 M76 -50 V-49"/></g></svg>';
const DISCREET = '<svg class="discreet" viewBox="0 0 100 60" aria-hidden="true"><path class="dc-prompt" d="M8 12 L30 30 L8 48"/><rect class="dc-band" x="44" y="18" width="50" height="24" rx="3"/><path class="dc-xxx" d="M49 24 L59 36 M59 24 L49 36 M64 24 L74 36 M74 24 L64 36 M79 24 L89 36 M89 24 L79 36"/><g class="dc-stop"><circle cx="69" cy="30" r="18"/><rect x="58" y="26" width="22" height="8" rx="1"/></g><g class="dc-warn"><path class="dc-warn-sign" d="M69 9 L91 49 L47 49 Z"/><path class="dc-warn-mark" d="M69 23 V36 M69 42 V43"/></g><path class="dc-redx" d="M57 18 L81 42 M81 18 L57 42"/><g class="dc-refresh" transform="translate(69 30) scale(0.62)"><g class="rf-turn"><path d="M22.55 8.21 A24 24 0 0 1 -22.55 8.21"/><path class="rf-head" d="M-25.63 -0.25 L-15.03 5.47 L-30.07 10.95 Z"/><path d="M-22.55 -8.21 A24 24 0 0 1 22.55 -8.21"/><path class="rf-head" d="M25.63 0.25 L30.07 -10.95 L15.03 -5.47 Z"/></g></g></svg>';
const MINIMAL = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-150 -150 300 300" class="minimal" aria-hidden="true"><g><defs><mask id="ID-n0" maskUnits="userSpaceOnUse" x="-220" y="-220" width="440" height="440"><rect x="-220" y="-220" width="440" height="440" fill="#fff"/><g><path d="M-21.2 -35.28 L-75.63 59 L108.19 59" fill="none" stroke="#000" stroke-width="29" stroke-linejoin="miter" stroke-miterlimit="10"/><path d="M134.19 59 L105.19 78 L105.19 40 Z" fill="#000" stroke="#000" stroke-width="12" stroke-linejoin="round"/></g><g><path d="M-19.95 36 L88.91 36 L-3 -123.2" fill="none" stroke="#000" stroke-width="29" stroke-linejoin="miter" stroke-miterlimit="10"/><path d="M-16 -145.71 L14.95 -130.1 L-17.95 -111.1 Z" fill="#000" stroke="#000" stroke-width="12" stroke-linejoin="round"/></g></mask><mask id="ID-n1" maskUnits="userSpaceOnUse" x="-220" y="-220" width="440" height="440"><rect x="-220" y="-220" width="440" height="440" fill="#fff"/><g><path d="M-19.95 36 L88.91 36 L-3 -123.2" fill="none" stroke="#000" stroke-width="29" stroke-linejoin="miter" stroke-miterlimit="10"/><path d="M-16 -145.71 L14.95 -130.1 L-17.95 -111.1 Z" fill="#000" stroke="#000" stroke-width="12" stroke-linejoin="round"/></g></mask><mask id="ID-n2" maskUnits="userSpaceOnUse" x="-220" y="-220" width="440" height="440"><rect x="-220" y="-220" width="440" height="440" fill="#fff"/></mask></defs><g mask="url(#ID-n0)"><g><path d="M41.15 -0.72 L-13.28 -95 L-105.19 64.2" fill="none" stroke="#000000" stroke-width="17" stroke-linejoin="miter" stroke-miterlimit="10"/><path d="M-118.19 86.71 L-120.15 52.1 L-87.24 71.1 Z" fill="#000000"/></g></g><g mask="url(#ID-n1)"><g><path d="M-21.2 -35.28 L-75.63 59 L108.19 59" fill="none" stroke="#000000" stroke-width="17" stroke-linejoin="miter" stroke-miterlimit="10"/><path d="M134.19 59 L105.19 78 L105.19 40 Z" fill="#000000"/></g></g><g mask="url(#ID-n2)"><g><path d="M-19.95 36 L88.91 36 L-3 -123.2" fill="none" stroke="#000000" stroke-width="17" stroke-linejoin="miter" stroke-miterlimit="10"/><path d="M-16 -145.71 L14.95 -130.1 L-17.95 -111.1 Z" fill="#000000"/></g></g></g></svg>';
const BADGE = '<svg viewBox="0 0 24 24"><path class="glyph glyph-allowed" d="M6.5 12.5l3.6 3.6 7.4-8.2"/><path class="glyph glyph-warned" d="M12 6.5v7M12 17.2v.3"/><path class="glyph glyph-redacted" d="M6.5 12h.2M12 12h.2M17.3 12h.2"/><path class="glyph glyph-blocked" d="M7.5 7.5l9 9M16.5 7.5l-9 9"/></svg>';

/** Le contenu d'une mascotte ; `id` distingue les masques SVG de deux mascottes d'une même page. */
export function mascotHtml(id: string, look: Look = "standard"): string {
  const art = look === "standard" ? LIVELY : look === "discreet" ? DISCREET : MINIMAL;
  return `<span class="xm__b">${art.replaceAll("ID-", `${id}-`)}<i class="xm__badge">${BADGE}</i></span>`;
}

const GESTURE: Partial<Record<Mood, [string, number]>> = { masked: ["hop", 700], blocked: ["no", 900], attention: ["startle", 600] };

/**
 * Les gestes de la Vivante : elle cligne, suit le pointeur des yeux, et marque son changement d'humeur d'un petit
 * mouvement (mêmes durées que l'application). Rien ne bouge si l'animation est réduite.
 */
export function livenMascot(host: HTMLElement): { mood: (next: Mood) => void; destroy: () => void } {
  const svg = host.querySelector<SVGElement>(".lively");
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || host.dataset.mood === "problem";
  let current = host.dataset.mood as Mood | undefined;
  const timers = new Set<number>();
  const later = (f: () => void, ms: number) => { const t = window.setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); };
  const play = (name: string, ms: number) => {
    if (!svg || still()) return;
    svg.classList.add(name);
    later(() => svg.classList.remove(name), ms);
  };
  const blink = () => later(() => { play("blink", 160); blink(); }, 2000 + Math.random() * 4000);
  blink();
  const look = (e: PointerEvent) => {
    const eyes = svg?.querySelector<SVGElement>(".lv-eyes");
    if (!eyes || still()) return;
    const r = host.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(x, y) || 1, reach = Math.min(1, d / 160);
    eyes.style.setProperty("--lx", `${((x / d) * 7 * reach).toFixed(1)}px`);
    eyes.style.setProperty("--ly", `${((y / d) * 5 * reach).toFixed(1)}px`);
  };
  window.addEventListener("pointermove", look, { passive: true });
  return {
    mood(next) {
      if (next === current) return;
      current = next;
      host.dataset.mood = next;
      const gesture = GESTURE[next];
      if (gesture) play(...gesture);
    },
    destroy() { timers.forEach((t) => clearTimeout(t)); timers.clear(); window.removeEventListener("pointermove", look); },
  };
}
