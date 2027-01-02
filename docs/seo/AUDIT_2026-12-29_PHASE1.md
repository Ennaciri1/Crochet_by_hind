# Audit du 29 décembre 2026 — inspection initiale et Phase 1 (SEO technique)

Site : https://www.crochethenouda.com · Branche : `seo/technical-audit-dec-2026` (locale, pas encore poussée).
Légende : ✅ terminé et vérifié · 🟡 partiellement terminé · 🔴 problème critique · ⚪ en attente d'un accès externe.

Toutes les mesures ci-dessous sont réelles et datées. Aucune donnée de trafic n'a été inventée : les chiffres
Search Console sont ceux relevés le 23/12 (docs/seo/SEO_WORKLOG.md), Search Console n'a pas été relu aujourd'hui.

## 1. Inspection initiale

| Sujet | Constat |
| --- | --- |
| Technologie | Next.js 16 (App Router) + React 19, Supabase (base, auth, images), Vercel. Pages statiques régénérées toutes les 5 minutes (ISR). CSS maison, polices auto-hébergées. |
| Niche | Patrons de crochet en anglais (termes US), public principalement américain : patrons gratuits, tutoriels débutants, aperçus de patrons PDF payants. |
| Modèle économique | Patrons PDF (Etsy « CrochetByHenouda » et boutique Fourthwall), AdSense (refusé deux fois pour « contenu à faible valeur », nouvelle demande pas avant ~1er février 2027). |
| État SEO | 50 adresses indexables dans le sitemap, toutes en 200. Search Console (90 jours au 23/12) : 70 clics, 1,75 k impressions, position moyenne 14,2 ; 51 pages indexées, 14 non. Pas de données Core Web Vitals réelles (trafic trop faible). |
| Plus grosses opportunités | 1) Mélange de contenu : encore beaucoup d'aperçus payants face aux tutoriels gratuits ; 2) photos réelles de ses ouvrages (la plupart des images sont générées) ; 3) requêtes longue traîne déjà en positions 5–15 (tailles de cardigan, lapin gratuit PDF) ; 4) Pinterest ; 5) la technique est saine, il restait des défauts précis (ci-dessous). |

## 2. Phase 1 — liste de contrôle

### Exploration et indexation

| Point vérifié | Résultat | Statut |
| --- | --- | --- |
| robots.txt | Autorise tout, bloque /admin et /search, déclare le sitemap | ✅ |
| Sitemap XML | 50 pages, toutes en 200, images de couverture listées | ✅ |
| `noindex` accidentel | Aucun sur les 50 pages ; page 2+ des listes et /search en `noindex, follow` (voulu) | ✅ |
| Canonicals | Chaque page pointe vers elle-même (www, https) | ✅ |
| Pages orphelines, titres/descriptions en double | Aucun (crawl `seo:check`) | ✅ |
| Liens internes cassés ou redirigés | 55 cibles internes, toutes en 200 directement | ✅ |
| Liens externes | 79 liens. Etsy répond 403 aux robots (normal, anti-bot). Facebook répond 400 aux robots : à vérifier à la main que la page existe | 🟡 |
| Redirections | Anciennes adresses → 308 vers la bonne page ; `/blog/` → `/blog` | ✅ |
| Chaîne http → https → www | `http://crochethenouda.com` fait 2 sauts (HTTPS automatique de Vercel, puis www). Sans effet SEO réel, HSTS actif | ⚪ Vercel |
| HTTPS / contenu mixte | HSTS 2 ans, aucune ressource en http:// | ✅ |
| **Dates JSON-LD** | En production, `/blog` et `/blog/yarn-weight-chart` ont un `dateModified` antérieur à `datePublished` (et le sitemap aussi). Touche chaque article programmé | 🔴 → corrigé dans PR #19 (à fusionner) |

### Performance (laboratoire)

PageSpeed Insights était au-dessus de son quota quotidien ; les mesures ont donc été faites avec Chrome sans tête
(`node scripts/lab-vitals.mjs`, nouveau script) : téléphone en 4G lente, processeur ralenti ×4, médiane de 3
chargements. Ce sont des **mesures de laboratoire**, pas des données de vrais visiteurs (CrUX : aucune donnée).

| Problème trouvé | Preuve | Correction | Statut |
| --- | --- | --- | --- |
| **Décalage de mise en page (CLS) de 0,6–0,7 sur l'accueil** | En production, 2 chargements sur 5 sur ordinateur. Reproduit à volonté en retardant la feuille de style de 3 s : CLS 0,722 (ordinateur), 0,593 (téléphone). Disparaît si AdSense est bloqué. Le script AdSense lisait la page avant que les styles soient appliqués | La feuille de style est maintenant intégrée au HTML (`inlineCss`) : aucun script ne peut passer avant elle. Code AdSense non modifié | ✅ (local) |
| Chaque article préchargeait 4 images, dont 2 cartes « articles liés » tout en bas | `<link rel="preload">` × 4 sur chaque article | Couverture en `fetchPriority="high"`, cartes du bas en chargement différé, logo sans préchargement : 2 préchargements | ✅ (local) |
| /shop recalculée à chaque visite | `x-vercel-cache: MISS`, TTFB 1,0–1,2 s | Mise en cache 5 min | 🔴 → corrigé dans PR #19 |
| Temps de blocage (TBT) 350–550 ms sur téléphone | AdSense en représente 200–375 ms (mesuré en le bloquant) | Non modifié : pas de changement du code AdSense pendant la revue | 🟡 |

Avant / après, même machine, même build de production, téléphone 4G lente :

| Page | FCP avant → après | LCP avant → après | CLS avant → après |
| --- | --- | --- | --- |
| Accueil | 1,03 s → 0,65 s | 1,03 s → 0,65 s | 0,000 → 0,001 (et 0,59–0,72 → 0 avec un CSS lent) |
| Cardigan tournesol | 1,12 s → 0,78 s | 2,46 s → 2,24 s | 0 → 0 |
| Manette de jeu (aperçu PDF) | 1,06 s → 0,74 s | 1,22 s → 1,21 s | 0 → 0 |
| Catégorie amigurumi | 0,90 s → 0,52 s | 0,90 s → 0,67 s | 0 → 0,029 (remplacement de police, reste « bon » < 0,1) |

Objectifs Google : LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms. LCP et CLS sont dans les objectifs en laboratoire ;
INP ne se mesure qu'avec de vrais visiteurs.

### Images

| Point | Résultat | Statut |
| --- | --- | --- |
| Formats | AVIF/WebP via l'optimiseur Next, tailles responsives (`srcset`/`sizes`) | ✅ |
| Image principale prioritaire | Couverture d'article et image d'accueil en `fetchPriority="high"` | ✅ (local) |
| Dimensions | Cartes et couvertures : cadre au bon format, pas de décalage. 19 photos dans 3 articles sans dimensions (rétrospective de Noël, lapin gratuit, petits cadeaux) | 🟡 |
| Textes alternatifs | Présents partout (`seo:check`) | ✅ |

Les 19 photos sans dimensions n'ont pas été corrigées : l'écriture en base changerait la date « Mis à jour » de
ces articles pour une modification invisible, et ces images sont sous la ligne de flottaison.

### Données structurées

Déjà en place : Organization, WebSite, BlogPosting (auteur, éditeur, dates), HowTo, FAQPage, BreadcrumbList.
Ajouté : **ProfilePage + Person** sur /about (nom, bio, portrait, Instagram/Pinterest/Facebook, tous visibles
sur la page), relié à l'auteur de chaque article par le même `@id`. ✅ (local)

### Mobile et accessibilité

| Problème | Correction | Statut |
| --- | --- | --- |
| **Défilement horizontal sur téléphone (360 px)** : `/blog/granny-square-cardigan-layout` (page de 438 px) et `/blog/us-vs-uk-crochet-terms` (405 px). Un tableau large étirait tout l'article | La colonne garde la largeur de l'écran, le tableau défile seul | ✅ (local) |
| Zones tactiles < 24 px : « More about me → » (17 px, tous les articles sur grand écran), « See the price on Etsy » (18 px, 4 aperçus) | Rembourrage pour atteindre 24 px | ✅ (local) |
| Vérification complète | 50 pages × 360/768/1280 px : 0 défilement horizontal, 0 zone tactile trop petite | ✅ (local) |

### Sécurité

En-têtes ajoutés : `X-Content-Type-Options: nosniff` et `Referrer-Policy: strict-origin-when-cross-origin`.
Pas de `X-Frame-Options`, volontairement : l'aperçu des annonces AdSense affiche le site dans un cadre. ✅ (local)

## 3. Tests effectués

- `npm run lint` (vérification TypeScript) et `npm run build` : OK.
- `npm run seo:check` sur la production : 50 pages, **2 erreurs** (dates) ; sur le build local : **0 erreur, 0 avertissement**.
- Test de navigation (accueil → article → retour) : styles appliqués, aucune erreur JavaScript.
- Captures avant/après : rendu identique hormis le tableau qui tient désormais dans l'écran.

## 4. Ce qui reste et qui bloque

| Élément | Qui | Statut |
| --- | --- | --- |
| Fusionner la PR #19 (dates, sitemap, /shop) | Propriétaire, sur GitHub | ⚪ |
| Pousser cette branche et ouvrir la PR (après #19) | Accord du propriétaire requis | ⚪ |
| Mesure réelle après déploiement : `seo:check` en production et `lab-vitals` | Après fusion | ⚪ |
| Search Console (indexation, Core Web Vitals) : non relu aujourd'hui, trois navigateurs Chrome connectés | Choix du navigateur | ⚪ |
| Vérifier à la main le lien Facebook | Propriétaire | ⚪ |

## 5. Fichiers modifiés et retour arrière

Fichiers : `next.config.ts`, `components/CoverImage.tsx`, `components/PostCard.tsx`, `components/Header.tsx`,
`app/(site)/page.tsx`, `app/(site)/blog/[slug]/page.tsx`, `app/(site)/about/page.tsx`, `lib/schema.ts`,
`app/globals.css`, `CLAUDE.md`, nouveau `scripts/lab-vitals.mjs`, ce rapport.

Retour arrière : rien n'est en production. Après fusion, « Revert » de la PR sur GitHub suffit. Pour désactiver
seulement le CSS intégré : retirer `inlineCss: true` de `next.config.ts`. Aucune donnée n'a été modifiée en base.
