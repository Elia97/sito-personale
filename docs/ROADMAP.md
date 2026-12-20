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
| | **TOTALE** | | **0,5** | |

<!-- Legenda: 🔲 planned (non ancora seminata) · 🟡 seeded (issue aperte su GitHub) · 🟢 done (Milestone GitHub chiusa) -->

## Dipendenze

```text
1 (Fondamenta)
 └→ 2 (Le pagine della grafica approvata), da scrivere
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
