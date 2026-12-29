# Armadio: progetto (versione base, locale)

**Perché:** decidere come vestirsi con i capi che si hanno già, con outfit studiati e non banali.
**Per chi:** una persona, sul suo iPhone. Gratis.

## Vincoli decisi dall'utente
- Le foto restano solo nel telefono. Nessuna spesa.
- Schermata principale: un avatar a cui l'app mette addosso i capi.
- Le foto possono essere di lei con i vestiti già addosso.
- Occasioni: ufficio, uscita, serata elegante. Tendenze aggiornabili nel tempo.

## Approcci
1. **Locale (scelto):** app web installabile, tutto sul dispositivo. Outfit da regole e ricette.
2. Pagina nell'account Claude: capisce richieste libere, ma le foto vanno online. Possibile passo successivo.
3. Mista con chiave IA: a pagamento, esclusa.

## Scelte mie
- HTML/CSS/JS senza framework; dati in IndexedDB; service worker per l'uso offline.
- Ritaglio: MediaPipe (segmentazione + posa) eseguito sul telefono, con correzione manuale.
- Richieste scritte: riconoscimento di parole chiave (locale, capo, colore, freddo), non una vera IA.
- Tendenze: pacchetto JSON, importabile incollando il testo preparato da Claude.
- Copia di sicurezza: esporta/importa un file.

## Fuori dalla base
Account, social, acquisti, prova realistica, conversazione libera.

## Aggiornamento
L'avatar può essere la persona stessa: foto intera ritagliata sul telefono, capi adattati alle sue proporzioni, testa e capelli sopra i vestiti. Il disegno resta come alternativa.
