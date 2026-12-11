/* Plataforma de Trabajadores del CNIO · CGT
   JS mínimo, sin dependencias:
   - carga los .md de la carpeta content/ y los convierte a HTML
   - menú móvil
   - animación suave al hacer scroll
*/

// ---------- Mini conversor Markdown -> HTML ----------
// Soporta: # títulos, párrafos, listas (- * 1.), > citas, ---,
// **negrita**, *cursiva*, `código`, [enlaces](url) e ![imágenes](url).
function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function inline(text) {
  return escapeHtml(text)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1">')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/(^|\W)_([^_]+)_(?=\W|$)/g, "$1<em>$2</em>");
}

function markdownToHtml(md) {
  const lines = md.replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  let para = [], list = null, quote = [];

  const flushPara = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; } };
  const flushList = () => { if (list) { out.push(`<${list.type}>${list.items.map(i => `<li>${inline(i)}</li>`).join("")}</${list.type}>`); list = null; } };
  const flushQuote = () => { if (quote.length) { out.push(`<blockquote>${markdownToHtml(quote.join("\n"))}</blockquote>`); quote = []; } };
  const flushAll = () => { flushPara(); flushList(); flushQuote(); };

  for (const raw of lines) {
    const line = raw.trimEnd();
    let m;

    if (/^\s*>/.test(line)) { flushPara(); flushList(); quote.push(line.replace(/^\s*>\s?/, "")); continue; }
    flushQuote();

    if (!line.trim()) { flushPara(); flushList(); continue; }

    if ((m = line.match(/^(#{1,6})\s+(.*)$/))) {
      flushAll();
      const n = m[1].length;
      out.push(`<h${n}>${inline(m[2])}</h${n}>`);
    } else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      flushAll(); out.push("<hr>");
    } else if ((m = line.match(/^\s*[-*+]\s+(.*)$/))) {
      flushPara();
      if (!list || list.type !== "ul") { flushList(); list = { type: "ul", items: [] }; }
      list.items.push(m[1]);
    } else if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) {
      flushPara();
      if (!list || list.type !== "ol") { flushList(); list = { type: "ol", items: [] }; }
      list.items.push(m[1]);
    } else if (list && /^\s{2,}\S/.test(raw)) {
      // continuación de un elemento de lista
      list.items[list.items.length - 1] += " " + line.trim();
    } else {
      flushList(); para.push(line.trim());
    }
  }
  flushAll();
  return out.join("\n");
}

// Convierte cada "## Apartado" del programa en una tarjeta.
// Lo que vaya antes del primer "##" queda como introducción.
function buildCards(container) {
  const intro = document.createElement("div");
  intro.className = "program-intro";
  const cards = document.createElement("div");
  cards.className = "cards";
  let current = null;

  [...container.children].forEach(el => {
    if (el.tagName === "H2") {
      current = document.createElement("article");
      current.className = "card reveal";
      cards.appendChild(current);
    }
    (current || intro).appendChild(el);
  });

  container.innerHTML = "";
  if (intro.children.length) container.appendChild(intro);
  if (cards.children.length) container.appendChild(cards);
}

async function loadMarkdown() {
  const blocks = document.querySelectorAll("[data-md]");
  await Promise.all([...blocks].map(async el => {
    const file = el.dataset.md;
    try {
      const res = await fetch(file, { cache: "no-cache" });
      if (!res.ok) throw new Error(res.status);
      el.innerHTML = markdownToHtml(await res.text());
      if (el.dataset.cards) buildCards(el);
    } catch (err) {
      el.innerHTML = `<div class="md-error">No se ha podido cargar <code>${file}</code>.
        Si estás abriendo el archivo directamente desde el disco, sirve la carpeta con un servidor local
        (por ejemplo <code>python -m http.server</code>) o súbela a tu hosting.</div>`;
    }
  }));
}

// ---------- Menú móvil ----------
function setupMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }));
}

// ---------- Aparición al hacer scroll ----------
function setupReveal() {
  document.querySelectorAll(".section .container > *, .contact-card").forEach(el => el.classList.add("reveal"));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));
}

document.addEventListener("DOMContentLoaded", async () => {
  setupMenu();
  await loadMarkdown();
  setupReveal();
});
