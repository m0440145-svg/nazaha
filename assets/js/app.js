/* =====================================================================
   النزاهة قيمة ومسؤولية — منطق الواجهة
   يقرأ كل المحتوى من window.SITE_DATA (data/content.js) ويبني الأقسام.
   ===================================================================== */
(() => {
  "use strict";
  const D = window.SITE_DATA;
  if (!D) { console.error("لم يتم تحميل ملف البيانات data/content.js"); return; }

  /* ---------------- أدوات مساعدة ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // ترميز المسار حرفاً بحرف (الأسماء العربية والمسافات والأقواس) مع إبقاء الشرطة المائلة
  const url = p => p ? p.split("/").map(encodeURIComponent).join("/") : "";
  const icon = (name, cls = "") => `<i data-lucide="${name}"${cls ? ` class="${cls}"` : ""}></i>`;
  const icons = () => window.lucide && window.lucide.createIcons();
  const fmtDur = s => { s = Math.round(s); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, "0")}`; };
  const fmtSize = b => b > 1048576 ? (b / 1048576).toFixed(1) + " م.ب" : Math.round(b / 1024) + " ك.ب";
  const srcName = k => (D.sources && D.sources[k]) || k;
  const srcPill = k => `<span class="src-pill">${esc(srcName(k))}</span>`;
  // تطبيع النص العربي للبحث: إزالة التشكيل وتوحيد الألف والياء والتاء المربوطة
  const norm = s => String(s || "").toLowerCase()
    .replace(/[ً-ٰٟۖ-ۭـ]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  const byId = (arr, id) => arr.find(x => x.id === id);
  const lockScroll = on => { document.documentElement.style.overflow = on ? "hidden" : ""; };

  /* ---------------- ربط النصوص العامة ---------------- */
  $$("[data-bind]").forEach(el => {
    const val = el.dataset.bind.split(".").reduce((o, k) => o && o[k], D);
    if (val) el.textContent = val;
  });
  $$("[data-src]").forEach(el => { el.textContent = srcName(el.dataset.src); });

  /* ---------------- إحصاءات الواجهة ---------------- */
  $("#heroStats").innerHTML = [
    [D.videos.length, "فيديوهات"], [D.images.length, "صور وتصاميم"],
    [D.documents.length, "مستندات"], [D.messages.length, "رسائل توعوية"], [D.quiz.length, "أسئلة تفاعلية"]
  ].map(([n, l]) => `<div><dt>${l}</dt><dd>${n}</dd></div>`).join("");

  /* ---------------- عن النزاهة ---------------- */
  $("#aboutGrid").innerHTML = D.about.map((a, i) => `
    <article class="about-card reveal" style="--d:${i % 3}" id="about-${a.id}">
      <span class="about-card__icon">${icon(a.icon)}</span>
      <h3>${esc(a.title)}</h3>
      ${a.body.map(p => `<p>${esc(p)}</p>`).join("")}
      <div class="srcs">${a.sources.map(srcPill).join("")}</div>
    </article>`).join("");
  $("#factsList").innerHTML = D.facts.map(f => `<li>${esc(f)}</li>`).join("");

  /* ---------------- القيم ---------------- */
  $("#valuesGrid").innerHTML = D.values.map((v, i) => `
    <div class="value reveal" style="--d:${i % 4}" id="value-${v.id}" tabindex="0" role="button" aria-pressed="false" aria-label="قيمة ${esc(v.title)} — اضغط لقلب البطاقة">
      <div class="value__inner">
        <div class="value__face value__front">
          <span class="num">${String(i + 1).padStart(2, "0")}</span>
          <span class="ico">${icon(v.icon)}</span>
          <h3>${esc(v.title)}</h3>
          <p>${esc(v.front)}</p>
          <span class="hint">${icon("rotate-3d")}اقلب البطاقة</span>
        </div>
        <div class="value__face value__back" aria-hidden="true">
          <h4>${esc(v.title)}</h4>
          <blockquote>${esc(v.quote)}</blockquote>
          ${srcPill(v.source)}
        </div>
      </div>
    </div>`).join("");
  const flip = card => {
    const on = card.classList.toggle("is-flipped");
    card.setAttribute("aria-pressed", on);
    $(".value__back", card).setAttribute("aria-hidden", !on);
    $(".value__front", card).setAttribute("aria-hidden", on);
  };
  $$("#valuesGrid .value").forEach(card => {
    card.addEventListener("click", () => flip(card));
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(card); } });
  });

  /* ---------------- مكتبة الفيديو ---------------- */
  const vState = { cat: "الكل", q: "" };
  const videoCats = ["الكل", ...D.videoCategories.filter(c => D.videos.some(v => v.category === c)),
    ...[...new Set(D.videos.map(v => v.category))].filter(c => !D.videoCategories.includes(c))];
  $("#videoFilters").innerHTML = videoCats.map(c => {
    const n = c === "الكل" ? D.videos.length : D.videos.filter(v => v.category === c).length;
    return `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${c === "الكل"}">${esc(c)}<span class="count">${n}</span></button>`;
  }).join("");
  $("#videoGrid").innerHTML = D.videos.map((v, i) => `
    <button type="button" class="vcard reveal" style="--d:${i % 3}" data-video="${v.id}" id="video-${v.id}" aria-label="تشغيل فيديو: ${esc(v.title)} — المدة ${fmtDur(v.duration)}">
      <span class="vcard__thumb">
        <img src="${url(v.thumb)}" alt="" loading="lazy" decoding="async" width="960" height="540">
        <span class="vcard__play">${icon("play")}</span>
        <span class="vcard__dur">${fmtDur(v.duration)}</span>
        ${v.captions ? `<span class="vcard__cc" title="يتضمن ترجمة نصية">CC</span>` : ""}
      </span>
      <span class="vcard__body">
        <span class="vcard__cat">${esc(v.category)}</span>
        <h3>${esc(v.title)}</h3>
        <p>${esc(v.description)}</p>
        <span class="vcard__file">${icon(v.youtube ? "monitor-play" : "file-video")}<span>${esc(v.originalName || v.youtube)}</span></span>
      </span>
    </button>`).join("");
  const filterVideos = () => {
    const q = norm(vState.q.trim());
    let shown = 0;
    D.videos.forEach(v => {
      const okCat = vState.cat === "الكل" || v.category === vState.cat;
      const okQ = !q || norm([v.title, v.description, v.category, (v.tags || []).join(" "), v.originalName].join(" ")).includes(q);
      const ok = okCat && okQ;
      $(`#video-${v.id}`).classList.toggle("is-hidden", !ok);
      if (ok) shown++;
    });
    $("#videoEmpty").hidden = shown > 0;
  };
  $("#videoFilters").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    vState.cat = b.dataset.cat;
    $$("#videoFilters .chip").forEach(c => c.setAttribute("aria-pressed", c === b));
    filterVideos();
  });
  $("#videoSearch").addEventListener("input", e => { vState.q = e.target.value; filterVideos(); });
  $("#videoGrid").addEventListener("click", e => {
    const c = e.target.closest("[data-video]"); if (c) openVideo(c.dataset.video);
  });

  /* نافذة تشغيل الفيديو */
  const vModal = $("#videoModal");
  const ytId = u => { const m = String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : null; };
  function openVideo(id, start = 0) {
    const v = byId(D.videos, id); if (!v) return;
    $("#videoModalTitle").textContent = v.title;
    $("#videoModalCat").textContent = `${v.category} · ${fmtDur(v.duration)}`;
    $("#videoModalDesc").textContent = v.description;
    $("#videoModalFile").textContent = v.originalName ? `الملف الأصلي: ${v.originalName}` : v.youtube;
    const wrap = $("#playerWrap");
    wrap.classList.toggle("is-portrait", !!v.portrait);
    if (v.youtube && ytId(v.youtube)) {
      wrap.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${ytId(v.youtube)}?rel=0&start=${Math.floor(start)}" title="${esc(v.title)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    } else {
      wrap.innerHTML = `<video controls playsinline preload="metadata" poster="${url(v.thumb)}" src="${url(v.file)}">متصفحك لا يدعم تشغيل الفيديو.</video>`;
      const vid = $("video", wrap);
      if (v.captions && "VTTCue" in window) {
        const tr = vid.addTextTrack("captions", "العربية", "ar");
        v.captions.forEach(([a, b, t]) => tr.addCue(new VTTCue(a, b, t)));
        tr.mode = "showing";
      }
      vid.addEventListener("loadedmetadata", () => { if (start) vid.currentTime = start; }, { once: true });
      vid.addEventListener("error", () => { wrap.insertAdjacentHTML("beforeend", `<p class="empty" style="color:#fff">تعذّر تحميل الفيديو. تأكد من وجود الملف: ${esc(v.file)}</p>`); }, { once: true });
      // التشغيل يبدأ فقط لأن المستخدم ضغط زر التشغيل (لا تشغيل تلقائي عند تحميل الصفحة)
      vid.play().catch(() => {});
    }
    openDialog(vModal);
  }
  vModal.addEventListener("close", () => {
    const vid = $("#playerWrap video");
    if (vid) { vid.pause(); vid.removeAttribute("src"); vid.load(); }
    $("#playerWrap").innerHTML = "";
  });

  /* ---------------- النوافذ: فتح وإغلاق مشترك ---------------- */
  let lastFocus = null;
  function openDialog(dlg) {
    if (!dlg.open) { lastFocus = document.activeElement; dlg.showModal(); lockScroll(true); }
  }
  $$("dialog.modal").forEach(dlg => {
    dlg.addEventListener("click", e => {
      if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
    });
    dlg.addEventListener("close", () => {
      lockScroll(false);
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    });
  });

  /* ---------------- معرض الصور ---------------- */
  const iState = { cat: "الكل", list: D.images.slice(), idx: 0, zoom: 1, x: 0, y: 0 };
  const imgCats = ["الكل", ...D.imageCategories.filter(c => D.images.some(m => m.category === c))];
  $("#imageFilters").innerHTML = imgCats.map(c => {
    const n = c === "الكل" ? D.images.length : D.images.filter(m => m.category === c).length;
    return `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${c === "الكل"}">${esc(c)}<span class="count">${n}</span></button>`;
  }).join("");
  $("#galleryGrid").innerHTML = D.images.map((m, i) => `
    <button type="button" class="gcard reveal" style="--d:${i % 3}" data-img="${m.id}" id="image-${m.id}" aria-label="عرض الصورة: ${esc(m.title)}">
      <span class="gcard__img"><img src="${url(m.preview || m.file)}" alt="${esc(m.alt || m.title)}" loading="lazy" decoding="async"></span>
      <span class="gcard__body">
        <span class="vcard__cat">${esc(m.category)}</span>
        <h3>${esc(m.title)}</h3>
        <p>${esc(m.description)}</p>
        <span class="vcard__file">${icon("image")}<span>${esc(m.originalName)}</span></span>
      </span>
    </button>`).join("");
  $("#imageFilters").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    iState.cat = b.dataset.cat;
    $$("#imageFilters .chip").forEach(c => c.setAttribute("aria-pressed", c === b));
    D.images.forEach(m => $(`#image-${m.id}`).classList.toggle("is-hidden", !(iState.cat === "الكل" || m.category === iState.cat)));
  });
  $("#galleryGrid").addEventListener("click", e => { const c = e.target.closest("[data-img]"); if (c) openImage(c.dataset.img); });

  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbStage = $("#lbStage");
  function openImage(id) {
    iState.list = D.images.filter(m => iState.cat === "الكل" || m.category === iState.cat);
    if (!iState.list.some(m => m.id === id)) iState.list = D.images.slice();
    iState.idx = iState.list.findIndex(m => m.id === id);
    showImage(); openDialog(lb);
  }
  function showImage() {
    const m = iState.list[iState.idx];
    lbImg.src = url(m.file); lbImg.alt = m.alt || m.title;
    $("#lbTitle").textContent = m.title;
    $("#lbCat").textContent = `${m.category} · ${iState.idx + 1} من ${iState.list.length}`;
    $("#lbCaption").textContent = m.description;
    const dl = $("#lbDownload");
    dl.hidden = !m.downloadable;
    if (m.downloadable) { dl.href = url(m.file); dl.setAttribute("download", m.originalName); }
    const multi = iState.list.length > 1;
    $("#lbPrev").hidden = $("#lbNext").hidden = !multi;
    setZoom(1);
  }
  function setZoom(z, keepPan) {
    iState.zoom = Math.min(4, Math.max(1, z));
    if (!keepPan || iState.zoom === 1) { iState.x = 0; iState.y = 0; }
    lbImg.style.transform = `translate(${iState.x}px, ${iState.y}px) scale(${iState.zoom})`;
    $("#lbZoomVal").textContent = Math.round(iState.zoom * 100) + "%";
    lbStage.classList.toggle("is-zoomed", iState.zoom > 1);
  }
  const step = d => { iState.idx = (iState.idx + d + iState.list.length) % iState.list.length; showImage(); };
  $("#lbNext").addEventListener("click", () => step(1));
  $("#lbPrev").addEventListener("click", () => step(-1));
  $("#lbZoomIn").addEventListener("click", () => setZoom(iState.zoom + .5, true));
  $("#lbZoomOut").addEventListener("click", () => setZoom(iState.zoom - .5, true));
  lbStage.addEventListener("wheel", e => { e.preventDefault(); setZoom(iState.zoom + (e.deltaY < 0 ? .25 : -.25), true); }, { passive: false });
  let drag = null, moved = false;
  lbStage.addEventListener("pointerdown", e => {
    if (e.target.closest(".lb-nav")) return;
    moved = false;
    drag = { sx: e.clientX, sy: e.clientY, x: iState.x, y: iState.y };
    lbStage.setPointerCapture(e.pointerId);
  });
  lbStage.addEventListener("pointermove", e => {
    if (!drag) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    if (iState.zoom > 1 && moved) {
      lbStage.classList.add("is-dragging");
      iState.x = drag.x + dx; iState.y = drag.y + dy;
      lbImg.style.transition = "none";
      lbImg.style.transform = `translate(${iState.x}px, ${iState.y}px) scale(${iState.zoom})`;
    }
  });
  lbStage.addEventListener("pointerup", e => {
    if (!drag) return;
    const dx = e.clientX - drag.sx;
    lbStage.classList.remove("is-dragging"); lbImg.style.transition = "";
    if (!moved && e.target === lbImg) setZoom(iState.zoom > 1 ? 1 : 2);           // نقرة = تكبير/إرجاع
    else if (iState.zoom === 1 && Math.abs(dx) > 60 && iState.list.length > 1) step(dx > 0 ? 1 : -1); // سحب = تنقل
    drag = null;
  });
  lb.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") { e.preventDefault(); step(1); }    // RTL: اليسار = التالي
    if (e.key === "ArrowRight") { e.preventDefault(); step(-1); }
    if (e.key === "+" || e.key === "=") setZoom(iState.zoom + .5, true);
    if (e.key === "-") setZoom(iState.zoom - .5, true);
  });

  /* ---------------- المكتبة المعرفية ---------------- */
  $("#docGrid").innerHTML = D.documents.map(d => `
    <article class="dcard" id="doc-${d.id}">
      <span class="dcard__icon" aria-hidden="true">${icon(d.type === "PDF" ? "file-text" : d.type === "PowerPoint" ? "presentation" : "file-type")}<span>${esc(d.ext)}</span></span>
      <div>
        <h3>${esc(d.title)}</h3>
        <p>${esc(d.description)}</p>
        <div class="dcard__meta">
          <span>${icon("file")}${esc(d.type)} (${esc(d.ext)})</span>
          <span>${icon("hard-drive")}${fmtSize(d.size)}</span>
          <span>${icon("tag")}${esc(d.group)}</span>
        </div>
        <div class="dcard__meta" style="margin-top:-.6rem"><span title="اسم الملف الأصلي">${icon("paperclip")}${esc(d.originalName)}</span></div>
        <div class="dcard__actions">
          <button type="button" class="btn btn--sm btn--green" data-preview="${d.id}">${icon("eye")}معاينة</button>
          <a class="btn btn--sm btn--outline" href="${url(d.file)}" download="${esc(d.originalName)}">${icon("download")}تحميل</a>
        </div>
      </div>
    </article>`).join("");
  $("#docGrid").addEventListener("click", e => { const b = e.target.closest("[data-preview]"); if (b) openDoc(b.dataset.preview); });

  function msgsHTML() {
    let html = `<h4 class="title">عنوان العرض التقديمي</h4><p class="sub">الرسائل التوعوية المقترحة بمناسبة اليوم الدولي لمكافحة الفساد 2026م</p>`;
    let topic = "";
    D.messages.forEach(m => {
      if (m.topic !== topic) { topic = m.topic; html += `<h4>${esc(topic)}</h4>`; }
      html += `<div class="m"><small>${m.n}-</small><b>${m.quote ? `"${esc(m.text)}"` : esc(m.text)}</b>${m.by ? `<em>${esc(m.by)}</em>` : ""}<span class="foot">${esc(D.messagesFooter)}</span></div>`;
    });
    return html;
  }
  function openDoc(id) {
    const d = byId(D.documents, id); if (!d) return;
    $("#docModalTitle").textContent = d.title;
    $("#docModalType").textContent = `${d.type} · ${d.originalName}`;
    const dl = $("#docModalDownload"); dl.href = url(d.file); dl.setAttribute("download", d.originalName);
    let html = "";
    if (d.contentFromMessages) html = msgsHTML();
    else if (d.content) html = d.content.map((s, i) => {
      let h = s.h ? `<h4${!s.p && !s.list ? ' class="title"' : ""}>${esc(s.h)}</h4>` : "";
      if (s.sub) h += `<p class="sub">${esc(s.sub)}</p>`;
      if (s.p) h += s.p.map(p => `<p>${esc(p)}</p>`).join("");
      if (s.list) h += `<ul>${s.list.map(li => `<li>${esc(li)}</li>`).join("")}</ul>`;
      return h;
    }).join("");
    else html = `<p class="empty">لا تتوفر معاينة نصية لهذا الملف. يمكنك تحميله وفتحه.</p>`;
    $("#docModalBody").innerHTML = html;
    $("#docModalBody").scrollTop = 0;
    openDialog($("#docModal"));
    icons();
  }

  $("#msgGrid").innerHTML = D.messages.map((m, i) => `
    <article class="msg ${m.quote ? "msg--quote" : ""} reveal" style="--d:${i % 3}" id="msg-${m.n}">
      <span class="msg__n">${String(m.n).padStart(2, "0")}</span>
      <span class="msg__topic">${esc(m.topic)}</span>
      <p class="msg__text">${esc(m.text)}</p>
      ${m.by ? `<p class="msg__by">— ${esc(m.by)}</p>` : ""}
      <span class="msg__foot">${icon("calendar-days")}${esc(D.messagesFooter)}</span>
    </article>`).join("");

  const C = D.contact;
  const chIcons = { "الحضور الشخصي": "building-2", "تطبيق نزاهة": "smartphone", "الموقع الإلكتروني": "globe", "البرقيات": "send", "الفاكس": "printer", "البريد": "mail" };
  $("#contactBlock").innerHTML = `
    <div class="contact__card">
      <h3>${icon("contact")}بيانات التواصل مع الهيئة ${srcPill("contact")}</h3>
      <ul class="contact__list">
        <li><span class="ci">${icon("phone")}</span><div><b>الهاتف</b><a href="tel:${C.phone}" class="ltr">${C.phone}</a></div></li>
        <li><span class="ci">${icon("mail")}</span><div><b>البريد الإلكتروني</b><a href="mailto:${C.email}" class="ltr">${C.email}</a></div></li>
        <li><span class="ci">${icon("printer")}</span><div><b>الفاكس</b><span class="ltr">${C.fax}</span></div></li>
        <li><span class="ci">${icon("map-pin")}</span><div><b>الموقع</b><span style="font-weight:500">${esc(C.address)}، ${esc(C.hours)}</span></div></li>
        <li><span class="ci">${icon("globe")}</span><div><b>الموقع الإلكتروني (كما ظهر في الفيديوهات)</b><a href="${C.website}" target="_blank" rel="noopener" class="ltr">www.nazaha.gov.sa</a></div></li>
      </ul>
    </div>
    <div class="contact__card">
      <h3>${icon("megaphone")}قنوات تقديم البلاغ ${srcPill("vIkh")}</h3>
      <ul class="contact__list channels">${C.channels.map(c => `<li>${icon(chIcons[c] || "check")}${esc(c)}</li>`).join("")}</ul>
      <p style="margin-top:1.2rem;font-size:.9rem;color:var(--ink-2)">الإبلاغ عن جرائم الفساد ومرتكبيها يسهم في حماية النزاهة ومكافحة الفساد.</p>
      <button type="button" class="btn btn--sm btn--green" style="margin-top:1rem" data-video-open="balagh">${icon("play")}شاهد: مراحل البلاغ في نزاهة</button>
    </div>`;
  $("#contactBlock").addEventListener("click", e => { const b = e.target.closest("[data-video-open]"); if (b) openVideo(b.dataset.videoOpen); });

  /* تبويبات المكتبة (مع دعم الأسهم) */
  const tabs = $$('.tabs [role="tab"]');
  const selectTab = t => {
    tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; });
    $$(".reveal", $("#" + t.getAttribute("aria-controls"))).forEach(el => el.classList.add("is-in"));
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", e => {
      const d = e.key === "ArrowLeft" ? 1 : e.key === "ArrowRight" ? -1 : 0;
      if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); selectTab(n); }
    });
  });

  /* ---------------- مواقف تجسد النزاهة ---------------- */
  $("#storyList").innerHTML = D.stories.map((s, i) => `
    <button type="button" class="story-tab" role="tab" id="story-${s.id}" data-story="${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
      <span class="si">${icon(s.icon)}</span>
      <span><b>${esc(s.title)}</b><small>${esc(s.value)}</small></span>
    </button>`).join("");
  function showStory(i) {
    const s = D.stories[i];
    $$("#storyList .story-tab").forEach((t, j) => { t.setAttribute("aria-selected", i === j); t.tabIndex = i === j ? 0 : -1; });
    const v = s.video && byId(D.videos, s.video);
    const media = v ? `
      <button type="button" class="stage__media" data-sv="${v.id}" data-st="${s.start || 0}" aria-label="شاهد المشهد: ${esc(s.title)}">
        <img src="${url(s.thumb || v.thumb)}" alt="" loading="lazy">
        <span class="vcard__play">${icon("play")}</span>
        <span class="stage__at">${s.start ? `يبدأ من ${fmtDur(s.start)} · ` : ""}${esc(v.title)}</span>
      </button>` : `<div class="stage__doc"><span class="ci">${icon("scroll-text")}</span><button type="button" class="btn btn--sm btn--ghost" data-sd="${s.doc}">${icon("eye")}اقرأ النص كاملاً</button></div>`;
    $("#storyStage").setAttribute("aria-labelledby", `story-${s.id}`);
    $("#storyStage").innerHTML = `${media}
      <div class="stage__text">
        <span class="tag">${esc(s.value)}</span>
        <h3>${esc(s.title)}</h3>
        <p class="scene">${esc(s.scene)}</p>
        <blockquote>${esc(s.line)}</blockquote>
        ${srcPill(v ? ({ school: "vSchool", bracelet: "vBracelet", balagh: "vBalagh" }[v.id] || v.title) : "radio")}
      </div>`;
    icons();
  }
  $("#storyList").addEventListener("click", e => { const t = e.target.closest("[data-story]"); if (t) showStory(+t.dataset.story); });
  $("#storyList").addEventListener("keydown", e => {
    const list = $$("#storyList .story-tab"), i = list.indexOf(document.activeElement);
    if (i < 0) return;
    const d = ["ArrowDown", "ArrowLeft"].includes(e.key) ? 1 : ["ArrowUp", "ArrowRight"].includes(e.key) ? -1 : 0;
    if (d) { e.preventDefault(); const n = (i + d + list.length) % list.length; list[n].focus(); showStory(n); }
  });
  $("#storyStage").addEventListener("click", e => {
    const m = e.target.closest("[data-sv]"); if (m) return openVideo(m.dataset.sv, +m.dataset.st);
    const d = e.target.closest("[data-sd]"); if (d) openDoc(d.dataset.sd);
  });
  showStory(0);

  /* ---------------- الاختبار ---------------- */
  const qState = { i: 0, score: 0, answered: false };
  const letters = ["أ", "ب", "ج", "د"];
  function renderQ() {
    const q = D.quiz[qState.i], total = D.quiz.length;
    qState.answered = false;
    $("#quizBox").innerHTML = `
      <div class="quiz__top"><span>السؤال ${qState.i + 1} من ${total}</span><span class="quiz__score">${icon("star")}النتيجة: ${qState.score}</span></div>
      <div class="quiz__bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${qState.i}" aria-label="التقدم في الاختبار"><span style="width:${(qState.i / total) * 100}%"></span></div>
      <h3 class="quiz__q" id="qText" tabindex="-1">${esc(q.q)}</h3>
      <ul class="quiz__opts" role="list" aria-labelledby="qText">
        ${q.options.map((o, k) => `<li><button type="button" class="opt" data-k="${k}"><span class="k">${letters[k]}</span><span>${esc(o)}</span></button></li>`).join("")}
      </ul>
      <div id="qFeedback" aria-live="polite"></div>`;
    icons();
  }
  function answer(k) {
    if (qState.answered) return;
    qState.answered = true;
    const q = D.quiz[qState.i], right = k === q.answer;
    if (right) qState.score++;
    $$("#quizBox .opt").forEach((b, j) => {
      b.disabled = true;
      if (j === q.answer) { b.classList.add("is-right"); b.insertAdjacentHTML("beforeend", `<span class="mark">${icon("check-circle-2")}</span>`); }
      else if (j === k) { b.classList.add("is-wrong"); b.insertAdjacentHTML("beforeend", `<span class="mark">${icon("x-circle")}</span>`); }
    });
    const last = qState.i === D.quiz.length - 1;
    $("#qFeedback").innerHTML = `
      <div class="quiz__explain"><b>${right ? "إجابة صحيحة! أحسنت." : "إجابة غير صحيحة — الإجابة الصحيحة: " + esc(q.options[q.answer])}</b><span>${esc(q.explain)}</span>${srcPill(q.source)}</div>
      <div class="quiz__nav"><button type="button" class="btn btn--green" id="qNext">${last ? "عرض النتيجة" : "السؤال التالي"}${icon("arrow-left")}</button></div>`;
    $(".quiz__score").innerHTML = `${icon("star")}النتيجة: ${qState.score}`;
    icons();
    $("#qNext").focus();
  }
  function result() {
    const total = D.quiz.length, pct = qState.score / total, C2 = 2 * Math.PI * 70;
    const msg = pct === 1 ? ["ممتاز! نزاهتك معرفة وسلوك", "أجبت عن جميع الأسئلة بشكل صحيح. أنت قدوة في فهم قيم النزاهة، فكن سفيراً لها بين زملائك."]
      : pct >= .7 ? ["أحسنت! معرفة رائعة", "فهمك لقيم النزاهة واضح. راجع الأسئلة التي فاتتك لتكتمل الصورة."]
      : pct >= .4 ? ["بداية جيدة", "لديك أساس طيب. تصفّح أقسام المنصة وشاهد الفيديوهات ثم أعد المحاولة."]
      : ["لا بأس، التعلّم رحلة", "النزاهة قيمة نتعلمها ونمارسها. شاهد الفيديوهات واقرأ الرسائل التوعوية ثم أعد المحاولة."];
    $("#quizBox").innerHTML = `
      <div class="quiz__result" aria-live="polite">
        <div class="ring">
          <svg viewBox="0 0 160 160" aria-hidden="true"><defs><linearGradient id="ringGrad" x1="0" x2="1"><stop offset="0" stop-color="#1f7a54"/><stop offset="1" stop-color="#c9a24a"/></linearGradient></defs>
            <circle class="bg" cx="80" cy="80" r="70"/><circle class="fg" cx="80" cy="80" r="70" stroke-dasharray="${C2}" stroke-dashoffset="${C2}"/></svg>
          <b>${qState.score}/${total}</b>
        </div>
        <h3 tabindex="-1" id="qResTitle">${msg[0]}</h3>
        <p>${msg[1]}</p>
        <button type="button" class="btn btn--green" id="qRestart">${icon("rotate-ccw")}أعد الاختبار</button>
      </div>`;
    icons();
    requestAnimationFrame(() => requestAnimationFrame(() => { $(".ring .fg").style.strokeDashoffset = C2 * (1 - pct); }));
    $("#qResTitle").focus();
  }
  $("#quizBox").addEventListener("click", e => {
    const o = e.target.closest(".opt"); if (o) return answer(+o.dataset.k);
    if (e.target.closest("#qNext")) { if (qState.i < D.quiz.length - 1) { qState.i++; renderQ(); $("#qText").focus(); } else result(); }
    if (e.target.closest("#qRestart")) { qState.i = 0; qState.score = 0; renderQ(); $("#qText").focus(); }
  });
  renderQ();

  /* ---------------- فهرس الملفات ---------------- */
  $("#inventoryBody").innerHTML = D.inventory.map(f => `<tr><td>${esc(f.name)}</td><td>${esc(f.kind)}</td><td>${esc(f.status)}</td></tr>`).join("");

  /* ---------------- البحث الشامل ---------------- */
  const index = [
    ...D.videos.map(v => ({ g: "الفيديوهات", t: v.title, s: v.description, k: [v.category, (v.tags || []).join(" "), v.originalName], img: v.thumb, go: () => openVideo(v.id) })),
    ...D.images.map(m => ({ g: "الصور والتصاميم", t: m.title, s: m.description, k: [m.category, m.originalName], img: m.preview || m.file, go: () => openImage(m.id) })),
    ...D.documents.map(d => ({ g: "المستندات", t: d.title, s: d.description, k: [d.originalName, d.content ? JSON.stringify(d.content) : D.messages.map(m => m.text + m.topic).join(" ")], ic: "file-text", go: () => openDoc(d.id) })),
    ...D.values.map(v => ({ g: "القيم", t: v.title, s: v.quote, k: [v.front], ic: v.icon, go: () => jump(`#value-${v.id}`, el => { if (!el.classList.contains("is-flipped")) flip(el); }) })),
    ...D.about.map(a => ({ g: "عن النزاهة", t: a.title, s: a.body[0], k: a.body, ic: a.icon, go: () => jump(`#about-${a.id}`) })),
    ...D.messages.map(m => ({ g: "الرسائل التوعوية", t: m.topic, s: m.text, k: [m.by], ic: "megaphone", go: () => { selectTab($("#tab-msgs")); jump(`#msg-${m.n}`); } })),
    ...D.stories.map((s, i) => ({ g: "مواقف", t: s.title, s: s.line, k: [s.scene, s.value], ic: s.icon, go: () => { showStory(i); jump("#stories"); } })),
    ...D.facts.map(f => ({ g: "اعلمي وتذكّري", t: f, s: "", k: [], ic: "lightbulb", go: () => jump(".facts") })),
    { g: "التواصل", t: "بيانات التواصل وقنوات البلاغ", s: `الهاتف ${D.contact.phone} · ${D.contact.email}`, k: [D.contact.channels.join(" "), D.contact.address, "بلاغ إبلاغ هاتف فاكس"], ic: "phone", go: () => { selectTab($("#tab-contact")); jump("#library"); } }
  ].map(r => ({ ...r, n: norm([r.t, r.s, ...(r.k || [])].join(" ")) }));

  function jump(sel, after) {
    const el = $(sel); if (!el) return;
    el.classList.add("is-in");
    el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    el.animate([{ boxShadow: "0 0 0 0 rgba(201,162,74,.0)" }, { boxShadow: "0 0 0 6px rgba(201,162,74,.55)" }, { boxShadow: "0 0 0 0 rgba(201,162,74,0)" }], { duration: 1600, delay: 400 });
    if (after) setTimeout(() => after(el), 500);
  }
  const sModal = $("#searchModal"), sInput = $("#globalSearch"), sRes = $("#searchResults");
  let results = [], active = 0;
  const hl = (text, q) => {
    const t = esc(text); if (!q) return t;
    // تمييز أول تطابق مباشر إن وُجد
    const i = text.indexOf(q); return i < 0 ? t : esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
  };
  function runSearch() {
    const raw = sInput.value.trim(), q = norm(raw);
    if (!q) {
      sRes.innerHTML = `<p class="empty">اكتب كلمة للبحث، مثل: الأمانة، الغش، البلاغ، 9 ديسمبر…</p>`;
      results = []; return;
    }
    const words = q.split(/\s+/);
    results = index.filter(r => words.every(w => r.n.includes(w)));
    active = 0;
    if (!results.length) { sRes.innerHTML = `<p class="empty">لا توجد نتائج لـ «${esc(raw)}»</p>`; return; }
    let g = "", html = "";
    results.forEach((r, i) => {
      if (r.g !== g) { g = r.g; html += `<div class="grp">${esc(g)}</div>`; }
      html += `<button type="button" class="sr${i === 0 ? " is-active" : ""}" role="option" data-i="${i}" aria-selected="${i === 0}">
        <span class="ci">${r.img ? `<img src="${url(r.img)}" alt="" loading="lazy">` : icon(r.ic || "search")}</span>
        <span style="min-width:0"><b>${hl(r.t, raw)}</b>${r.s ? `<small>${hl(r.s, raw)}</small>` : ""}</span></button>`;
    });
    sRes.innerHTML = html; icons();
  }
  const setActive = i => {
    const items = $$(".sr", sRes); if (!items.length) return;
    active = (i + items.length) % items.length;
    items.forEach((x, j) => { x.classList.toggle("is-active", j === active); x.setAttribute("aria-selected", j === active); });
    items[active].scrollIntoView({ block: "nearest" });
  };
  const choose = i => { const r = results[i]; if (!r) return; sModal.close(); setTimeout(r.go, 60); };
  function openSearch() { openDialog(sModal); sInput.value = ""; runSearch(); sInput.focus(); }
  $("#searchOpen").addEventListener("click", openSearch);
  sInput.addEventListener("input", runSearch);
  sInput.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    if (e.key === "Enter") { e.preventDefault(); choose(active); }
  });
  sRes.addEventListener("click", e => { const b = e.target.closest(".sr"); if (b) choose(+b.dataset.i); });
  document.addEventListener("keydown", e => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" || (e.key === "/" && !typing && !document.querySelector("dialog[open]"))) {
      e.preventDefault(); if (!sModal.open) openSearch();
    }
  });

  /* ---------------- التنقل، التقدم، الظهور ---------------- */
  const nav = $("#nav"), bar = $("#progressBar"), toTop = $("#toTop");
  let ticking = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    nav.classList.toggle("is-solid", y > 40);
    toTop.classList.toggle("is-on", y > innerHeight * .8);
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => { scrollTo({ top: 0, behavior: "smooth" }); $(".brand").focus({ preventScroll: true }); });

  const menuBtn = $("#menuToggle"), links = $("#navLinks");
  const setMenu = open => {
    links.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
    menuBtn.innerHTML = icon(open ? "x" : "menu"); icons();
    if (open) nav.classList.add("is-solid"); else onScroll();
  };
  menuBtn.addEventListener("click", () => setMenu(!links.classList.contains("is-open")));
  links.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && links.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); } });

  const navMap = new Map($$("#navLinks a").map(a => [a.getAttribute("href").slice(1), a]));
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        navMap.forEach(a => { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
        const a = navMap.get(en.target.id); if (a) { a.classList.add("is-active"); a.setAttribute("aria-current", "true"); }
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach(s => secObs.observe(s));

  const revObs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); revObs.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
  $$(".reveal").forEach(el => revObs.observe(el));

  icons();
})();
