/* تأثيرات الواجهة المتحركة التفاعلية: جزيئات ذهبية، توهّج يتبع المؤشر، ميلان الملصق، كلمات متبدّلة، عدّاد الأرقام، شرارات عند النقر */
(() => {
  "use strict";
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const D = window.SITE_DATA || {};

  /* ١) الكلمات المتبدّلة من قيم المنصة */
  const rot = hero.querySelector("[data-rotate]");
  const words = (D.values || []).map(v => v.title).filter(Boolean);
  if (rot && words.length) {
    let i = 0;
    rot.textContent = words[0];
    if (!reduce && words.length > 1) {
      setInterval(() => {
        rot.classList.add("is-out");
        setTimeout(() => {
          i = (i + 1) % words.length;
          rot.textContent = words[i];
          rot.classList.remove("is-out");
        }, 380);
      }, 2400);
    }
  }

  /* ٢) عدّاد الأرقام عند ظهورها */
  const stats = document.getElementById("heroStats");
  if (stats && !reduce) {
    const dds = [...stats.querySelectorAll("dd")];
    const targets = dds.map(dd => parseInt(dd.textContent, 10) || 0);
    dds.forEach(dd => (dd.textContent = "0"));
    const run = () => {
      const t0 = performance.now(), dur = 1400;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        dds.forEach((dd, k) => (dd.textContent = Math.round(targets[k] * e)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(en => {
      if (en[0].isIntersecting) { setTimeout(run, 500); io.disconnect(); }
    });
    io.observe(stats);
  }

  if (reduce) return;

  /* ٣) التوهّج الذي يتبع المؤشر + ميلان الملصق ثلاثي الأبعاد */
  const visual = hero.querySelector(".hero__visual");
  let mx = .5, my = .5, tx = .5, ty = .5, raf = 0;
  const tick = () => {
    mx += (tx - mx) * .08; my += (ty - my) * .08;
    hero.style.setProperty("--mx", (mx * 100).toFixed(2) + "%");
    hero.style.setProperty("--my", (my * 100).toFixed(2) + "%");
    hero.style.setProperty("--px", ((mx - .5) * 2).toFixed(3));
    hero.style.setProperty("--py", ((my - .5) * 2).toFixed(3));
    raf = Math.abs(tx - mx) + Math.abs(ty - my) > .001 ? requestAnimationFrame(tick) : 0;
  };
  const aim = (x, y) => {
    const r = hero.getBoundingClientRect();
    tx = (x - r.left) / r.width; ty = (y - r.top) / r.height;
    if (!raf) raf = requestAnimationFrame(tick);
  };
  if (fine) {
    hero.addEventListener("pointermove", e => aim(e.clientX, e.clientY));
    hero.addEventListener("pointerleave", () => { tx = .5; ty = .5; if (!raf) raf = requestAnimationFrame(tick); });
    hero.classList.add("is-interactive");
  }
  if (visual && fine) {
    visual.addEventListener("pointermove", e => {
      const r = visual.getBoundingClientRect();
      visual.style.setProperty("--rx", (((e.clientY - r.top) / r.height - .5) * -14).toFixed(2) + "deg");
      visual.style.setProperty("--ry", (((e.clientX - r.left) / r.width - .5) * 16).toFixed(2) + "deg");
      visual.style.setProperty("--gx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      visual.style.setProperty("--gy", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
      visual.classList.add("is-tilt");
    });
    visual.addEventListener("pointerleave", () => visual.classList.remove("is-tilt"));
  }

  /* ٤) الجزيئات الذهبية على لوحة الرسم */
  const cv = document.createElement("canvas");
  cv.className = "hero__particles";
  cv.setAttribute("aria-hidden", "true");
  hero.querySelector(".hero__bg").appendChild(cv);
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, parts = [], sparks = [], running = true, mouse = null;

  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, (W * H) / 16000));
    parts = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .25, vy: -(Math.random() * .35 + .08),
      r: Math.random() * 1.8 + .6, a: Math.random() * .5 + .25, tw: Math.random() * Math.PI * 2
    }));
  };
  resize();
  addEventListener("resize", resize);

  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
  });
  hero.addEventListener("pointerleave", () => (mouse = null));

  /* شرارات عند النقر على الخلفية */
  hero.addEventListener("pointerdown", e => {
    if (e.target.closest("a,button,img,.hero__chip")) return;
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    for (let k = 0; k < 26; k++) {
      const ang = Math.random() * Math.PI * 2, sp = Math.random() * 3.2 + 1;
      sparks.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 1, r: Math.random() * 2 + 1 });
    }
    const ring = document.createElement("span");
    ring.className = "hero__ripple";
    ring.style.left = x + "px"; ring.style.top = y + "px";
    hero.appendChild(ring);
    ring.addEventListener("animationend", () => ring.remove());
  });

  const draw = () => {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.tw += .03;
      if (mouse) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14000) { const f = (14000 - d2) / 14000 * .9; p.x += dx / Math.sqrt(d2 + 1) * f; p.y += dy / Math.sqrt(d2 + 1) * f; }
      }
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
      const a = p.a * (.6 + .4 * Math.sin(p.tw));
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(226,196,124,${a})`; ctx.fill();
    }
    if (mouse) {
      for (const p of parts) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 170) {
          ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = `rgba(226,196,124,${(1 - d / 170) * .28})`; ctx.lineWidth = .7; ctx.stroke();
        }
      }
    }
    for (let k = sparks.length - 1; k >= 0; k--) {
      const s = sparks[k];
      s.x += s.vx; s.y += s.vy; s.vx *= .95; s.vy = s.vy * .95 + .04; s.life -= .022;
      if (s.life <= 0) { sparks.splice(k, 1); continue; }
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(243,226,180,${s.life})`; ctx.fill();
    }
    requestAnimationFrame(draw);
  };

  /* إيقاف الرسم عندما تكون الواجهة خارج الشاشة لتوفير الطاقة */
  new IntersectionObserver(en => {
    const vis = en[0].isIntersecting;
    if (vis && !running) { running = true; requestAnimationFrame(draw); }
    else if (!vis) running = false;
  }).observe(hero);
  requestAnimationFrame(draw);
})();

/* Quran recitation card: muted autoplay, sound toggle */
(function () {
  var box = document.getElementById('heroQuran');
  if (!box) return;
  var v = box.querySelector('video'), btn = box.querySelector('.hero__quran-sound');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); }
  function icon(name) {
    btn.querySelector('svg, i').outerHTML = '<i data-lucide="' + name + '"></i>';
    if (window.lucide) window.lucide.createIcons();
  }
  btn.addEventListener('click', function () {
    var on = v.muted;
    v.muted = !on;
    if (on) { v.currentTime = 0; v.play().catch(function () {}); }
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'كتم صوت التلاوة' : 'تشغيل صوت التلاوة');
    btn.querySelector('span').textContent = on ? 'إيقاف الصوت' : 'استمع';
    box.classList.toggle('is-playing', on);
    icon(on ? 'volume-2' : 'volume-x');
  });
  /* pause when the hero is off screen */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { if (!v.muted || v.hasAttribute('autoplay')) v.play().catch(function () {}); }
      else v.pause();
    }, { threshold: 0.1 }).observe(box);
  }
})();

/* Hadith audio card */
(function () {
  var box = document.getElementById('heroHadith');
  if (!box) return;
  var a = box.querySelector('audio'), btn = box.querySelector('.hero__hadith-play'),
      fill = box.querySelector('.hero__hadith-fill'), track = box.querySelector('.hero__hadith-track'),
      time = box.querySelector('.hero__hadith-time'), more = box.querySelector('.hero__hadith-more');
  var qv = document.querySelector('.hero__quran-video'), qbtn = document.querySelector('.hero__quran-sound');
  function fmt(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function setIcon(name) { var el = btn.querySelector('svg, i'); el.outerHTML = '<i data-lucide="' + name + '"></i>'; if (window.lucide) window.lucide.createIcons(); }
  function ui(playing) {
    box.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    btn.setAttribute('aria-label', playing ? 'إيقاف الحديث الشريف' : 'تشغيل الحديث الشريف');
    setIcon(playing ? 'pause' : 'play');
  }
  btn.addEventListener('click', function () {
    if (a.paused) {
      if (qv && !qv.muted && qbtn) qbtn.click(); /* mute the recitation first */
      a.play().catch(function () {});
    } else a.pause();
  });
  a.addEventListener('play', function () { ui(true); });
  a.addEventListener('pause', function () { ui(false); });
  a.addEventListener('ended', function () { a.currentTime = 0; ui(false); });
  a.addEventListener('loadedmetadata', function () { time.textContent = fmt(a.duration); });
  a.addEventListener('timeupdate', function () {
    if (!a.duration) return;
    fill.style.width = (a.currentTime / a.duration * 100) + '%';
    time.textContent = fmt(a.paused && !a.currentTime ? a.duration : a.duration - a.currentTime);
  });
  track.addEventListener('click', function (e) {
    if (!a.duration) return;
    var r = track.getBoundingClientRect();
    a.currentTime = a.duration * Math.min(1, Math.max(0, (r.right - e.clientX) / r.width)); /* RTL */
  });
  /* the recitation sound button pauses the hadith */
  if (qbtn) qbtn.addEventListener('click', function () { setTimeout(function () { if (qv && !qv.muted) a.pause(); }, 0); });
  more.addEventListener('click', function () {
    var open = box.classList.toggle('is-open');
    more.setAttribute('aria-expanded', open ? 'true' : 'false');
    more.textContent = open ? 'إخفاء' : 'عرض الحديث كاملاً';
  });
})();
