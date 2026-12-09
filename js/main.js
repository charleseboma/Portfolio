/* ============================================================
   PORTFOLIO — CINÉMA × INFORMATIQUE
   Rien à modifier ici pour remplir le contenu : tout se passe dans index.html.
   ============================================================ */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Images manquantes → placeholder avec le nom du fichier ---------- */
  $$("img").forEach(img => {
    const mark = () => {
      const ph = document.createElement("div");
      ph.className = (img.className ? img.className + " " : "") + "img-missing";
      ph.dataset.file = img.getAttribute("src");
      if (img.classList.contains("hero__img")) { img.parentElement.classList.add("img-missing"); img.remove(); return; }
      img.replaceWith(ph);
    };
    if (img.complete && img.naturalWidth === 0) mark();
    else img.addEventListener("error", mark, { once: true });
  });

  /* ---------- Intro : boot terminal puis compte à rebours ---------- */
  const intro = $("#intro");
  const endIntro = () => {
    intro.classList.add("done");
    document.body.classList.remove("locked");
    try { sessionStorage.setItem("introSeen", "1"); } catch (e) {}
    startTyping();
  };
  let seen = false;
  try { seen = sessionStorage.getItem("introSeen") === "1"; } catch (e) {}

  if (seen || reduced) {
    intro.remove();
    startTyping();
  } else {
    document.body.classList.add("locked");
    $("#introSkip").addEventListener("click", endIntro);
    const lines = [
      "[ OK ] Initialisation du projecteur…",
      "[ OK ] Chargement de la bobine portfolio.mp4",
      "[ OK ] Connexion à la salle 01 — INGETIS Paris",
      "$ ./play --film charles_eboma",
    ];
    const boot = $("#introBoot");
    let i = 0;
    const nextLine = () => {
      if (intro.classList.contains("done")) return;
      if (i < lines.length) { boot.textContent += lines[i++] + "\n"; setTimeout(nextLine, 350); }
      else setTimeout(countdown, 300);
    };
    const countdown = () => {
      if (intro.classList.contains("done")) return;
      boot.style.opacity = ".25";
      const leader = $("#introLeader"), num = $("#introNum");
      leader.classList.add("show");
      let n = 3, start = performance.now();
      const tick = t => {
        if (intro.classList.contains("done")) return;
        const p = ((t - start) % 700) / 700;
        leader.style.setProperty("--p", p * 360 + "deg");
        const left = 3 - Math.floor((t - start) / 700);
        if (left !== n) { n = left; num.textContent = n; }
        if (n > 0) requestAnimationFrame(tick); else endIntro();
      };
      requestAnimationFrame(tick);
    };
    nextLine();
  }

  /* ---------- Texte tapé dans le hero ---------- */
  function startTyping() {
    const el = $("#typed");
    if (!el || el.dataset.done) return;
    el.dataset.done = "1";
    const txt = el.dataset.text || "";
    if (reduced) { el.textContent = txt; return; }
    let k = 0;
    const type = () => { el.textContent = txt.slice(0, ++k); if (k < txt.length) setTimeout(type, 55); };
    setTimeout(type, 300);
  }

  /* ---------- Navigation ---------- */
  const nav = $("#nav"), toggle = $("#navToggle"), links = $("#navLinks");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
    document.body.classList.toggle("locked", open);
  });
  $$("a", links).forEach(a => a.addEventListener("click", () => {
    links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("locked");
  }));

  // Lien actif selon la section visible
  const navMap = new Map($$("a", links).map(a => [a.getAttribute("href").slice(1), a]));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navMap.forEach(a => a.classList.remove("active"));
      navMap.get(e.target.id)?.classList.add("active");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id], footer[id]").forEach(s => spy.observe(s));

  /* ---------- Apparition au défilement ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
  }, { threshold: .12 });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + "ms"; io.observe(el); });

  /* ---------- Fenêtre de détail des réalisations ---------- */
  const modal = $("#modal"), body = $("#modalBody");
  let lastFocus = null;
  const openModal = film => {
    body.innerHTML = $(".film__details", film).innerHTML;
    lastFocus = document.activeElement;
    modal.classList.add("open"); modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("locked");
    $(".modal__close", modal).focus();
  };
  const closeModal = () => {
    modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("locked");
    lastFocus?.focus();
  };
  $$(".film").forEach(f => {
    f.addEventListener("click", () => openModal(f));
    f.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(f); } });
  });
  $$("[data-close]", modal).forEach(b => b.addEventListener("click", closeModal));
  addEventListener("keydown", e => { if (e.key === "Escape" && modal.classList.contains("open")) closeModal(); });

  /* ---------- Année du copyright ---------- */
  const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
})();
