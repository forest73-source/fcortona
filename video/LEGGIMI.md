# Video reel di Cortona Francesca — istruzioni per chi li monta

> Per Muse: la regola completa (stile, gancio, regia, controlli) è in `video/REGOLA-MUSE.md`.

Questa cartella serve a fare da soli reel come quelli già approvati da Francesca.
Leggi tutto prima di cominciare.

## Chi è e cosa si promuove
Cortona Francesca, pittrice (cortonafrancesca.it): oli e pigmenti fotoluminescenti che
di giorno sono neutri e al buio si accendono; serie Innocence I, II, III; gli Arcani;
le stampe a tiratura limitata «Dopo di Noi» (libro di poesie della sorella Lié Larousse).
Profili: TikTok @cortona.francesca · Instagram @cortona.francesca.arcani.

## Dove trovi il materiale (in questo repository)
| Cosa | Cartella |
|---|---|
| Innocence I (oli su tela) | `innocence-serie-1/` |
| Innocence II, coppie giorno/notte allineate | `innocence-serie-2/giorno-notte/NN-giorno.jpg` e `NN-notte.jpg` |
| Innocence III | `innocence-serie-3/` |
| Stampe «Dopo di Noi» (8 illustrazioni, con cornice) | `dopo-di-noi/` |
| Arcani, foto della home giorno/notte | `images/` (`hero-luce.jpg`, `hero-buio.jpg`, `1-unitas.jpg`…) |
| Caratteri (Cinzel, Cormorant Garamond, Montserrat) | `fonts/` + `fonts.css` |
| Testi, misure, tirature, disponibilità | le pagine del sito (`opere.html`, `index.html`, `contatti.html`) |
| Materiale nuovo da montare (foto, video) | `video/da-montare/` |

Il materiale per i video (foto, video, presentazioni) è nel repository privato forest73-source/materiale-video

## Come lavorare
1. Parti da un modello in `video/modelli/` e cambia solo testi e immagini:
   - `reel-stampe-dopo-di-noi.html`: apertura con titolo, galleria, dettagli, sito nel telefono, chiusura.
   - `reel-serie-innocence.html`: apertura, sequenza di ritratti, primo piano, sito, chiusura.
2. Le pagine del sito nel telefono si fotografano con `video/modelli/cattura-sito.js`
   (istruzioni in cima al file).
3. Il video si crea con `video/modelli/render.js`: fotografa la pagina 30 volte al secondo
   e poi si unisce con ffmpeg (comando qui sotto). Serve Node con Playwright e ffmpeg.

```
cd video/modelli
PAGE=reel-serie-innocence.html NF=540 node render.js fotogrammi     # NF = secondi × 30
ffmpeg -framerate 30 -i fotogrammi/%04d.jpg -f lavfi -i anullsrc=r=44100:cl=stereo \
  -map 0:v -map 1:a -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -shortest -movflags +faststart reel.mp4
```

## Lo stile che piace a Francesca
- Verticale 9:16 (1080×1920), 30 fps, 18–24 secondi.
- **Senza musica** (traccia audio muta). Solo se richiesta: pianoforte e archi lenti e morbidi,
  niente battiti né campanelline; un piccolo scintillio quando un'opera si accende.
- Elegante, caldo, raffinato. Movimenti lenti: dissolvenze, zoom leggeri, oggetti che entrano piano,
  brevi passaggi al nero tra le scene.
- Fondo scuro con oro `#C5A059` / `#e6ca85`. A Natale (1 dicembre – 6 gennaio): fondo rosso vino
  sfumato (`#6e0d20` → `#12030a`), neve leggera, fiocco rosso sulle opere, «Tanti auguri di Buone Feste».
- Titoli in Cinzel, frasi in Cormorant Garamond corsivo, etichette piccole in Montserrat
  maiuscolo spaziato color oro.
- Opere sempre grandi e nitide, con cornice sottile dorata o ombra morbida.
- Per le opere fotoluminescenti mostra sempre il passaggio giorno → buio (la luce si spegne,
  il quadro si accende).
- Chiusura: frase d'invito (es. «Regala un'opera a Natale»), «cortonafrancesca.it» in oro,
  «@cortona.francesca» sotto.

## Regole sui testi
- Frasi corte in italiano, ferme abbastanza da leggerle.
- Scritte tra il 13% e l'80% dell'altezza (y 250–1536) e lontane dagli ultimi 140 px a destra
  nella metà bassa: lì ci sono i pulsanti di TikTok e Instagram.
- Solo dati veri presi dal sito o da Francesca. Mai inventare prezzi, date, disponibilità.
  Se un'opera non è segnata «Disponibile»: «scrivimi per la disponibilità».
- Non inventare con l'AI persone, carta, firme o prodotti: mostrare solo quelli veri.

## Foto e video di Francesca
- Migliorali: stabilizza (ffmpeg vidstab), colori un po' più caldi e nitidi, tieni solo
  i momenti fermi e belli.
- Scritte sopra il video in una sfumatura scura morbida, mai sopra firma, numero della stampa o volti.

## Prima di consegnare
Guarda i fotogrammi, di' onestamente cosa non va, e scrivi il testo da pubblicare con 5–6 hashtag.
