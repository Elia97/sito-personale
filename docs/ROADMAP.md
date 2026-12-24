# Roadmap

> Elenco del codice da scrivere. Modello: **una milestone = una GitHub Milestone = N issue = N PR**
> (una issue = una PR = un commit squash). Ogni sezione `## Milestone N` è **bespoke**; le issue si
> implementano con `/metodo:pr <issue-number>`, mai inline da questo file.
>
> Due modi per aggiungere una milestone. Il **percorso bespoke**: si scrive una sezione
> `## Milestone N` qui sotto, poi `/metodo:milestone <N>` la semina — è la strada per tutto ciò che è
> pianificato in anticipo. Il **percorso rapido**: `/metodo:milestone <nome-template>` istanzia un
> blueprint del plugin `metodo` e lo **accoda** come milestone successiva, per i
> blueprint a cui si arriva a metà progetto e mai contro una sezione già scritta qui, dove creerebbe
> un doppione un numero più avanti.
>
> **Le regole di stima.** Una milestone di **sistema** vale **una giornata**, tranne le fondamenta,
> che valgono **mezza giornata** se il progetto parte dal template, perché il template porta già la
> base che costruirebbero. La **messa online** vale **due giornate** anche partendo dal template: è
> lì che il sito finito si prova per intero, e i difetti che ci emergono il template non li toglie.
> Il **front-end** si conta **mezza giornata per pagina**; una pagina già fatta da rifare su un
> design nuovo conta come nuova, fuori dalla stima già detta. Le **funzionalità con logica** si
> stimano a giudizio, per milestone: dopo le prime 3–5 milestone chiuse il resto si riconta al ritmo
> misurato, e la stima detta resta il tetto. Sono tutte **sforzo minimo** — le giornate
> effettivamente maturate si consolidano a fine periodo. Si stima
> per milestone, mai per sotto-task: sommare le stime dei sotto-task compra precisione apparente e
> costa accuratezza vera.
> La stima, che è un'offerta nel sistema e non un file di questo repo, è derivata dalla colonna
> `gg` qui sotto e non si scrive mai prima.

## Status

| # | Milestone | Fase | gg | Status |
|---|---|:-:|:-:|---|
| 1 | Fondamenta | 1 | 0,5 | 🟢 **done** — [milestone #1](https://github.com/Elia97/sito-personale/milestone/1), issue #3–#9 |
| 2 | Le pagine della grafica approvata | 1 | 5,5 | 🟢 **done** — [milestone #2](https://github.com/Elia97/sito-personale/milestone/2), issue #24–#32 e #36 |
| 3 | Che cosa si mostra prima di pubblicare | 1 | 1,5 | 🟢 **done** — [milestone #3](https://github.com/Elia97/sito-personale/milestone/3), issue #72–#76 |
| | **TOTALE** | | **7,5** | |

<!-- Legenda: 🔲 planned (non ancora seminata) · 🟡 seeded (issue aperte su GitHub) · 🟢 done (Milestone GitHub chiusa) -->

## Dipendenze

```text
1 (Fondamenta)
 └→ 2 (Le pagine della grafica approvata)
     └→ 3 (Che cosa si mostra prima di pubblicare)
```

## Milestone 1 — Fondamenta

**Fonte:** template foundations
**GitHub Milestone:** #1 (https://github.com/Elia97/sito-personale/milestone/1)
**Fase 1** · **0,5 gg**

Porta lo scaffold appena creato dai segnaposto a un progetto con la sua identità, deployabile,
indicizzabile e capace di ricevere un contatto. Ogni progetto ne ha bisogno esattamente una volta,
come **Milestone 1**: non si costruisce niente sopra uno scaffold che si chiama ancora
`vetrina`.

L'ordine non è arbitrario: il sotto-task 1 rinomina il progetto a cui tutti gli altri si
riferiscono, e il 2 rende verdi le preview, così i rimanenti si rivedono su un deploy vero invece
che in locale.

Le pagine della grafica approvata (P1–P8 e il menu, file Figma «portfolio — wireframe») non stanno
qui: sono la Milestone 2, con il copy della home e la navigazione vera. Il pannello dei contenuti
resta spento, senza le variabili `PANEL_*`: i testi si aggiornano nel codice.

| Sotto-task | Issue |
|---|---|
| chore(scaffold): personalizza il template per Elia Zarantonello | #3 |
| ci(ops): ambienti, secret e deploy da tag di release | #4 |
| feat(ui): traduci il design approvato in token e primitive | #5 |
| feat(seo): canonical, sitemap e dati strutturati per eliazarantonello.dev | #6 |
| feat(forms): collega il form di contatto alla casella vera | #7 |
| feat(ops): consenso, analytics e la CSP che li lascia passare | #8 |
| fix(content): pagine legali, pagine d'errore e gli ultimi segnaposto | #9 |

### 1.1 chore(scaffold): personalizza il template per Elia Zarantonello

Il repo nasce da `Elia97/vetrina` e porta ancora i suoi segnaposto. Qui si sostituiscono:
non si riscrive lo scaffold. La superficie completa è `README.md` § Cosa tocca il rebranding, che
questa milestone divide fra i sotto-task 1, 3 e 7. Il dominio è `eliazarantonello.dev`, e i dati
della persona sono quelli del piè di pagina approvato, non di un brief: «Elia Zarantonello ·
sviluppatore web · Susegana (TV) · P. IVA 05606550266» e `email@eliazarantonello.dev`. Telefono e
via non ci sono: si chiedono a Elia, o si tolgono dove il piè di pagina non li mostra.

Qui si riattiva dependabot: è in pausa dalla creazione del repo
(`open-pull-requests-limit: 0`) proprio fino a questo sotto-task.

Checklist:
- [ ] `package.json#name` e `release-please-config.json` rinominati — il nome trapela nel changelog
- [ ] `src/lib/site.ts`: nome, descrizione, CTA e legali; le voci di nav restano sulle pagine che esistono, perché `check:routes` rifiuta un link a una pagina che non c'è; `SITE.social`, che arriva vuoto, con i profili di Elia o lasciato vuoto di proposito
- [ ] `src/lib/company.ts` completo con i dati della persona: alimenta la riga legale del footer, `/contatti` e il JSON-LD
- [ ] `SITE_URL=https://eliazarantonello.dev` nell'ambiente di produzione di Vercel, da cui `src/lib/site-url.ts` ricava `SITE.url`, e il redirect da `www.eliazarantonello.dev` in `vercel.json`
- [ ] `DEFAULT_LOCALE` in `src/lib/site.ts` e `i18n.locales` in `astro.config.mjs` corrispondono alle lingue del progetto; se non si parte dall'italiano, anche la chiave di `SITE.localeTags` e il dizionario `src/i18n/strings/it.ts`
- [ ] `public/favicon.svg` e `public/favicon.ico` sostituiti, poi `pnpm gen:icons` rigenera le tre icone PNG del manifest
- [ ] `public/og-default.png` sostituito (1200×630), con `SITE.defaultOgImageSize` e l'alt `seo.defaultOgImageAlt`
- [ ] Dependabot riattivato (rimosse le tre righe `open-pull-requests-limit: 0`: sul gruppo `officina` e sulle due voci fuori dal gruppo)
- [ ] `pnpm run ci` e `pnpm run build` verdi

### 1.2 ci(ops): ambienti, secret e deploy da tag di release

dipende da: 1.1

Sviluppo, preview e produzione su Vercel, CI su ogni PR, produzione che esce **solo da un tag di
release**. Il cancello (`README.md` § Come nasce un progetto, passi 7–10) non è ancora fatto: qui
si fa, con Elia per gli account — il riallineamento al template, `bootstrap-github.sh`, che su un
repository privato chiede GitHub Pro, il progetto Vercel, i secret e `gh workflow enable
release-please.yml` — e poi si verifica che la catena regga davvero.
Senza `RELEASE_PLEASE_TOKEN` la release PR non riceve mai il check `ci` e non si può mergiare: è
l'unico secret la cui assenza sembra che vada tutto bene.

Checklist:
- [ ] Il template riallineato (passo 7: si leggono le differenze, non si fa merge)
- [ ] Release-please riacceso con `gh workflow enable release-please.yml`
- [ ] Progetto Vercel collegato; `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` e `RELEASE_PLEASE_TOKEN` presenti (`gh secret list`)
- [ ] Nessun *Ignored Build Step* impostato dalla dashboard di Vercel: lo dichiara `ignoreCommand` in `vercel.json`, e due fonti per la stessa regola divergono
- [ ] `bash scripts/bootstrap-github.sh` rieseguito e verde (ruleset, squash-only, permessi Actions)
- [ ] Un push su un branch produce un deploy di preview verde, uno su `main` no: la produzione esce dal tag

### 1.3 feat(ui): traduci il design approvato in token e primitive

Il design system reso in codice. **Non è lavoro di design**: è la trasposizione di un design
approvato in `src/styles/tokens.css` e nelle primitive di interfaccia. `tokens.css` è l'unico file
che il rebranding tocca — i nomi semantici in `light.css` e `dark.css` restano come sono. La fonte
è il kit «portfolio — kit» in Figma (D55), con la direzione «da frontiera» (D45); i gradini
`brand-300`, `neutral-300` e `neutral-400` esistono già nel template, e qui prendono i valori del
kit. Le misure dei titoli sono un tratto dell'identità (D40): dove i ruoli di `Heading` le
rimpiccioliscono, vince il kit.

Checklist:
- [ ] Palette del brand in `src/styles/tokens.css`; `SITE.themeColor` uguale a `--background` nei due temi (lo verifica `src/styles/theme-color.test.ts`)
- [ ] Webfont collegato con l'API font di Astro su `--font-stack-base` e `--font-stack-display`, se ce n'è uno
- [ ] Primitive coerenti col design system, nessun valore fisso fuori dai token
- [ ] Le animazioni rispettano `prefers-reduced-motion`
- [ ] Chiaro e scuro verificati sulla chrome vera, non solo su una pagina di componenti

### 1.4 feat(seo): canonical, sitemap e dati strutturati per eliazarantonello.dev

dipende da: 1.1

Head, canonical, Open Graph, sitemap, `robots.txt` e il JSON-LD che descrive questa attività
specifica. I deploy di preview devono mantenere il loro `X-Robots-Tag: noindex`: una preview che si
posiziona fa concorrenza alla produzione.

Checklist:
- [ ] Canonical assoluti coerenti con `SITE.url`
- [ ] Open Graph con il vero `og-default.png` come fallback
- [ ] `sitemap.xml` e `robots.txt` corretti per le lingue del progetto
- [ ] JSON-LD `Person` coi dati di Elia: il sito porta il nome di una persona, non di un'azienda (D9), e `src/lib/seo/json-ld.ts` oggi costruisce solo `Organization` e `LocalBusiness`
- [ ] `hreflang` reciproci con `x-default`, se il progetto è multilingua
- [ ] `*.vercel.app` ancora in `noindex`

### 1.5 feat(forms): collega il form di contatto alla casella vera

dipende da: 1.2

In sviluppo il form funziona senza configurazione, perché il fornitore non fa niente ma lo dice.
Qui si fa spedire davvero. Verifica DKIM, SPF e DMARC del dominio mittente **prima** del go-live:
senza, la produzione rifiuta di spedire per costruzione, e un record DNS mancante si manifesta come
silenzio invece che come errore. Qui si collega l'invio; i campi del modulo guidato di P6 e lo
stato di P7 sono della Milestone 2.

Checklist:
- [ ] Valori `CONTACT_*` impostati; `BREVO_API_KEY` impostata in locale e nel progetto Vercel (solo server)
- [ ] Dominio mittente verificato in Brevo (DKIM, SPF, DMARC)
- [ ] Rate limiting provato sulla preview deployata, non solo negli unit test
- [ ] Un invio vero arriva in `email@eliazarantonello.dev`, e il reply-to è utilizzabile

### 1.6 feat(ops): consenso, analytics e la CSP che li lascia passare

dipende da: 1.2

Niente parte finché non è configurato: senza variabili d'ambiente il sito non mostra nessun banner,
non carica nessun tag e non scrive nessun cookie non essenziale. **La CSP non si tocca**: la policy
si genera in fase di build da `src/lib/csp/directives.ts`, che contiene già gli host di GTM e
iubenda, e `vercel.json` porta solo `frame-ancestors` — allargarla lì fa fallire
`src/vercel-headers.test.ts`. Un fornitore in più va in `directives.ts`
(`docs/guides/deploy-ops.md` § Tracciamento e Consent Mode v2). Il passo che si sbaglia è un altro:
una variabile Sensitive arriva alla build come la stringa letterale `[SENSITIVE]`.

Il portfolio misura le visite con GA4, dietro il consenso di iubenda (D62): l'account iubenda e il
contenitore GTM li apre Elia.

Checklist:
- [ ] `PUBLIC_GTM_ID`, `PUBLIC_IUBENDA_SITE_ID`, `PUBLIC_IUBENDA_COOKIE_POLICY_ID` impostate come variabili **Plain**, mai Sensitive
- [ ] Verificato su una preview, accettando e rifiutando, con GA4 Realtime e la console aperti: prima del consenso a Google non arriva niente, e la CSP non blocca nessuna richiesta
- [ ] I default di Consent Mode v2 restano negati

### 1.7 fix(content): pagine legali, pagine d'errore e gli ultimi segnaposto

dipende da: 1.1, 1.6

Gli ultimi segnaposto: il passaggio di `/privacy` e `/cookie-policy` dalle bozze segnaposto ai
documenti ospitati, e le pagine d'errore. Il copy della home è P1, nella Milestone 2; i dati della
persona li ha già scritti l'1.1. `termini` non ha un corrispettivo ospitato e resta dietro il suo avviso «da rivedere
legalmente» finché qualcuno non lo rivede.

Checklist:
- [ ] Id delle policy iubenda impostati — `/privacy` e `/cookie-policy` risolvono ai documenti ospitati
- [ ] `/termini` rivisto, o il suo avviso di bozza lasciato lì di proposito
- [ ] Le pagine 404 e 500 parlano di questo progetto, non di un template
- [ ] `pnpm run check:placeholders` pulito: un segnaposto rimasto in `site.ts`, `company.ts` o nei dizionari ferma il deploy di produzione

## Milestone 2 — Le pagine della grafica approvata

**Fonte:** la grafica approvata, file Figma «portfolio — wireframe»
**GitHub Milestone:** #2 (https://github.com/Elia97/sito-personale/milestone/2)
**Fase 1** · **5,5 gg**

Porta sul sito tutte le pagine della grafica approvata (D45–D58): da P1 a P8 e il menu, come stanno
sulle pagine «Design — 1440» e «Design — 390» del file «portfolio — wireframe», con le note
d'interazione accanto a ogni pagina e i quattro «Design — prototipo …» per ciò che si muove. I
componenti vengono dal kit «portfolio — kit» (D55), già nei token con l'1.3; i testi sono quelli
della grafica. Ogni pagina ha almeno un'interazione legata al suo messaggio (D49), e a 390 ogni
sezione sta il più possibile in uno schermo (D54).

**Ogni pagina nasce nel pannello.** Il contenuto di una pagina sta in `src/content/`, come pagina a
sezioni da `pnpm gen:collection` e `pnpm gen:section`, con le etichette nello schema e la voce nei
registri di `src/lib/panel/`; i lavori sono una collection piatta, lista e dettaglio. Così l'ultimo
sotto-task accende il pannello su pagine vere, non sulla sezione Hero dello scaffold (D67). La
homepage è già una pagina a sezioni: la sua Hero, un esempio, si riscrive come la testata della
grafica.

**I segnaposto.** Lo sviluppo non aspetta i materiali (D59): la foto e il testo della persona, le
schermate di PMLI, ABC Monitor e Buondy e i siti di prima arrivano dopo, e intanto al loro posto c'è
un segnaposto che si vede come tale, mai un testo o un'immagine finti che sembrino veri. Un
materiale che arriva si cambia dal pannello, senza codice. La testimonianza della home non c'è
finché non arriva.

**Il menu cresce con le pagine.** `check:routes` rifiuta un link a una pagina che non esiste: ogni
sotto-task aggiunge a `SITE.nav` la voce della pagina che porta.

| Sotto-task | Issue |
|---|---|
| feat(ui): testata, menu e piè di pagina della grafica | #24 |
| feat(content): i lavori, con la lista e il caso studio | #25 |
| feat(content): il caso di Smoothie Communicate, con i siti dell'agenzia | #26 |
| feat(content): la home | #27 |
| feat(content): la pagina per le agenzie | #28 |
| feat(content): la pagina Come lavoro | #29 |
| feat(content): la pagina Software su misura | #30 |
| feat(forms): Contatti e il messaggio inviato | #31 |
| feat(ops): accendi il pannello dei contenuti | #32 |
| feat(ui): il sipario fra le pagine | #36 |

### 2.1 feat(ui): testata, menu e piè di pagina della grafica

La cornice di ogni pagina, prima delle pagine: il marchio, le voci, il menu a tutto schermo a 390 e
il piè di pagina, come li disegna la grafica, nei due temi. La luce del menu segue il puntatore a
1440 e l'inclinazione del telefono a 390, anche su iPhone, dove l'accesso all'orientamento si chiede
con un gesto (D53). La struttura è senza fili (D48): la griglia resta invisibile, con i contenuti a
136 px a 1440. Il menu si ridisegna sul comportamento che c'è già in
`src/lib/motion/mobile-nav.ts` — la trappola del fuoco, `inert` sulla pagina sotto, il ritorno del
fuoco —, senza riscriverlo.

Checklist:
- [ ] Testata e piè di pagina sulla grafica, a 1440 e a 390, in chiaro e in scuro
- [ ] Il comportamento di `src/lib/motion/mobile-nav.ts` resta, verificato sul markup nuovo: il fuoco resta nel menu aperto e torna al bottone che l'ha aperto
- [ ] La luce del menu segue il puntatore e l'inclinazione; senza permesso, o con il movimento ridotto, resta ferma
- [ ] Le voci di `SITE.nav` sono solo quelle delle pagine che esistono
- [ ] `pnpm run ci` e `pnpm run build` verdi

### 2.2 feat(content): i lavori, con la lista e il caso studio

dipende da: 2.1

P2, la lista dei lavori, e P3, il caso studio, per PMLI, ABC Monitor e Buondy: una collection
piatta a schema condiviso, `/lavori` e `/lavori/<slug>`, sul percorso del blueprint
`content-section`. Il caso segue la grafica nell'ordine racconto, prove, dati: testata con la
schermata, il problema, la soluzione, il risultato con un dato grande, i dati in fondo e il
contatto. La lista ha l'interazione del suo prototipo. Il caso di Smoothie Communicate sta nella
stessa collection, ma la sua pagina è la 2.3.

Checklist:
- [ ] Collection generata con `pnpm gen:collection`, schema con le etichette, voce in `src/lib/panel/collections.ts`
- [ ] Le tre voci con i testi della grafica e le schermate come segnaposto
- [ ] `/lavori` come la grafica, con l'interazione del prototipo della lista, a 1440 e a 390
- [ ] `/lavori/<slug>` come la grafica, con `Breadcrumb` e il JSON-LD del percorso
- [ ] Le pagine nella sitemap, con titolo e descrizione propri
- [ ] `pnpm run ci` e `pnpm run build` verdi

### 2.3 feat(content): il caso di Smoothie Communicate, con i siti dell'agenzia

dipende da: 2.2

Il caso della collaborazione con l'agenzia, che non ripete il sito dell'agenzia (D51): la testata
con la schermata del suo sito, il problema, la soluzione, i tre numeri del risultato, i siti dei
suoi clienti come galleria di schede, che a 390 scorre in orizzontale (D54), i dati e il contatto
per le agenzie. Il lavoro per l'agenzia si cita con la committenza, mai con tariffe o importi, e
nessun materiale riservato del cliente entra nel repository (D5).

Checklist:
- [ ] La voce `smoothie-communicate` della collection, con i campi in più che servono solo a lei facoltativi nello schema
- [ ] I siti come schede con schermata, nome, servizio, una riga e link; la riga dei ruoli una volta sola sopra la galleria
- [ ] A 390 la galleria scorre in orizzontale, con un fuoco da tastiera visibile su ogni scheda
- [ ] `pnpm run ci` e `pnpm run build` verdi

### 2.4 feat(content): la home

dipende da: 2.2, 2.3

P1: la testata con il suo solo momento immersivo (D45, D46), i tre servizi con la prova che rimanda
al caso, i lavori come lista di righe che si apre una voce alla volta, con il caso di Smoothie
Communicate come stato aperto della sua riga (D47), come lavoro, chi sono e il banner finale. A 390
i servizi scorrono in orizzontale e i passi si sfogliano uno alla volta (D52, D54). La piega è a
800 px (D50).

Checklist:
- [ ] La Hero riscritta come la testata della grafica, e le altre sezioni aggiunte con `pnpm gen:section`, ciascuna nel registro del pannello
- [ ] La lista dei lavori si apre una voce alla volta, accessibile come le card che si aprono della guida `docs/guides/ui-components.md`
- [ ] Il momento immersivo della testata rispetta `prefers-reduced-motion` e non sposta il contenuto
- [ ] Chi sono con la foto come segnaposto, la testimonianza assente
- [ ] Lighthouse mobile ≥ 95 sulla preview
- [ ] `pnpm run ci` e `pnpm run build` verdi

### 2.5 feat(content): la pagina per le agenzie

dipende da: 2.3

P4, `/per-le-agenzie`: la testata «il cliente resta tuo», i quattro termini, i tre passi del lavoro
insieme, il caso dell'agenzia, che porta alla sua pagina, e il banner.

Checklist:
- [ ] La pagina a sezioni con le sezioni della grafica, nel pannello
- [ ] L'interazione della pagina dalla sua nota, a 1440 e a 390
- [ ] `pnpm run ci` e `pnpm run build` verdi

### 2.6 feat(content): la pagina Come lavoro

dipende da: 2.1

P5, `/come-lavoro`: i cinque passi che si accendono uno alla volta con la sezione ferma allo
scorrimento, e «Chi aggiorna i contenuti» in inchiostro, con il titolo scritto nel pannello che
sale nell'anteprima illuminata del sito (D49), come nel prototipo «Design — prototipo Come lavoro».
A 390 i passi si sfogliano uno alla volta (D52).

Checklist:
- [ ] La pagina a sezioni con le sezioni della grafica, nel pannello
- [ ] I passi che si accendono allo scorrimento; con il movimento ridotto, tutti accesi e niente sezione ferma
- [ ] A 390 i passi si cambiano toccando il numero, con uno swipe o con le frecce
- [ ] `pnpm run ci` e `pnpm run build` verdi

### 2.7 feat(content): la pagina Software su misura

dipende da: 2.2

P8, `/software-su-misura`: le quattro situazioni in cui serve, i lavori come tre schede piccole che
portano ai loro casi, i tre passi di come si comincia, che cosa resta a te e il banner. A 390 i
lavori scorrono in orizzontale (D54); l'interazione è quella del suo prototipo.

Checklist:
- [ ] La pagina a sezioni con le sezioni della grafica, nel pannello
- [ ] Le schede dei lavori lette dalla collection della 2.2, non ricopiate
- [ ] L'interazione del prototipo, a 1440 e a 390
- [ ] `pnpm run ci` e `pnpm run build` verdi

### 2.8 feat(forms): Contatti e il messaggio inviato

dipende da: 2.1

P6 e P7 sulla grafica. Il modulo spedisce già dalla 1.5; qui prende la forma della grafica, con i
suoi stati, e il tempo di risposta sotto il bottone d'invio. Dopo l'invio, P7: il titolo con il
tempo di risposta, i due passi che seguono e l'invito a guardare i lavori.

Checklist:
- [ ] `/contatti` come la grafica, con gli stati del modulo: vuoto, errore, invio in corso, inviato
- [ ] P7 come la grafica, raggiunto solo da un invio riuscito
- [ ] L'interazione del prototipo di Contatti, a 1440 e a 390
- [ ] Un invio vero dalla preview arriva in `email@eliazarantonello.dev`
- [ ] `pnpm run ci` e `pnpm run build` verdi

### 2.9 feat(ops): accendi il pannello dei contenuti

dipende da: 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8

Il pannello si accende dal vivo su tutte le pagine della milestone (D67), con Elia per gli account:
la GitHub App del sito e le variabili, come in `docs/guides/content-collections.md` § Le variabili e
la GitHub App di un sito. È il primo sito nato dal template con il pannello acceso: quello che la
prova trova di sbagliato nel pacchetto o nel template si scrive come issue lì, non si aggira qui.

Checklist:
- [ ] La GitHub App del sito, con Contents e Pull requests in scrittura e Deployments in lettura, installata sulla sola repo
- [ ] Le variabili `PANEL_*` e `CLOUDINARY_URL` su Vercel, Plain, in produzione e nelle preview
- [ ] L'accesso con il link via email arriva solo agli indirizzi di `PANEL_ALLOWED_EMAILS`
- [ ] Salva, anteprima, Pubblica e unione automatica provati su un testo e su una foto
- [ ] La release di soli contenuti si unisce da sola, dal secondo tag
- [ ] `pnpm run ci` e `pnpm run build` verdi

## Milestone 3 — Che cosa si mostra prima di pubblicare

**Fonte:** la revisione del sito prima di pubblicarlo
**GitHub Milestone:** #3 (https://github.com/Elia97/sito-personale/milestone/3)
**Fase 1** · **1,5 gg**

Prima di passare a `eliazarantonello.dev` il sito mostra soltanto ciò che è finito, dice chi è Elia e che
cosa ha fatto in ogni lavoro, e con che cosa lavora (D100–D104). Il pannello smette di essere un lavoro
fra gli altri e diventa il motivo per lasciare WordPress: una sezione nella home e una pagina sua. La
home, in ordine: testata, servizi, pannello, lavori, stack, come lavoro, chi sono, chiusura.

La foto e il testo di «Chi sono» sono materiali: quando arrivano si cambiano dal pannello, senza una
issue. I due riferimenti visivi stanno nella cartella del progetto, fuori dal repository.

L'ordine: 3.1, 3.4, 3.5, 3.2, 3.3. La 3.1 toglie per prima ciò che non è vero.

| Sotto-task | Issue |
|---|---|
| fix(content): solo lavori finiti, con stati e link veri | #72 |
| feat(content): per chi, ruolo e tecnologie su ogni lavoro | #73 |
| feat(content): lo stack a strati, nella home e per le agenzie | #74 |
| feat(content): la pagina «Da WordPress ad Astro», con il pannello fuori dai lavori | #75 |
| feat(content): nella home il pannello esce dagli strati del sito | #76 |

### 3.1 fix(content): solo lavori finiti, con stati e link veri

Il sito mostra soltanto lavori finiti (D101): il caso di Smoothie Communicate, con i suoi siti online,
e ABC Monitor. Quelli che non lo sono restano salvati in bozza, senza perdere i testi. `pickWorks`
ferma la build su un lavoro che non è pubblicato: le bozze e i rimandi che le citano cambiano nella
stessa PR. Insieme si correggono le frasi che non sono vere e la testata, che dice chi è Elia.

Checklist:
- [ ] `draft: true` su `pmli` e `buondy`; nessuna pagina, sezione o situazione li nomina più
- [ ] Dal caso di Smoothie Communicate esce la scheda di O'Guns, con i conteggi e le frasi sull'ecommerce; i siti dei clienti online sono quattro. Esce anche il racconto del passaggio da WordPress (D100)
- [ ] Home, «Che cosa faccio»: Smoothie Communicate prova i siti, ABC Monitor il software; l'ecommerce resta senza prova e porta a Contatti, con `proof` facoltativo nello schema e una miniatura che non nomina un lavoro
- [ ] Home, testata: «Sono Elia Zarantonello, sviluppatore full-stack: progetto e costruisco siti, ecommerce e gestionali, dall'interfaccia al database.» e la riga «Disponibile per nuovi lavori», un campo facoltativo dello schema; chiusura «Hai un progetto da costruire?»
- [ ] Per le aziende e Software su misura: le prove sono i soli lavori pubblicati; le prenotazioni rimandano al caso di Smoothie Communicate, dove c'è ItaJourney, e ciò che non ha una prova invita a scrivere
- [ ] La pagina dei lavori mostra i filtri solo sopra i tre lavori
- [ ] `pnpm run ci` e `pnpm run build` verdi

### 3.2 feat(content): per chi, ruolo e tecnologie su ogni lavoro

dipende da: 3.1

Che cosa ha fatto Elia in un lavoro, e per chi, oggi si legge soltanto aprendo il caso, fra i dati.
Sale nella lista e nella testata del caso, con le tecnologie come etichette. In un caso con il disegno
di altri il ruolo lo dice: il disegno fa parte dell'offerta (D101), non dei lavori in cui non c'è.

Checklist:
- [ ] `src/lib/schemas/works.ts`: per chi e ruolo in breve, e `stack` come elenco al posto della frase; etichette e suggerimenti del pannello compresi
- [ ] La lista dei lavori mostra per chi e ruolo sotto il nome, anche a riga chiusa; a riga aperta anche le tecnologie
- [ ] Il caso di Smoothie Communicate mostra già nella lista i nomi dei suoi siti
- [ ] La testata del caso porta per chi e ruolo; le stesse etichette delle tecnologie nei dati
- [ ] Le tecnologie di ogni lavoro vengono dal suo codice, non da quelle offerte in generale
- [ ] A 390 e a 1440, in chiaro e in scuro; il movimento della lista resta com'è
- [ ] `pnpm run ci` e `pnpm run build` verdi

### 3.3 feat(content): lo stack a strati, nella home e per le agenzie

«Con che cosa lavoro»: cinque strati, da quello che si vede a dove gira, e tre bottoni, Siti, Ecommerce
e Software, che accendono le tecnologie di quel lavoro (D104). Il riferimento è la prova nel browser,
`documenti/2026-12-23-prova-pannello-e-stack/index.html` nella cartella del progetto, versione «A · A
strati»; la versione B non si costruisce. Non va nella pagina per le aziende (D102).

Checklist:
- [ ] Una sezione da `pnpm gen:section` nella home, dopo i lavori, e la stessa nella pagina per le agenzie, dopo «Come lavoriamo»; strati, tecnologie e tipi di lavoro si cambiano dal pannello
- [ ] Che cosa è acceso non lo dice solo il colore: una tecnologia spenta si riconosce anche con un lettore di schermo
- [ ] Senza JavaScript tutte le tecnologie sono accese e i bottoni non ci sono
- [ ] A 390 e a 1440, in chiaro e in scuro, con il movimento ridotto
- [ ] `pnpm run ci` e `pnpm run build` verdi

### 3.4 feat(content): la pagina «Da WordPress ad Astro», con il pannello fuori dai lavori

dipende da: 3.1

Il pannello è un prodotto di Elia, ed è l'argomento per chi ha un sito in WordPress (D101, D102). Ha una
pagina sua, `/da-wordpress-ad-astro`, e lascia i lavori: `/pannello` è già l'accesso al pannello vero.
La pagina dice, in ordine: la promessa, cambi tecnologia e continui ad aggiornare il sito; che cosa
cambia per te; che cosa il pannello non fa; come si passa; la prova, questo sito e il codice pubblico; il
contatto. **La grafica si prova nel browser e si approva prima del codice**, come per la pagina delle
aziende (D95).

Checklist:
- [ ] La prova nel browser, a 1440 e a 390, approvata
- [ ] La pagina da `pnpm gen:collection` e `pnpm gen:section`, con titolo, descrizione e dati strutturati suoi
- [ ] «Che cosa non fa» è scritto chiaro: il disegno non si cambia dal pannello, non si installano plugin, una sezione nuova si sviluppa
- [ ] Il lavoro `pannello` esce dalla collection; la sezione della pagina per le agenzie prende da sé testi e schermate e porta alla pagina nuova; `/lavori/pannello` rimanda lì
- [ ] Il primo problema della pagina per le aziende porta alla pagina nuova; l'esempio di Come lavoro è questo sito. I siti che usano un altro pannello non fanno da prova a questo
- [ ] Il link nel piè di pagina; il menu resta di cinque voci
- [ ] `pnpm run ci` e `pnpm run build` verdi

### 3.5 feat(content): nella home il pannello esce dagli strati del sito

dipende da: 3.4

La sezione nuova della home, fra i servizi e i lavori: «Lascia WordPress, non l'autonomia.» (D102, D103).
Gli strati sotto il sito cambiano fra WordPress e Astro; premendo il sito il pannello esce dalla pila, e
da lì chi visita riscrive il titolo e il testo della sezione. «Chiudi» rimette tutto com'era. Il
riferimento è `documenti/2026-12-23-prova-pannello-e-stack/index.html`, la prima sezione. L'invito porta
alla pagina «Da WordPress ad Astro», che deve esistere: `check:routes` rifiuta il link prima.

Checklist:
- [ ] La sezione da `pnpm gen:section`, con i testi, i due stati e i nomi degli strati nel pannello
- [ ] Il movimento in `src/lib/motion/`, con i suoi test: apre, riscrive, salva, pubblica per prova, chiude e ripristina
- [ ] Quello che si scrive resta sullo schermo di chi scrive: nessuna richiesta, niente salvato, solo testo e mai HTML
- [ ] Da tastiera: si apre, il fuoco entra nel pannello, Esc chiude e lo riporta al sito; il pannello chiuso è `inert`
- [ ] Senza JavaScript la sezione mostra lo stato con Astro, senza comandi; con il movimento ridotto non si anima
- [ ] Il titolo della pagina resta quello del contenuto per chi cerca e per i lettori di schermo all'arrivo
- [ ] A 390 il titolo resta sopra il pannello mentre si scrive; a 390 e a 1440, in chiaro e in scuro; Lighthouse mobile almeno 95
- [ ] `pnpm run ci` e `pnpm run build` verdi
