// script.js
(() => {
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => Array.from(p.querySelectorAll(s));
  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

  // Toast
  const showToast = (text, ms = 2200) => {
    const t = $("#toast");
    if (!t) return;
    t.textContent = text;
    t.classList.add("is-show");
    window.clearTimeout(showToast._id);
    showToast._id = window.setTimeout(() => t.classList.remove("is-show"), ms);
  };

  // Footer year
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Topbar shadow
  const topbar = $(".topbar");
  const onScrollBar = () => topbar?.classList.toggle("is-scrolled", window.scrollY > 6);
  onScrollBar();
  window.addEventListener("scroll", onScrollBar, { passive: true });

  // Mobile menu
  const toggle = $("#navToggle");
  const menu = $("#navMenu");
  const closeMenu = () => {
    if (!toggle || !menu) return;
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("#navMenu a").forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("click", (e) => {
      const t = e.target;
      if (!menu.contains(t) && !toggle.contains(t)) closeMenu();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  // Scrollspy
  const navLinks = $$("#navMenu a[href^='#']").filter(a => a.getAttribute("href").length > 1);
  const sections = navLinks.map(a => $(a.getAttribute("href"))).filter(Boolean);

  const setActive = (id) => {
    navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`));
  };

  if (sections.length) {
    const io = new IntersectionObserver((entries) => {
      const visible = entries
        .filter(e => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target?.id) setActive(visible.target.id);
    }, { threshold: [0.18, 0.35, 0.55] });

    sections.forEach(s => io.observe(s));
  }

  // Roadmap reveal
  const rmItems = $$(".rm-item");
  if (rmItems.length) {
    if (prefersReduced) rmItems.forEach(i => i.classList.add("is-visible"));
    else {
      const rio = new IntersectionObserver((entries) => {
        entries.forEach((e) => e.isIntersecting && e.target.classList.add("is-visible"));
      }, { threshold: 0.18 });
      rmItems.forEach(i => rio.observe(i));
    }
  }

  // Lightbox (Gallery)
  const gallery = $("#galleryGrid");
  const lightbox = $("#lightbox");
  const lbImg = $("#lightboxImg");
  const lbCap = $("#lightboxCap");
  const lbClose = $("#lightboxClose");

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    if (lbImg) lbImg.src = "";
  };

  if (gallery && lightbox && lbImg && lbCap) {
    gallery.addEventListener("click", (e) => {
      const img = e.target.closest("img");
      if (!img) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt || "Rasm";
      lbCap.textContent = img.alt || "";
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
    });
    lbClose?.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => (e.target === lightbox) && closeLightbox());
    document.addEventListener("keydown", (e) => (e.key === "Escape") && closeLightbox());
  }

  // ToTop
  const toTop = $("#toTop");
  const onScrollTopBtn = () => toTop?.classList.toggle("is-show", window.scrollY > 600);
  onScrollTopBtn();
  window.addEventListener("scroll", onScrollTopBtn, { passive: true });
  toTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" }));

  // Contact form -> open email draft (real, backend talab qilmaydi)
  const form = $("#contactForm");
  const hint = $("#formHint");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const fd = new FormData(form);
      const name = String(fd.get("name") || "").trim();
      const phone = String(fd.get("phone") || "").trim();
      const subject = String(fd.get("subject") || "").trim();
      const message = String(fd.get("message") || "").trim();

      const to = "info@biogaz.uz";
      const mailSubject = encodeURIComponent(subject || "BioGaz: Xabar");
      const body = encodeURIComponent(
        `Ism: ${name}\nTelefon: ${phone}\n\nXabar:\n${message}\n`
      );

      window.location.href = `mailto:${to}?subject=${mailSubject}&body=${body}`;
      if (hint) hint.textContent = "Email ilovasi ochildi. Xabarni jo‘natishni tasdiqlang.";
      showToast("Email oynasi ochildi ✅");
      form.reset();
    });
  }

  // Map (lazy init)
  const school = { lat: 40.855774, lng: 71.441597, zoom: 19, title: "Maktab joylashuvi" };
  const coordText = $("#coordText");
  const mapLink = $("#mapLink");
  const copyBtn = $("#copyCoords");
  const mapUrl = `https://www.openstreetmap.org/#map=${school.zoom}/${school.lat}/${school.lng}`;

  if (coordText) coordText.textContent = `${school.lat.toFixed(6)}, ${school.lng.toFixed(6)}`;
  if (mapLink) mapLink.setAttribute("href", mapUrl);

  copyBtn?.addEventListener("click", async () => {
    const txt = `${school.lat.toFixed(6)}, ${school.lng.toFixed(6)}`;
    try {
      await navigator.clipboard.writeText(txt);
      showToast("Koordinata nusxalandi ✅");
    } catch {
      showToast("Copy uchun ruxsat kerak.");
    }
  });

  let mapInited = false;
  const initMap = () => {
    if (mapInited) return;
    const mapEl = $("#map");
    if (!mapEl || typeof L === "undefined") return;
    mapInited = true;

    const map = L.map("map", { zoomControl: true, scrollWheelZoom: false })
      .setView([school.lat, school.lng], school.zoom);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap",
    }).addTo(map);

    const marker = L.marker([school.lat, school.lng]).addTo(map);
    marker.bindPopup(`<strong>${school.title}</strong><br/>${school.lat.toFixed(6)}, ${school.lng.toFixed(6)}`).openPopup();

    mapEl.addEventListener("click", () => map.scrollWheelZoom.enable());
  };

  const locationSection = $("#location");
  if (locationSection && "IntersectionObserver" in window) {
    const mio = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) {
        let tries = 0;
        const t = setInterval(() => {
          tries += 1;
          if (typeof L !== "undefined") { clearInterval(t); initMap(); }
          if (tries > 40) clearInterval(t);
        }, 50);
        mio.disconnect();
      }
    }, { threshold: 0.15 });
    mio.observe(locationSection);
  } else {
    let tries = 0;
    const t = setInterval(() => {
      tries += 1;
      if (typeof L !== "undefined") { clearInterval(t); initMap(); }
      if (tries > 40) clearInterval(t);
    }, 50);
  }

  // -------------------------
  // Biogas Calculator (isolated)
  // -------------------------
  const FEEDS = [
    // TS (fraction), VS/TS, BMP CH4 (m3/kgVS) low/mid/high, biogas CH4 fraction (typical)
    { id:"food", name:"Oshxona chiqindisi (saralangan)", ts:0.25, vs:0.90, bmp:{l:0.40,m:0.48,h:0.55}, ch4:0.65 },
    { id:"veg",  name:"Meva-sabzavot chiqindisi",      ts:0.12, vs:0.90, bmp:{l:0.32,m:0.40,h:0.48}, ch4:0.62 },
    { id:"cattle", name:"Sigir go‘ngi (suyuq)",        ts:0.10, vs:0.80, bmp:{l:0.17,m:0.21,h:0.24}, ch4:0.55 },
    { id:"sheep",  name:"Qo‘y/echki go‘ngi",           ts:0.22, vs:0.75, bmp:{l:0.20,m:0.25,h:0.30}, ch4:0.58 },
    { id:"chicken",name:"Tovuq go‘ngi",                ts:0.25, vs:0.75, bmp:{l:0.28,m:0.34,h:0.40}, ch4:0.62 },
    { id:"grass",  name:"Ko‘kat massa (maydalangan)",  ts:0.30, vs:0.90, bmp:{l:0.28,m:0.33,h:0.37}, ch4:0.55 },
    { id:"straw",  name:"Somon (maydalangan)",         ts:0.85, vs:0.90, bmp:{l:0.22,m:0.28,h:0.33}, ch4:0.52, pretreat:0.75 },
  ];

  const TEMP_FACTOR = { "10": 0.40, "20": 0.65, "35": 1.00, "55": 1.10 };
  const KWH_PER_M3_CH4 = 10.0; // methane ~10 kWh per m3 (LHV)

  const bgc = {
    root: $("#bgcRoot"),
    rows: $("#bgcRows"),
    tpl: $("#bgcRowTpl"),
    advBtn: $("#bgcAdvBtn"),
    advBox: $("#bgcAdvanced"),
    add: $("#bgcAdd"),
    reset: $("#bgcReset"),
    temp: $("#bgcTemp"),
    eff: $("#bgcEff"),
    effVal: $("#bgcEffVal"),
    loss: $("#bgcLoss"),
    hrt: $("#bgcHrt"),
    targetTs: $("#bgcTargetTs"),
    stove: $("#bgcStove"),
    outBiogas: $("#bgcOutBiogas"),
    outBiogasR: $("#bgcOutBiogasR"),
    outCh4: $("#bgcOutCh4"),
    outCh4Pct: $("#bgcOutCh4Pct"),
    outKwh: $("#bgcOutKwh"),
    outKwhR: $("#bgcOutKwhR"),
    outHours: $("#bgcOutHours"),
    outWater: $("#bgcOutWater"),
    outTs: $("#bgcOutTs"),
    outDig: $("#bgcOutDig"),
  };

  const fmt = (n, d=2) => Number.isFinite(n)
    ? n.toLocaleString("en-US",{minimumFractionDigits:d, maximumFractionDigits:d})
    : "—";

  const clamp = (n,a,b)=>Math.max(a,Math.min(b,n));

  function buildOptions(selectEl){
    selectEl.innerHTML = FEEDS.map(f => `<option value="${f.id}">${f.name}</option>`).join("");
  }

  function addRow(typeId, kg){
    if (!bgc.rows || !bgc.tpl) return;
    const node = bgc.tpl.content.firstElementChild.cloneNode(true);
    const sel = node.querySelector(".bgc-type");
    const inp = node.querySelector(".bgc-kg");
    const del = node.querySelector(".bgc-del");
    buildOptions(sel);
    sel.value = typeId || FEEDS[0].id;
    inp.value = String(kg ?? 10);

    const onChange = () => calcBGC();
    sel.addEventListener("change", onChange);
    inp.addEventListener("input", onChange);
    del.addEventListener("click", () => { node.remove(); calcBGC(); });

    bgc.rows.appendChild(node);
  }

  function readRows(){
    if (!bgc.rows) return [];
    return $$(".bgc-row", bgc.rows).map(r => ({
      type: r.querySelector(".bgc-type")?.value || FEEDS[0].id,
      kg: Math.max(0, Number(r.querySelector(".bgc-kg")?.value || 0)),
    }));
  }

  function setDash(){
    bgc.outBiogas.textContent="—";
    bgc.outBiogasR.textContent="—";
    bgc.outCh4.textContent="—";
    bgc.outCh4Pct.textContent="—";
    bgc.outKwh.textContent="—";
    bgc.outKwhR.textContent="—";
    bgc.outHours.textContent="—";
    bgc.outWater.textContent="—";
    bgc.outTs.textContent="—";
    bgc.outDig.textContent="—";
  }

  function calcBGC(){
    if (!bgc.root) return;

    const rows = readRows();

    const temp = String(bgc.temp?.value ?? "35");
    const eff = clamp(Number(bgc.eff?.value ?? 95) / 100, 0.70, 1.10);
    const loss = clamp(Number(bgc.loss?.value ?? 5) / 100, 0, 0.20);
    const hrt = clamp(Number(bgc.hrt?.value ?? 30), 10, 80);
    const targetTs = clamp(Number(bgc.targetTs?.value ?? 10) / 100, 0.08, 0.20);
    const stoveRate = clamp(Number(bgc.stove?.value ?? 0.30), 0.10, 1.0);

    if (bgc.effVal) bgc.effVal.textContent = `${Math.round(eff*100)}%`;

    const tFactor = TEMP_FACTOR[temp] ?? 1.0;
    const lossFactor = 1 - loss;

    let totalKg = 0;
    let totalTsKg = 0;

    let ch4Low = 0, ch4Mid = 0, ch4High = 0;
    let biogasCh4Weighted = 0;
    let biogasWeight = 0;

    // HRT factor: if very low, reduce yield
    const hrtFactor = clamp(hrt / 30, 0.65, 1.05);

    for (const r of rows){
      const f = FEEDS.find(x => x.id === r.type) || FEEDS[0];
      const kg = r.kg;

      const tsKg = kg * f.ts;
      const vsKg = tsKg * f.vs;

      const pret = f.pretreat ?? 1.0;

      const baseL = vsKg * f.bmp.l * pret;
      const baseM = vsKg * f.bmp.m * pret;
      const baseH = vsKg * f.bmp.h * pret;

      const adj = (v) => v * tFactor * eff * lossFactor * hrtFactor;

      const aL = adj(baseL);
      const aM = adj(baseM);
      const aH = adj(baseH);

      ch4Low += aL;
      ch4Mid += aM;
      ch4High += aH;

      // methane fraction weighted (approx)
      biogasCh4Weighted += aM * f.ch4;
      biogasWeight += aM;

      totalKg += kg;
      totalTsKg += tsKg;
    }

    if (totalKg <= 0 || ch4Mid <= 0.000001){
      setDash();
      return;
    }

    const ch4Pct = clamp(biogasCh4Weighted / Math.max(1e-9, biogasWeight), 0.50, 0.70);
    const biogasLow = ch4Low / ch4Pct;
    const biogasMid = ch4Mid / ch4Pct;
    const biogasHigh = ch4High / ch4Pct;

    const kwhLow = ch4Low * KWH_PER_M3_CH4;
    const kwhMid = ch4Mid * KWH_PER_M3_CH4;
    const kwhHigh = ch4High * KWH_PER_M3_CH4;

    // water addition to reach target TS
    const currentTs = totalTsKg / totalKg;
    const waterKg = currentTs > targetTs ? (totalTsKg / targetTs) - totalKg : 0;
    const slurryKg = totalKg + Math.max(0, waterKg);

    // digester volume (m3) with 10% headspace
    const digesterM3 = (slurryKg / 1000) * hrt * 1.10;

    // stove time
    const stoveHours = biogasMid / stoveRate;

    bgc.outBiogas.textContent = fmt(biogasMid, 2);
    bgc.outBiogasR.textContent = `${fmt(biogasLow,2)} – ${fmt(biogasHigh,2)} m³/kun`;

    bgc.outCh4.textContent = fmt(ch4Mid, 2);
    bgc.outCh4Pct.textContent = `CH₄ ≈ ${Math.round(ch4Pct*100)}%`;

    bgc.outKwh.textContent = fmt(kwhMid, 1);
    bgc.outKwhR.textContent = `${fmt(kwhLow,1)} – ${fmt(kwhHigh,1)} kWh/kun`;

    bgc.outHours.textContent = fmt(stoveHours, 1);

    bgc.outWater.textContent = fmt(Math.max(0, waterKg), 0);
    bgc.outTs.textContent = `TS: ${Math.round(currentTs*100)}% → ${Math.round(targetTs*100)}%`;

    bgc.outDig.textContent = fmt(digesterM3, 1);
  }

  function initBGC(){
    if (!bgc.root) return;

    // Advanced toggle
    bgc.advBtn?.addEventListener("click", () => {
      const expanded = bgc.advBtn.getAttribute("aria-expanded") === "true";
      bgc.advBtn.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (bgc.advBox) bgc.advBox.hidden = expanded;
      calcBGC();
    });

    // Options listeners
    [bgc.temp, bgc.eff, bgc.loss, bgc.hrt, bgc.targetTs, bgc.stove].forEach(el => {
      el?.addEventListener("input", calcBGC);
      el?.addEventListener("change", calcBGC);
    });

    bgc.add?.addEventListener("click", () => addRow(FEEDS[0].id, 10));
    bgc.reset?.addEventListener("click", () => {
      if (bgc.rows) bgc.rows.innerHTML = "";
      addRow("cattle", 50);
      addRow("food", 5);
      if (bgc.temp) bgc.temp.value = "35";
      if (bgc.eff) bgc.eff.value = "95";
      if (bgc.loss) bgc.loss.value = "5";
      if (bgc.hrt) bgc.hrt.value = "30";
      if (bgc.targetTs) bgc.targetTs.value = "10";
      if (bgc.stove) bgc.stove.value = "0.30";
      if (bgc.effVal) bgc.effVal.textContent = "95%";
      calcBGC();
      showToast("Kalkulyator tozalandi ✅", 1600);
    });

    // Default rows
    if (bgc.rows) bgc.rows.innerHTML = "";
    addRow("cattle", 50);
    addRow("food", 5);
    calcBGC();
  }

  // Start
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBGC);
  } else {
    initBGC();
  }
})();
