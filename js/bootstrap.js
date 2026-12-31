"use strict";
/* Avvio della web app statica del Diario di Hiril: asset, caricamento
   pigro di SRD e indice, menù. I dati si salvano nel browser
   (localStorage, chiave diario-hiril-v1); backup JSON da Extra. */
(function () {
  installHirilGlobals({
    avatar: window.HIRIL_ASSETS["assets/hiril.jpg"],
    ritratto: window.HIRIL_ASSETS["assets/hiril.jpg"],
    bg: window.HIRIL_ASSETS["assets/bosco-frondoso.webp"],
    icon: window.HIRIL_ASSETS["assets/hiril.jpg"],
    veridiana: window.HIRIL_ASSETS["assets/mappa-veridiana.jpg"],
    zahar: window.HIRIL_ASSETS["assets/mappa-zahar.jpg"],
    sonno: window.HIRIL_ASSETS["assets/mappa-sonno-del-drago.jpg"],
    glacis: window.HIRIL_ASSETS["assets/mappa-glacis-oros-vulk.jpg"],
  });
  var fav=document.querySelector('link[rel="icon"]'); if(fav) fav.href=window.HIRIL_ASSETS["assets/hiril.jpg"];
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  window.__loadSrdSearch = function () { return loadScript("js/srd-search.js?v=2"); };
  window.__loadSrdPages = function () { return loadScript("js/srd-pages.js?v=2"); };
  window.addEventListener("click", function (event) {
    var t = event.target;
    var el = t && t.closest ? t.closest('[data-act="go"]') : null;
    if (!el) return;
    if (typeof window.__hirilGo === "function") {
      event.stopPropagation();
      window.__hirilGo(el.dataset.arg || "scheda");
    }
  }, true);
})();
