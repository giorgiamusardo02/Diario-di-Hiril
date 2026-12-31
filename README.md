# Diario di Hiril

Diario interattivo D&D di Hiril, druida Elfo Alto del Circolo della Luna,
Guardiano della Volpe Argentata nella Compagnia dei Sette. Tema rosa.

Sezioni: **Bestiario** (le 43 bestie trasformabili dell'Appendice B del
Manuale del Giocatore 2024, con schede statistiche, preferite, forme
conosciute e Forma Selvatica), **Scheda** (azioni con Randello incantato sul
bastone ferrato, incantesimi, inventario, compagno, tratti, background, note,
extra, riposi), **Manuale** (SRD 5.2.1 in italiano leggibile pagina per
pagina, più indice di ricerca del Manuale del Giocatore 2024), **Dadi** 3D
rosa con pool misto e tiri rapidi, **Extra** (diario con storia, sessioni,
lore e luoghi, personaggi e party, note e schizzi; progressione del druido;
backup). L'**Indice** si apre dalla barra in alto, a destra.

## Struttura

```
index.html                  pagina unica della web app
manifest.webmanifest        nome, colori e icona per l'installazione sul telefono
sw.js                       service worker: cache offline propria (diario-hiril-v1)
.nojekyll                   dice a GitHub Pages di servire i file così come sono
.gitignore                  file da non pubblicare
css/theme.css               colori rosa, font, variabili di tema
css/styles.css              tutta la formattazione dell'interfaccia
js/manuale-config.js        collegamento alla propria copia del Manuale (vuoto, vedi sotto)
js/seed.js                  dati iniziali di Hiril: scheda, storia, lore, compagni
js/app.js                   interfaccia e funzioni: pagine, scheda, dadi 3D, salvataggio
js/bootstrap.js             avvio: asset, caricamento pigro dell'SRD, menù
js/party-photos.js          foto dei compagni della Compagnia
js/bestiario-data.js        le 43 bestie con schede statistiche
js/bestiario-imgs.js        elenco delle illustrazioni del Bestiario
js/indice-manuale.js        indice di ricerca del Manuale: parola -> pagine, senza estratti
js/srd-search.js            indice di ricerca nel testo dell'SRD 5.2.1
js/srd-pages.js             testo dell'SRD 5.2.1 pagina per pagina, letto dentro l'app
assets/                     foto di Hiril, sfondo Bosco Frondoso, mappe,
                            assets/bestiario/ con le 8 illustrazioni presenti nel manuale
data/backup.json            stato iniziale completo, importabile da Extra
dati/backup.json            backup automatico dei dati salvati dalla web app su GitHub
app-source/                 sorgenti dello Space Muse (client, server, drizzle):
                            servono a ricreare lo stesso diario dentro Muse
```

## Come funzionano i file

La web app è statica: `index.html` carica CSS e JavaScript in ordine.
`js/seed.js` installa i dati iniziali e gli asset; `js/app.js` disegna le
pagine e gestisce modifiche, dadi e salvataggio. Indice del Manuale,
Bestiario e foto party sono caricati subito; ricerca e testo SRD si caricano
solo quando servono (`js/bootstrap.js`). Il service worker (`sw.js`) mette in
cache i file dell'app con nome proprio `diario-hiril-v1`, così l'app si apre
anche offline e non si confonde con altre app sullo stesso dominio.

A ogni pubblicazione di file cambiati, alza il numero di versione: il `?v=1`
nei riferimenti di `index.html` e di `js/bootstrap.js`, e il nome della cache
in `sw.js` (`diario-hiril-v2`, e così via). Così i browser prendono la
versione nuova invece di quella in cache.

## Pubblicare su GitHub Pages

1. Crea un repository su GitHub (per esempio `diario-di-hiril`).
2. Carica **il contenuto di questa cartella** nella radice del repository:
   `index.html` deve stare nella radice, non dentro una sottocartella.
3. Nel repository apri **Settings -> Pages** e scegli di pubblicare dal
   branch principale (`main`), cartella radice (`/ (root)`).
4. Dopo qualche minuto l'app è online all'indirizzo Pages del repository.
   Da telefono si può aggiungere alla schermata Home come app.

Prima di rendere pubblico il repository, controlla cosa contiene: con un
repository pubblico, dati di gioco, foto e storia sono visibili a chiunque
abbia il link. In questo pacchetto non ci sono credenziali né link privati,
e non va mai aggiunto il PDF del Manuale del Giocatore.

## Salvataggio e backup

- La web app salva **nel browser del dispositivo** (`localStorage`, chiave
  `diario-hiril-v1`). Telefono e computer non si sincronizzano da soli, e
  cancellare i dati del browser cancella anche il diario salvato lì.
- Da **Extra** puoi **esportare un backup JSON** (`diario-hiril-backup.json`)
  e **importarlo** su un altro dispositivo o dopo una cancellazione.
  `data/backup.json` in questa cartella è lo stato iniziale: importandolo si
  torna alla scheda di partenza.
- Le foto caricate nell'app (party, mappe, compagno, bestiario) sono salvate
  nel browser ed entrano nel backup JSON. Sono accettate solo immagini
  incorporate in formato rigoroso: un backup manomesso non può far passare
  contenuti strani nelle foto.
- **Backup automatico su GitHub** (come nel Diario di Irath): in Extra →
  Contenuti extra e backup → Backup GitHub puoi incollare una volta un token
  fine-grained (solo questo repository, Contents read/write), salvato solo
  nel browser del dispositivo. Da quel momento ogni modifica si salva da
  sola, dopo pochi secondi, anche in `dati/backup.json` nel repository
  pubblico; all'apertura, se quel backup è più recente dei dati locali, la
  web app lo segnala e offre il ripristino. Pulsanti: Salva ora su GitHub,
  Ripristina da GitHub, Rimuovi token. Il token non va mai scritto nel
  codice, nel repository o in chat. Non sovrascrivere `dati/backup.json` a
  mano: è la copia più recente della scheda.

## Manuale del Giocatore 2024

Nel pacchetto non c'è il PDF del Manuale e non ci sono link alla copia di
nessun altro. La sezione **Manuale** contiene:

- l'**SRD 5.2.1** in italiano, leggibile qui dentro pagina per pagina, con
  ricerca, segnalibri e PDF ufficiale;
- l'**indice di ricerca** del Manuale del Giocatore 2024 (parola -> pagine,
  capitoli e segnalibri con numeri di pagina), senza estratti di testo.

Per leggere anche il Manuale del Giocatore da dentro l'app, chi ospita questa
copia collega la **propria copia personale**: carica il proprio manuale sul
proprio spazio personale (per esempio il proprio Drive), diviso in 8 parti
(pag. 1-49, 50-98, 99-147, 148-196, 197-245, 246-294, 295-343, 344-390),
e incolla i link di lettura delle 8 parti in `js/manuale-config.js`, uno per
riga `url: ""`. Da quel momento capitoli, segnalibri e risultati di ricerca
si aprono alla pagina giusta della propria copia. Senza configurazione, la
sezione mostra i numeri di pagina e la lettura resta quella dell'SRD.

## Rapporto con lo Space Muse

`app-source/` contiene i sorgenti dello Space Muse con la stessa interfaccia
e gli stessi dati iniziali: chi ha Muse può ricreare lì il diario, dove il
salvataggio va sul server dello Space. Le due copie **non si sincronizzano
automaticamente**: lo Space salva sul suo server, la web app nel browser del
dispositivo. Per spostare i dati da una copia all'altra si usa
l'esportazione/importazione del backup JSON da Extra. Le dipendenze
`@hatch/space-sdk` e `lucide-react` in `app-source/package.json` sono fornite
dal runtime Muse (segnate con `*`): non vanno installate a mano.


## Nota su questa copia GitHub

Le immagini della web app sono incorporate in `js/assets.js` come data URI,
come nel Diario di Irath (`assets.js`), così il repository contiene solo file
di testo. Gli asset binari originali di `app-source/` non sono inclusi in
questa copia: restano nel pacchetto originale e nelle immagini incorporate.
L'icona installabile è `assets/icon.svg`.
