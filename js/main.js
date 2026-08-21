/* ============================================================
   Palladio Digitale — script del catalogo. main.js è il motore del catalogo: permette di filtrare, cercare e ordinare le schede degli item. 
   È l'unico file JavaScript personalizzato del sito.
   - filtro per tipologia documentaria (accesso tematico/tipologico)
   - ricerca libera "google-like" (W3Schools HowTo: Filter List)
   - ordinamento alfabetico e cronologico (accesso alfabetico/temporale)
   ============================================================ */

(function () {
  "use strict"; // attiva la modalità rigida di JavaScript, che rende più difficile commettere errori comuni

  var griglia = document.getElementById("griglia-item"); //Cerca il contenitore con id griglia-item
  if (!griglia) return; // lo script gira solo nella pagina catalogo

  var campoRicerca = document.getElementById("ricerca-libera"); //la casella di ricerca testuale
  var contatore = document.getElementById("contatore-item"); //l'elemento che mostra quante schede sono visibili
  var bottoniFiltro = document.querySelectorAll("[data-filtro]"); //tutti i pulsanti che hanno l'attributo data-filtro (i filtri per tipologia)
  var bottoniOrdine = document.querySelectorAll("[data-ordine]"); //tutti i pulsanti che hanno l'attributo data-ordine (i pulsanti di ordinamento)

  var tipoAttivo = "all"; //Stato iniziale: all'inizio il filtro per tipo è su "tutti"

  //Restituisce tutte le schede (elementi con classe item-card) contenute nella griglia. 
  //Array.prototype.slice.call(...) serve a trasformare la lista restituita da querySelectorAll in un vero array, così possiamo usarci sopra metodi come .sort() e .forEach().
  function schede() {
    return Array.prototype.slice.call(griglia.querySelectorAll(".item-card"));
  }

  /* Legge il testo della ricerca.
  .trim() toglie gli spazi all'inizio e alla fine.
  .toLowerCase() lo trasforma in minuscolo, così la ricerca non distingue maiuscole/minuscole */
  function aggiorna() {
    var query = (campoRicerca ? campoRicerca.value : "").trim().toLowerCase();
    var visibili = 0;
    
    /* Per ogni scheda:
    legge il tipo dall'attributo data-tipo.
    legge tutto il testo contenuto nella scheda (textContent).
    okTipo è vero se il filtro è su "all" o se il tipo della scheda coincide con quello attivo.
    okTesto è vero se la casella è vuota o se il testo della scheda contiene la query. */
    schede().forEach(function (card) {
      var tipo = card.getAttribute("data-tipo");
      var testo = card.textContent.toLowerCase();
      var okTipo = tipoAttivo === "all" || tipo === tipoAttivo;
      var okTesto = query === "" || testo.indexOf(query) !== -1;

      //Se entrambe le condizioni sono vere, la scheda viene mostrata (rimuovendo la classe che la nasconde); altrimenti viene nascosta.
      if (okTipo && okTesto) {
        card.classList.remove("hidden-item");
        visibili++;
      } else {
        card.classList.add("hidden-item");
      }
    });

    //Aggiorna il contatore con il numero di schede visibili, gestendo il singolare/plurale.
    if (contatore) {
      contatore.textContent =
        visibili + (visibili === 1 ? " item visualizzato" : " item visualizzati");
    }
  }

  /* Filtro per tipologia
     Quando clicchi un pulsante filtro:
      toglie la classe active da tutti i pulsanti.
      la mette solo sul pulsante cliccato.
      memorizza il tipo scelto in tipoAttivo.
      chiama aggiorna() per applicare il filtro. */
  bottoniFiltro.forEach(function (btn) {
    btn.addEventListener("click", function () {
      bottoniFiltro.forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");
      tipoAttivo = btn.getAttribute("data-filtro");
      aggiorna();
    });
  });

  /* Ricerca libera
  input scatta ogni volta che scrivi nella casella.
  Se la ricerca è dentro un <form>, submit viene intercettato con 
  e.preventDefault() per evitare che la pagina si ricarichi. */
  if (campoRicerca) {
    campoRicerca.addEventListener("input", aggiorna);
    var form = campoRicerca.closest("form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        aggiorna();
      });
    }
  }

  /* Ordinamento: alfabetico (data-titolo) o cronologico (data-anno) 
    legge il criterio scelto (titolo, anno o anno-desc).
    ordina le schede:
    per titolo: usa localeCompare("it") per un ordinamento alfabetico corretto in italiano.
    per anno: converte gli attributi data-anno in numeri e li confronta.
    anno-desc inverte il confronto (dal più recente al più antico).
    appendChild le riaggiunge alla griglia nel nuovo ordine. */
  bottoniOrdine.forEach(function (btn) {
    btn.addEventListener("click", function () {
      bottoniOrdine.forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");

      var criterio = btn.getAttribute("data-ordine"); // "titolo" | "anno" | "anno-desc"
      var ordinate = schede().sort(function (a, b) {
        if (criterio === "titolo") {
          return a
            .getAttribute("data-titolo")
            .localeCompare(b.getAttribute("data-titolo"), "it");
        }
        var annoA = parseInt(a.getAttribute("data-anno"), 10);
        var annoB = parseInt(b.getAttribute("data-anno"), 10);
        return criterio === "anno-desc" ? annoB - annoA : annoA - annoB;
      });

      ordinate.forEach(function (card) {
        griglia.appendChild(card);
      });
    });
  });

  //Alla fine dello script chiama aggiorna() una volta, così il contatore viene impostato correttamente appena la pagina si carica
  aggiorna();
})();
