/* Portada (2 noticias) y hemeroteca: ambas leen el mismo registro de noticias. */
(function () {
  "use strict";
  const news = window.salgueiroNews || [];
  const language = () => (["gl", "es", "en"].includes(document.documentElement.lang) ? document.documentElement.lang : "es");
  const tr = (key, lang) => (window.dict && ((window.dict[lang] || {})[key] || (window.dict.es || {})[key])) || key;
  const labels = {
    es: { archive: "Archivo histórico de noticias", all: "Todas", allYears: "Todos los años", allCats: "Todas las categorías", tenis: "Noticias deportivas", social: "Vida social", search: "Buscar noticias...", found: "noticias encontradas", empty: "No hay noticias para esta búsqueda.", read: "Leer noticia completa", back: "Volver a Noticias", yearOnly: "Año", published: "Publicado" },
    gl: { archive: "Arquivo histórico de novas", all: "Todas", allYears: "Todos os anos", allCats: "Todas as categorías", tenis: "Novas deportivas", social: "Vida social", search: "Buscar novas...", found: "novas atopadas", empty: "Non hai novas para esta busca.", read: "Ler a nova completa", back: "Volver a Novas", yearOnly: "Ano", published: "Publicado" },
    en: { archive: "News archive", all: "All", allYears: "All years", allCats: "All categories", tenis: "Sports news", social: "Social life", search: "Search news...", found: "articles found", empty: "No news matches this search.", read: "Read full story", back: "Back to News", yearOnly: "Year", published: "Published" }
  };
  const L = () => labels[language()];
  function dateLabel(item) {
    if (!item.date) return String(item.year);
    return new Intl.DateTimeFormat(language() === "gl" ? "gl-ES" : language() === "en" ? "en-GB" : "es-ES",
      { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(item.date + "T12:00:00Z"));
  }
  function textEl(tag, content, className) {
    const el = document.createElement(tag); el.textContent = content;
    if (className) el.className = className; return el;
  }
  function card(item, isArchive) {
    const lang = language(), article = document.createElement("article");
    article.className = "card news-card"; article.id = isArchive === "detail" ? item.id : "";
    const img = document.createElement("img");
    img.src = item.image; img.alt = tr(item.key + ".title", lang);
    img.loading = "lazy"; img.style.cssText = "width:100%;height:175px;object-fit:" + (item.imageMode === "logo" ? "contain" : "cover") + ";border-radius:.8rem;margin-bottom:.6rem;background:white";
    article.appendChild(img);
    const meta = textEl("div", dateLabel(item), "news-meta");
    article.appendChild(meta);
    article.appendChild(textEl("h3", tr(item.key + ".title", lang)));
    if (item.captionKey) article.appendChild(textEl("p", tr(item.captionKey, lang), "news-caption"));
    const allText = item.singleText ? [tr(item.key + ".text", lang)] :
      Array.from({ length: item.paragraphs }, (_,i) => tr(item.key + ".p" + (i+1), lang));
    if (isArchive === "detail") {
      // Solo la noticia seleccionada se presenta completa.
      allText.forEach((s,i) => {
        const p = textEl("p", s);
        if (!item.singleText && (i === allText.length-1 || (item.key === "news.xmas2026" && i === 5))) p.style.fontWeight = "700";
        article.appendChild(p);
      });
    } else {
      article.appendChild(textEl("p", allText[0]));
      const a = textEl("a", L().read + " →");
      a.href = "archivo-noticias.html#" + encodeURIComponent(item.id);
      a.className = "news-read";
      article.appendChild(a);
    }
    return article;
  }
  function renderHome() {
    const target = document.getElementById("news-list");
    if (!target) return;
    target.replaceChildren(...news.slice(0,2).map(item => card(item,false)));
    const link = document.getElementById("news-archive-link");
    if (link) link.textContent = L().archive + " →";
  }
  function renderArchive() {
    const target = document.getElementById("archive-list");
    if (!target) return;
    const search = document.getElementById("news-search");
    const year = document.getElementById("news-year");
    const category = document.getElementById("news-category");
    const query = (search.value || "").trim().toLocaleLowerCase();
    const filtered = news.filter(item => {
      if (year.value && String(item.year) !== year.value) return false;
      if (category.value && item.category !== category.value) return false;
      const lang = language();
      const parts = [tr(item.key+".title",lang),item.singleText ? tr(item.key+".text",lang) :
        Array.from({length:item.paragraphs},(_,i)=>tr(item.key+".p"+(i+1),lang)).join(" ")];
      return parts.join(" ").toLocaleLowerCase().includes(query);
    });
    target.replaceChildren(...filtered.map(item => card(item,"archive")));
    document.getElementById("news-count").textContent = filtered.length + " " + L().found;
    document.getElementById("news-empty").hidden = filtered.length > 0;
    document.getElementById("news-empty").textContent = L().empty;
    search.placeholder = L().search;
    document.getElementById("news-page-title").textContent = L().archive;
    document.getElementById("search-label").textContent = ({es:"Buscar por palabra o título",gl:"Buscar por palabra ou título",en:"Search by keyword or title"})[language()];
    document.getElementById("year-label").textContent = ({es:"Año",gl:"Ano",en:"Year"})[language()];
    document.getElementById("category-label").textContent = ({es:"Categoría",gl:"Categoría",en:"Category"})[language()];
    document.getElementById("back-to-news").textContent = "← " + L().back;
    year.options[0].text = L().allYears;
    category.options[0].text = L().allCats;
    category.options[1].text = L().tenis;
    category.options[2].text = L().social;
  }
  function renderArchiveView() {
    const target = document.getElementById("archive-list");
    if (!target) return;
    const id = decodeURIComponent(location.hash.slice(1));
    const selected = news.find(item => item.id === id);
    const detail = document.getElementById("news-detail");
    const filters = document.getElementById("archive-filters");
    const listTop = document.getElementById("news-count");
    const empty = document.getElementById("news-empty");
    const backNews = document.getElementById("back-to-news");
    const backArchive = document.getElementById("back-to-archive");
    if (selected) {
      // Un único artículo, nunca la hemeroteca completa.
      detail.replaceChildren(card(selected,"detail"));
      detail.hidden = false;
      filters.hidden = true;
      target.hidden = true;
      listTop.hidden = true;
      empty.hidden = true;
      backNews.hidden = true;
      backArchive.hidden = false;
      backArchive.textContent = "← " + ({es:"Volver al archivo histórico",gl:"Volver ao arquivo histórico",en:"Back to news archive"})[language()];
      document.getElementById("news-page-title").textContent = tr(selected.key+".title",language());
    } else {
      detail.replaceChildren();
      detail.hidden = true;
      filters.hidden = false;
      target.hidden = false;
      listTop.hidden = false;
      backNews.hidden = false;
      backArchive.hidden = true;
      renderArchive();
    }
  }
  function init() {
    renderHome();
    if (document.getElementById("archive-list")) {
      const years = [...new Set(news.map(n=>n.year))].sort((a,b)=>b-a);
      const yearEl=document.getElementById("news-year");
      years.forEach(y => { const o=document.createElement("option");o.value=String(y);o.textContent=y;yearEl.appendChild(o); });
      ["news-search","news-year","news-category"].forEach(id => {
        const el=document.getElementById(id);
        el.addEventListener(id==="news-search"?"input":"change",renderArchiveView);
      });
      // Página independiente: conserva la selección de idioma del club.
      document.querySelectorAll(".lang button").forEach(btn=>btn.addEventListener("click",()=>{
        window.applyLang(btn.dataset.lang); renderArchiveView();
      }));
      renderArchiveView();
      window.addEventListener("hashchange", () => { renderArchiveView(); window.scrollTo(0,0); });
    }
  }
  document.addEventListener("DOMContentLoaded",init);
  // En portada app.js gestiona los botones; esta escucha vuelve a pintar las tarjetas.
  document.addEventListener("click",e=>{
    if (document.getElementById("news-list") && e.target.closest?.(".lang button")) {
      setTimeout(renderHome,0);
    }
  });
})();
