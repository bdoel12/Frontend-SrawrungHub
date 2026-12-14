/* SrawungHub - penyambung antar layar (frontend saja, tanpa backend) */
(function () {
  'use strict';

  var PAGES = {
    index: 'index.html',
    onboarding: '01-onboarding.html',
    daftar: '02a-daftar-mahasiswa.html',
    alumni: '02b-daftar-alumni.html',
    buat: '03-buat-profil.html',
    beranda: '04-beranda.html',
    career: '05-career.html',
    'detail-career': '06-detail-career.html',
    lamar: '07-form-lamar.html',
    sukses: '08-sukses.html',
    info: '09-info.html',
    'detail-info': '10-detail-info.html',
    talk: '11-talk.html',
    profil: '12-profil-saya.html',
    publik: '13-profil-publik-alumni.html',
    lamaranku: '14-lamaranku.html',
    posting: '15-posting-peluang.html',
    kelola: '16-kelola-pelamar.html',
    cari: '17-cari-filter.html'
  };
  var TABS = { beranda: 1, career: 1, info: 1, profil: 1 };
  var BACK_FALLBACK = {
    daftar: 'onboarding', alumni: 'daftar', buat: 'daftar', 'detail-career': 'career', lamar: 'detail-career',
    'detail-info': 'info', talk: 'beranda', publik: 'career', lamaranku: 'profil', posting: 'career',
    kelola: 'profil', cari: 'beranda'
  };
  var HASH = {
    beranda: 'beranda', career: 'career', info: 'info', profil: 'profil', talk: 'talk', lamaranku: 'lamaranku',
    peluangku: 'kelola', lewati: 'daftar'
  };

  var page = document.body.getAttribute('data-page') || '';
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- util ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function norm(t) { return (t || '').replace(/\s+/g, ' ').trim(); }
  function ss(k, v) {
    try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  function btnText(t, root) { return $$('button,a', root).filter(function (e) { return norm(e.textContent) === t; }); }
  function byLabel(t) { return $('[aria-label="' + t + '"]'); }
  function arts(t) { return $$('article').filter(function (a) { return norm(a.textContent).indexOf(t) > -1; }); }
  function setText(el, t) { if (!el) return; var s = $('span', el); (s || el).textContent = t; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- navigasi ---------- */
  function go(key, o) {
    o = o || {};
    var url = PAGES[key] + (o.q !== undefined ? '?q=' + encodeURIComponent(o.q) : '');
    ss('dir', o.tab ? 'tab' : 'f');
    if (!o.replace && !o.tab) ss('depth', String((parseInt(ss('depth') || '0', 10)) + 1));
    if (o.replace || o.tab) location.replace(url); else location.href = url;
  }
  function back() {
    var d = parseInt(ss('depth') || '0', 10);
    if (d > 0 && history.length > 1) {
      ss('depth', String(d - 1)); ss('dir', 'b');
      history.back();
    } else {
      ss('dir', 'b');
      go(BACK_FALLBACK[page] || 'beranda', { replace: true });
    }
  }
  function link(el, key, o) {
    if (!el) return;
    el.classList.add('sr-tap');
    if (!/^(A|BUTTON)$/.test(el.tagName)) { el.setAttribute('role', 'link'); el.tabIndex = 0; }
    el.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-sr-stop]') && e.target.closest('[data-sr-stop]') !== el) return;
      e.preventDefault(); go(key, o);
    });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target === el) { e.preventDefault(); go(key, o); } });
  }

  /* ---------- toast, sheet, confetti ---------- */
  var toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.id = 'sr-toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    void toastEl.offsetWidth;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
  }
  var ov, shEl, shCloseCb;
  function openSheet(node, plain) {
    if (!ov) {
      ov = document.createElement('div'); ov.className = 'sr-overlay';
      shEl = document.createElement('div'); shEl.className = 'sr-sheet'; shEl.setAttribute('role', 'dialog'); shEl.setAttribute('aria-modal', 'true');
      document.body.appendChild(ov); document.body.appendChild(shEl);
      ov.addEventListener('click', closeSheet);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
      var y0 = null;
      shEl.addEventListener('touchstart', function (e) { if (shEl.scrollTop <= 0) y0 = e.touches[0].clientY; else y0 = null; }, { passive: true });
      shEl.addEventListener('touchend', function (e) { if (y0 !== null && e.changedTouches[0].clientY - y0 > 90) closeSheet(); y0 = null; }, { passive: true });
    }
    shEl.innerHTML = '';
    shEl.classList.toggle('sr-plain', !!plain);
    if (!plain) { var g = document.createElement('div'); g.className = 'sr-grab'; g.innerHTML = '<i></i>'; shEl.appendChild(g); }
    shEl.appendChild(node);
    void shEl.offsetWidth;
    ov.classList.add('on'); shEl.classList.add('on');
    return shEl;
  }
  function closeSheet() {
    if (!shEl) return;
    ov.classList.remove('on'); shEl.classList.remove('on');
    if (shCloseCb) { var f = shCloseCb; shCloseCb = null; f(); }
  }
  function mkNode(html) { var d = document.createElement('div'); d.innerHTML = html; return d; }

  function confetti() {
    if (reduced) return;
    var c = document.createElement('canvas'); c.id = 'sr-confetti'; document.body.appendChild(c);
    var w = c.width = innerWidth, h = c.height = innerHeight, x = c.getContext('2d');
    var cols = ['#F2D58A', '#C3CCE8', '#E6C7A8', '#CFE0B5', '#F2BBA8', '#D9A441', '#2F3E6B'];
    var ps = [];
    for (var i = 0; i < 90; i++) ps.push({ x: w / 2 + (Math.random() - .5) * 80, y: h * .45, vx: (Math.random() - .5) * 11, vy: -Math.random() * 12 - 3, s: 6 + Math.random() * 7, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[i % cols.length] });
    var t0 = performance.now();
    (function tick(t) {
      x.clearRect(0, 0, w, h);
      ps.forEach(function (p) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.strokeStyle = '#1A1714'; x.lineWidth = 1; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.strokeRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
      if (t - t0 < 2600) requestAnimationFrame(tick); else c.remove();
    })(t0);
  }

  function busy(btn, ms, done) {
    if (btn.disabled) return;
    var html = btn.innerHTML; btn.disabled = true; btn.style.minHeight = btn.offsetHeight + 'px';
    btn.innerHTML = '<span class="sr-dots" aria-label="Memproses"><i></i><i></i><i></i></span>';
    setTimeout(function () { btn.disabled = false; btn.innerHTML = html; btn.style.minHeight = ''; done(); }, reduced ? 0 : ms);
  }
  function bad(el, msg) {
    toast(msg);
    if (!el) return;
    el.classList.remove('sr-shake'); void el.offsetWidth; el.classList.add('sr-shake');
    setTimeout(function () { el.classList.remove('sr-shake'); }, 500);
    if (el.focus) el.focus({ preventScroll: false });
  }
  function pickImage(cb) {
    var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
    f.addEventListener('change', function () {
      var file = f.files && f.files[0]; if (!file) return;
      var r = new FileReader(); r.onload = function () { cb(r.result, file); }; r.readAsDataURL(file);
    });
    f.click();
  }

  /* ---------- toggle chip ---------- */
  var ACT = ['bg-primary', 'text-on-primary'], INA = ['bg-surface', 'border-[1.5px]', 'border-outline-subtle', 'text-on-surface'];
  function chipOn(b) { return b.classList.contains('bg-primary'); }
  function swapChip(b, on) {
    var inaC = b.classList.contains('bg-surface-container');
    if (on) { b.classList.remove('bg-surface', 'bg-surface-container', 'border-[1.5px]', 'border-outline-subtle', 'text-on-surface'); b.classList.add('bg-primary', 'text-on-primary'); }
    else { b.classList.remove('bg-primary', 'text-on-primary'); if (inaC || b.hasAttribute('data-sr-sc')) b.classList.add('bg-surface-container'); else b.classList.add('bg-surface', 'border-[1.5px]', 'border-outline-subtle', 'text-on-surface'); }
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  function radioChips(btns, pick) {
    btns.forEach(function (b) {
      if (b.classList.contains('bg-surface-container')) b.setAttribute('data-sr-sc', '1');
      b.addEventListener('click', function () {
        if (chipOn(b)) return;
        btns.forEach(function (o) { if (o !== b && chipOn(o)) swapChip(o, false); });
        swapChip(b, true);
        try { b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }); } catch (e) {}
        if (pick) pick(b, norm(b.textContent));
      });
    });
  }
  function selRing(btns, b) { btns.forEach(function (o) { o.classList.toggle('sr-sel', o === b); o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); }

  /* ---------- gambar cadangan (jika gambar Stitch tidak termuat) ---------- */
  var PAL = ['#F2D58A', '#C3CCE8', '#E6C7A8', '#CFE0B5', '#F2BBA8', '#D9A441', '#2F3E6B'];
  function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function wrap(t, n) {
    var w = t.split(' '), lines = [], cur = '';
    w.forEach(function (x) { if ((cur + ' ' + x).trim().length > n && cur) { lines.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); });
    if (cur) lines.push(cur); return lines.slice(0, 4);
  }
  function fallbackSrc(alt) {
    alt = alt || 'SrawungHub';
    var bg = PAL[hash(alt) % PAL.length], fg = bg === '#2F3E6B' ? '#F2EBDD' : '#1A1714', svg;
    if (/^Ilustrasi/.test(alt)) {
      svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#FAF6EE"/><path d="M60 210c-10-80 60-150 140-150s150 50 140 140-70 140-150 140S70 290 60 210z" fill="' + bg + '"/>' +
        '<g fill="none" stroke="#1A1714" stroke-opacity=".5" stroke-width="3"><circle cx="200" cy="150" r="46"/><circle cx="154" cy="196" r="46"/><circle cx="246" cy="196" r="46"/><circle cx="200" cy="242" r="46"/></g>' +
        '<rect x="90" y="330" width="220" height="6" rx="3" fill="#2F3E6B"/><rect x="130" y="344" width="140" height="6" rx="3" fill="#7A4A2B"/></svg>';
    } else if (/^Foto /.test(alt)) {
      var nm = alt.replace(/^Foto /, '').split(' '), ini = (nm[0][0] + (nm[1] ? nm[1][0] : '')).toUpperCase();
      svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="' + bg + '"/><text x="100" y="124" font-family="Arial,sans-serif" font-weight="700" font-size="76" text-anchor="middle" fill="' + fg + '">' + ini + '</text></svg>';
    } else {
      var lines = wrap(alt.replace(/^(Poster|Cover|Sampul|Karya)\s+/i, ''), 15), t = '';
      lines.forEach(function (l, i) { t += '<text x="24" y="' + (284 + i * 34) + '" font-family="Arial,sans-serif" font-weight="700" font-size="27" fill="' + fg + '">' + esc(l) + '</text>'; });
      svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 400"><rect width="320" height="400" fill="' + bg + '"/>' +
        '<g fill="none" stroke="' + fg + '" stroke-opacity=".55" stroke-width="3"><circle cx="240" cy="80" r="44"/><circle cx="196" cy="124" r="44"/><circle cx="284" cy="124" r="44"/><circle cx="240" cy="168" r="44"/></g>' +
        '<rect x="0" y="236" width="320" height="6" fill="' + fg + '" fill-opacity=".8"/><rect x="0" y="248" width="320" height="2" fill="' + fg + '" fill-opacity=".5"/>' + t + '</svg>';
    }
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function fixImages() {
    $$('img').forEach(function (img) {
      var orig = img.getAttribute('src') || '';
      if (/^https?:/.test(orig) && !img.complete) {
        /* tampilkan gambar cadangan seketika, tukar dengan aslinya begitu selesai dimuat */
        img.src = fallbackSrc(img.alt);
        var pre = new Image(); pre.referrerPolicy = 'no-referrer';
        pre.onload = function () { img.src = orig; };
        pre.src = orig;
        return;
      }
      function fb() { if (img.getAttribute('data-sr-fb')) return; img.setAttribute('data-sr-fb', '1'); img.src = fallbackSrc(img.alt); }
      img.addEventListener('error', fb);
      if (img.complete && img.naturalWidth === 0) fb();
    });
  }

  /* ---------- umum: tab bar, hash link, tombol kembali, animasi masuk ---------- */
  function common() {
    var dir = ss('dir'); ss('dir', null);
    var de = document.documentElement;
    if (dir === 'b') de.classList.add('sr-b'); else if (dir === 'f') de.classList.add('sr-f');
    if (dir === 'f') {
      var main = $('main');
      var kids = main ? Array.prototype.slice.call(main.children).slice(0, 10) : [];
      if (!reduced) kids.forEach(function (k, i) { k.classList.add('sr-st'); k.style.animationDelay = (30 + i * 35) + 'ms'; });
    }
    window.addEventListener('pageshow', function (e) {
      document.body.classList.remove('sr-leaving'); de.classList.remove('sr-b-out');
      if (e.persisted) { de.classList.remove('sr-f'); de.classList.add('sr-b'); }
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var h = a.getAttribute('href').slice(1);
      if (HASH[h]) { e.preventDefault(); if (HASH[h] === page) return; go(HASH[h], TABS[HASH[h]] && TABS[page] ? { tab: true } : {}); }
      else if (h === 'laporkan') { e.preventDefault(); report(); }
      else if (h === 'portofolio') { e.preventDefault(); toast('Portofolio pelamar dibuka di versi lengkap nanti'); }
      else if (h === 'notifikasi' || h === 'bantuan') { e.preventDefault(); toast('Halaman ' + (h === 'bantuan' ? 'bantuan' : 'notifikasi') + ' menyusul bersama backend'); }
    });
    $$('[aria-label="Kembali"]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); back(); }); });
    $$('button,a[href^="#"],[role="tab"]').forEach(function (b) { b.classList.add('sr-tap'); });
    $$('article').forEach(function (a) { if (a.hasAttribute('data-sr-nolink')) return; });
    fixImages();
    var t = ss('toast'); if (t) { ss('toast', null); setTimeout(function () { toast(t); }, 450); }
  }

  /* ---------- sheet laporan (detail career) ---------- */
  function report() {
    var n = mkNode('<div class="flex flex-col gap-3"><h2 class="font-headline text-headline-md text-on-surface">Laporkan peluang</h2>' +
      '<p class="font-body text-body-md text-on-surface-variant">Pilih alasan yang paling sesuai. Tim SrawungHub akan memeriksa laporanmu.</p>' +
      '<div id="rr" class="flex flex-col gap-2">' +
      ['Peluang terlihat mencurigakan', 'Diminta bayar di muka', 'Imbalan tidak sesuai', 'Konten tidak pantas'].map(function (r) {
        return '<button type="button" class="w-full text-left px-4 py-3 rounded-inner border-[1.5px] border-outline-subtle bg-surface font-body text-body-md">' + r + '</button>';
      }).join('') +
      '</div><button id="rs" type="button" class="w-full mt-1 inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg active:scale-[0.96] transition-transform"><span>Kirim laporan</span></button></div>');
    var sh = openSheet(n), rs = $$('#rr button', sh), pick = null;
    rs.forEach(function (b) { b.addEventListener('click', function () { pick = b; selRing(rs, b); }); });
    $('#rs', sh).addEventListener('click', function () {
      if (!pick) { bad($('#rr', sh), 'Pilih satu alasan dulu'); return; }
      closeSheet(); setTimeout(function () { toast('Laporan terkirim. Terima kasih sudah menjaga komunitas'); }, 300);
    });
  }

  function confirmSheet(title, text, yes, cb) {
    var n = mkNode('<div class="flex flex-col gap-3"><h2 class="font-headline text-headline-md text-on-surface">' + title + '</h2><p class="font-body text-body-md text-on-surface-variant">' + text + '</p>' +
      '<button id="cy" type="button" class="w-full inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg"><span>' + yes + '</span></button>' +
      '<button id="cn" type="button" class="w-full inline-flex items-center justify-center px-6 py-3.5 rounded-full border-[1.5px] border-outline text-on-background font-label text-label-lg"><span>Batal</span></button></div>');
    var sh = openSheet(n);
    $('#cn', sh).addEventListener('click', closeSheet);
    $('#cy', sh).addEventListener('click', function () { closeSheet(); cb(); });
  }

  function toggleSave(btn, on, off) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', v ? 'true' : 'false'); btn.classList.toggle('sr-on', v);
      var sv = $('svg', btn); if (sv) sv.style.fill = v ? 'currentColor' : 'none';
      toast(v ? on : off);
    });
  }

  /* ---------- data cari ---------- */
  var DATA = [
    { m: 'Career', t: 'Desain poster UMKM kopi', o: 'Kopi Sudut', c: 'Freelance', d: 'Rp300.000', s: ['Figma', 'Canva'], to: 'detail-career' },
    { m: 'Career', t: 'Asisten UI/UX', o: 'Studio Kaliurang', c: 'Part time', d: 'Rp650.000', s: ['Figma'], to: 'detail-career' },
    { m: 'Career', t: 'Asisten Desain Produk', o: 'Rizky Aditya', c: 'Part time', d: 'Rp800.000', s: ['Figma'], to: 'detail-career' },
    { m: 'Career', t: 'Magang UI Designer', o: 'Studio Kaliurang', c: 'Magang', d: 'Uang saku', s: ['Figma', 'Canva'], to: 'detail-career' },
    { m: 'Career', t: 'Relawan Dokumentasi Milad', o: 'BEM FTI UII', c: 'Volunteer', d: 'Sertifikat', s: ['Video editing'], to: 'detail-career' },
    { m: 'Career', t: 'Tim lomba Gemastik', o: 'Himpunan Informatika', c: 'Project Collab', d: 'Kolaborasi', s: ['React', 'Figma'], to: 'detail-career' },
    { m: 'Career', t: 'Landing page UMKM batik', o: 'Batik Kotagede', c: 'Freelance', d: 'Rp1.200.000', s: ['React'], to: 'detail-career' },
    { m: 'Info', t: 'Workshop UI/UX untuk Pemula', o: 'Sen, 15 Des', c: 'Seminar dan Workshop', d: 'Gratis', s: ['Figma'], to: 'detail-info' },
    { m: 'Info', t: 'Seminar Nasional Karier Digital', o: 'Sab, 20 Des', c: 'Seminar dan Workshop', d: 'Gratis', s: [], to: 'detail-info' },
    { m: 'Info', t: 'Lomba Inovasi Bisnis UII', o: 'Rab, 17 Des', c: 'Kompetisi', d: 'Gedung FBE', s: [], to: 'detail-info' },
    { m: 'Info', t: 'Perpanjangan jadwal registrasi semester genap', o: 'Akademik', c: 'Pengumuman', d: '', s: [], to: 'detail-info' }
  ];
  var CATCOL = { 'Freelance': 'bg-freelance', 'Part time': 'bg-part-time', 'Magang': 'bg-magang', 'Volunteer': 'bg-volunteer', 'Project Collab': 'bg-project-collab' };

  /* ---------- per halaman ---------- */
  var init = {};

  init.onboarding = function () {
    var next = $('#btn-next-slide'), n = $$('[data-slide]').length;
    function cur() { return $$('[data-slide]').findIndex(function (s) { return !s.classList.contains('hidden'); }); }
    function label() { setText(next, cur() === n - 1 ? 'Mulai' : 'Lanjut'); }
    next.addEventListener('click', function (e) {
      if (cur() === n - 1) { e.stopImmediatePropagation(); go('daftar'); } else setTimeout(label, 0);
    }, true);
    $$('[data-dot]').forEach(function (d) { d.addEventListener('click', function () { setTimeout(label, 0); }); });
    var x0 = null, m = $('main') || document.body;
    m.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    m.addEventListener('touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      var i = cur(), dots = $$('[data-dot]');
      if (dx < -50 && i < n - 1) dots[i + 1].click(); else if (dx > 50 && i > 0) dots[i - 1].click();
    }, { passive: true });
  };

  function segToggle(otherKey) {
    var tabs = $$('[role="tab"]');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var isAl = norm(t.textContent) === 'Alumni';
        if ((isAl && page === 'alumni') || (!isAl && page === 'daftar')) return;
        go(isAl ? 'alumni' : 'daftar', { replace: true });
      });
    });
  }
  init.daftar = function () {
    segToggle();
    var form = $('form'), btn = $('[data-component-id="button-primary"],[type="submit"]'), alt = $('[data-component-id="button-secondary"]'), login = false;
    var em = $('input[type="email"]'), pw = $('input[type="password"]'), h1 = $('h1'), sub = h1 && h1.nextElementSibling;
    if (alt) alt.addEventListener('click', function () {
      login = !login;
      setText(btn, login ? 'Masuk' : 'Daftar');
      setText(alt, login ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk');
      if (h1) h1.textContent = login ? 'Selamat datang kembali' : 'Masuk ke ruang civitas UII';
      if (pw) pw.setAttribute('autocomplete', login ? 'current-password' : 'new-password');
      var note = $('#email-kampus-note'); if (note) note.hidden = login;
      if (sub) sub.textContent = login ? 'Masuk dengan email dan kata sandi akunmu.' : 'Verifikasi cepat pakai email mahasiswa aktif.';
    });
    function submit(e) {
      if (e) e.preventDefault();
      if (!em.value.trim() || !/^[^@\s]+@students\.uii\.ac\.id$/i.test(em.value.trim())) { bad(em, 'Pakai email kampus yang berakhiran @students.uii.ac.id'); return; }
      if (pw.value.length < 8) { bad(pw, 'Kata sandi minimal 8 karakter'); return; }
      ss('role', 'mahasiswa');
      busy(btn, 550, function () { if (login) { ss('toast', 'Sugeng rawuh kembali'); go('beranda', { replace: true }); } else go('buat'); });
    }
    if (form) form.addEventListener('submit', submit); else btn.addEventListener('click', submit);
  };
  init.alumni = function () {
    segToggle();
    var form = $('form'), btn = $('[data-component-id="button-primary"],[type="submit"]');
    var ins = $$('input'), em = ins[0], nim = ins[1], thn = ins[2], pw = ins[3];
    function submit(e) {
      if (e) e.preventDefault();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value.trim())) { bad(em, 'Isi alamat email yang bisa kami hubungi'); return; }
      if (!/^\d{6,}$/.test(nim.value.trim())) { bad(nim, 'NIM diisi angka, minimal 6 digit'); return; }
      if (!/^(19|20)\d{2}$/.test(thn.value.trim())) { bad(thn, 'Isi tahun lulus, contoh 2022'); return; }
      if (pw.value.length < 8) { bad(pw, 'Kata sandi minimal 8 karakter'); return; }
      ss('role', 'alumni');
      busy(btn, 650, function () { toast('Pengajuan terkirim. Verifikasi diproses 1 sampai 2 hari kerja'); setTimeout(function () { go('buat'); }, 1500); });
    }
    if (form) form.addEventListener('submit', submit); else btn.addEventListener('click', submit);
  };

  init.buat = function () {
    var ph = byLabel('Tambah foto');
    if (ph) ph.addEventListener('click', function () {
      pickImage(function (url) {
        ph.classList.add('overflow-hidden', 'p-0'); ph.style.borderStyle = 'solid';
        ph.innerHTML = '<img alt="Foto profilmu" class="w-full h-full object-cover" src="' + url + '">';
        toast('Foto terpasang');
      });
    });
    var sel = $$('select'), fak = sel[0], prodi = sel[1];
    var PR = { 'Fakultas Teknologi Industri': ['Informatika', 'Teknik Industri', 'Teknik Kimia', 'Teknik Elektro'], 'Fakultas Bisnis dan Ekonomika': ['Manajemen', 'Akuntansi', 'Ilmu Ekonomi'], 'Fakultas Teknik Sipil dan Perencanaan': ['Arsitektur', 'Teknik Sipil'] };
    if (fak && prodi) fak.addEventListener('change', function () {
      var list = PR[fak.value]; if (!list) return;
      prodi.innerHTML = list.map(function (p) { return '<option>' + p + '</option>'; }).join('');
    });
    $$('[data-skill]').forEach(function (c) { c.addEventListener('click', function () { if ($$('[data-skill][aria-pressed="true"]').length === 0) toast('Pilih minimal satu keahlian'); }); });
    var done = btnText('Selesai')[0], nm = $('input[type="text"]');
    done.addEventListener('click', function () {
      if (!nm.value.trim()) { bad(nm, 'Isi nama lengkapmu dulu'); return; }
      busy(done, 550, function () { ss('toast', 'Profil tersimpan. Sugeng rawuh, ' + nm.value.trim().split(' ')[0]); go('beranda', { replace: true }); });
    });
    if (ss('depth') === '0' || document.referrer.indexOf('12-profil') > -1) {
      var h = $('h1'); if (document.referrer.indexOf('12-profil') > -1 && h) h.textContent = 'Ubah profilmu';
    }
  };

  function searchTap() {
    $$('input[type="search"]').forEach(function (i) {
      i.readOnly = true; i.style.cursor = 'pointer';
      i.addEventListener('click', function () { go('cari', { q: '' }); });
    });
  }
  function tabbarLinks() {
    $$('nav a[href^="#"]').forEach(function (a) { /* ditangani di handler hash */ });
  }
  function makeCardsLink(map) {
    map.forEach(function (m) { arts(m[0]).forEach(function (a) { if (a.hasAttribute('data-sr-done')) return; a.setAttribute('data-sr-done', '1'); link(a, m[1]); }); });
  }

  init.beranda = function () {
    searchTap();
    $$('h1,h2,p,span').forEach(function (e) {
      if (e.children.length === 0 && /^Sugeng enjang/.test(norm(e.textContent))) {
        var hr = new Date().getHours(), s = hr < 11 ? 'enjang' : hr < 15 ? 'siang' : hr < 18 ? 'sonten' : 'dalu';
        e.textContent = norm(e.textContent).replace('Sugeng enjang', 'Sugeng ' + s);
      }
    });
    makeCardsLink([['Seminar Nasional', 'detail-info'], ['peluang baru', 'career'], ['Profilmu', 'profil'], ['Desain poster UMKM', 'detail-career'], ['Asisten UI/UX', 'detail-career'], ['Workshop UI/UX', 'detail-info'], ['Lomba Inovasi', 'detail-info']]);
    var av = $('a[aria-label^="Profil"]'); if (av) av.setAttribute('data-sr-stop', '1');
  };

  function chipFilter(btns, host, empty) {
    var group = btns;
    radioChips(group, function (b, label) { apply(label); });
    function typeOf(a) { return a.getAttribute('data-sr-t') || ''; }
    function apply(label) {
      var shown = 0, items = $$('article', host);
      items.forEach(function (a) {
        var txt = norm(a.textContent), ok = label === 'Semua';
        if (!ok) {
          if (label === 'Seminar dan Workshop') ok = /Seminar|Workshop/.test(txt);
          else if (label === 'Event') ok = /Event|Seminar|Workshop|Lomba|Kompetisi/.test(txt);
          else ok = txt.indexOf(label) > -1;
        }
        if (ok) { a.hidden = false; shown++; if (!reduced) { a.style.animation = 'none'; void a.offsetWidth; a.style.animation = 'sr-up .4s var(--sr-ease) backwards'; } } else a.hidden = true;
      });
      empty.hidden = shown > 0;
    }
    return apply;
  }
  function emptyNote(host, txt) {
    var p = document.createElement('p'); p.hidden = true;
    p.className = 'font-body text-body-md text-on-surface-variant text-center py-8'; p.textContent = txt;
    host.appendChild(p); return p;
  }

  init.career = function () {
    searchTap();
    var plus = byLabel('Pasang peluang'); if (plus) plus.addEventListener('click', function () { go('posting'); });
    var main = $('main'), chips = $$('button', $('header') || document).filter(function (b) { return /^(Semua|Freelance|Part time|Magang|Volunteer|Project Collab)$/.test(norm(b.textContent)); });
    var empty = emptyNote(main, 'Belum ada peluang di kategori ini. Coba kategori lain atau pasang peluangmu sendiri.');
    chipFilter(chips, main, empty);
    arts('Lihat').concat(arts('Desain poster UMKM kopi')).forEach(function (a) { if (!a.hasAttribute('data-sr-done')) { a.setAttribute('data-sr-done', '1'); link(a, 'detail-career'); } });
    arts('posisi buka').concat(arts('Tim lomba')).forEach(function (a) {
      a.setAttribute('data-sr-done', '1'); a.classList.add('sr-tap'); a.style.cursor = 'pointer';
      a.addEventListener('click', function () { var t = a.textContent.indexOf('Gemastik') > -1 ? 'Project Collab' : 'Magang'; var c = chips.filter(function (b) { return norm(b.textContent) === t; })[0]; if (c) c.click(); });
    });
    $$('article *').forEach(function (e) {
      if (e.children.length === 0 && norm(e.textContent) === 'Rizky Aditya') { e.setAttribute('data-sr-stop', '1'); e.style.textDecoration = 'underline'; e.style.textUnderlineOffset = '3px'; e.addEventListener('click', function (ev) { ev.stopPropagation(); go('publik'); }); e.classList.add('sr-tap'); }
    });
  };

  init['detail-career'] = function () {
    var lam = $('[data-component-id="button-primary"]'); if (lam) lam.addEventListener('click', function () { go('lamar'); });
    var sv = byLabel('Simpan peluang'); if (sv) toggleSave(sv, 'Peluang disimpan', 'Dihapus dari simpanan');
  };

  init.lamar = function () {
    var ports = $$('[data-port]');
    ports.forEach(function (b) { b.addEventListener('click', function () { var v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v ? 'true' : 'false'); b.classList.toggle('sr-sel', v); }); });
    var ta = $('#motivasi-input'), send = $('[data-component-id="button-primary"]');
    send.addEventListener('click', function () {
      if (ta.value.trim().length < 20) { bad(ta, 'Ceritakan motivasimu dulu, minimal 20 karakter'); return; }
      busy(send, 650, function () { ss('applied', '1'); go('sukses', { replace: true }); });
    });
  };

  init.sukses = function () {
    setTimeout(confetti, 350);
    var a = $('[data-component-id="button-primary"]'), b = $('[data-component-id="button-secondary"]');
    if (a) a.addEventListener('click', function () { go('lamaranku', { replace: true }); });
    if (b) b.addEventListener('click', function () { go('career', { tab: true }); });
  };

  init.info = function () {
    searchTap();
    var main = $('main'), chips = $$('button', $('header') || document).filter(function (b) { return /^(Semua|Event|Seminar dan Workshop|Organisasi|Pengumuman|Kompetisi|Akademik)$/.test(norm(b.textContent)); });
    var empty = emptyNote(main, 'Belum ada informasi di kategori ini.');
    chipFilter(chips, main, empty);
    $$('article', main).forEach(function (a) { a.setAttribute('data-sr-done', '1'); link(a, 'detail-info'); });
  };

  init['detail-info'] = function () {
    var rem = $('[data-component-id="button-primary"]'), on = false;
    rem.addEventListener('click', function () {
      on = !on; setText(rem, on ? 'Pengingat aktif' : 'Ingatkan saya'); rem.classList.toggle('sr-on', on);
      toast(on ? 'Kamu akan diingatkan sehari sebelum acara' : 'Pengingat dimatikan');
    });
    var sv = byLabel('Simpan'); if (sv) toggleSave(sv, 'Acara disimpan', 'Dihapus dari simpanan');
    var sh = byLabel('Bagikan');
    if (sh) sh.addEventListener('click', function () {
      var u = location.href;
      if (navigator.share) { navigator.share({ title: document.title, url: u }).catch(function () {}); return; }
      try { navigator.clipboard.writeText(u).then(function () { toast('Tautan acara disalin'); }, function () { toast('Salin tautan dari bilah alamat'); }); } catch (e) { toast('Salin tautan dari bilah alamat'); }
    });
  };

  init.talk = function () {
    var b = $('[data-component-id="button-primary"]'), on = false;
    b.addEventListener('click', function () {
      on = !on; setText(b, on ? 'Kamu akan dikabari' : 'Kabari saya saat dibuka'); b.classList.toggle('sr-on', on);
      toast(on ? 'Siap. Kami kabari begitu Srawung Talk dibuka' : 'Pengingat dibatalkan');
    });
  };

  init.profil = function () {
    var ub = btnText('Ubah')[0]; if (ub) ub.addEventListener('click', function () { go('buat'); });
    var tb = btnText('Tambah')[0]; if (tb) tb.addEventListener('click', function () { pickImage(function (u, f) { toast('Berkas dipilih: ' + f.name + ' (tersimpan setelah backend ada)'); }); });
    var kl = btnText('Keluar')[0];
    if (kl) kl.addEventListener('click', function () { confirmSheet('Keluar dari SrawungHub?', 'Kamu bisa masuk lagi kapan saja dengan email kampusmu.', 'Keluar', function () { ss('depth', '0'); go('onboarding', { replace: true }); }); });
  };

  init.publik = function () {
    var w = btnText('Hubungi lewat WhatsApp')[0];
    if (w) w.addEventListener('click', function () { toast('Membuka WhatsApp Rizky (demo, belum tersambung)'); });
    $$('article').forEach(function (a) { link(a, 'detail-career'); });
  };

  init.lamaranku = function () {
    btnText('Hubungi via WhatsApp').forEach(function (w) { w.addEventListener('click', function () { toast('Membuka WhatsApp pemberi peluang (demo)'); }); });
    $$('[data-panel]:not(.hidden) article').forEach(function (a) { });
  };

  init.posting = function () {
    var cover = btnText('Tambah gambar sampul')[0];
    if (cover) cover.addEventListener('click', function () {
      pickImage(function (u) {
        cover.classList.add('overflow-hidden', 'p-0'); cover.style.borderStyle = 'solid';
        cover.innerHTML = '<img alt="Sampul peluang" class="w-full h-full object-cover" src="' + u + '">'; toast('Sampul terpasang');
      });
    });
    var types = $$('button').filter(function (b) { return /^(Freelance|Part time|Magang|Volunteer|Project Collab)$/.test(norm(b.textContent)); });
    types.forEach(function (b) { b.addEventListener('click', function () { selRing(types, b); }); });
    $$('button').filter(function (b) { return /^(Figma|Canva|React|Penulisan)$/.test(norm(b.textContent)); }).forEach(function (b) {
      b.addEventListener('click', function () { swapChip(b, !chipOn(b)); });
    });
    var pub = $('[data-component-id="button-primary"]'), ti = $('input[type="text"]');
    pub.addEventListener('click', function () {
      if (!types.some(function (b) { return b.classList.contains('sr-sel'); })) { bad(types[0].parentNode, 'Pilih jenis peluangnya dulu'); return; }
      if (!ti || !ti.value.trim()) { bad(ti, 'Beri judul peluangmu dulu'); return; }
      busy(pub, 650, function () { ss('toast', 'Peluang terbit. Pelamar sudah bisa melihatnya'); go('career', { replace: true }); });
    });
  };

  init.kelola = function () {
    $$('button[aria-label^="Chat WhatsApp"]').forEach(function (b) { b.addEventListener('click', function () { toast('Membuka ' + b.getAttribute('aria-label').replace('Chat ', '') + ' (demo)'); }); });
    function decide(btn, ok) {
      var nm = (norm(btn.closest('article').textContent).match(/(Putri Rahmawati|Bagas Pratama)/) || ['Pelamar'])[0].split(' ')[0];
      var row = btn.parentNode;
      var pill = document.createElement('span');
      pill.className = 'inline-flex items-center justify-center px-4 py-2 rounded-full border-[1.5px] border-outline font-label text-label-sm col-span-2 w-full ' + (ok ? 'bg-diterima text-on-diterima' : 'bg-ditolak text-on-ditolak');
      pill.textContent = ok ? 'Diterima' : 'Ditolak';
      Array.prototype.slice.call(row.children).forEach(function (c) { if (c.tagName === 'BUTTON' && /^(Terima|Tolak)$/.test(norm(c.textContent))) { if (c === btn) row.replaceChild(pill, c); else c.remove(); } });
      pill.style.animation = 'sr-up .35s var(--sr-ease) both';
      toast(ok ? nm + ' diterima. Hubungi lewat WhatsApp untuk lanjut' : nm + ' ditolak');
      if (ok) confetti();
    }
    btnText('Terima').forEach(function (b) { b.addEventListener('click', function () { decide(b, true); }); });
    btnText('Tolak').forEach(function (b) { b.addEventListener('click', function () { decide(b, false); }); });
  };

  init.cari = function () {
    var inp = $('input[type="search"]'), q0 = new URLSearchParams(location.search);
    if (q0.has('q')) inp.value = q0.get('q');
    var seg = $$('[role="tablist"] [role="tab"]'), main = $('main'), tpl = $('article', main);
    var recents = $$('section', main)[0];
    var filter = $('section[aria-label="Filter"]');
    var state = { mod: 'Semua', cat: null, skill: [] };
    var results = document.createElement('section'); results.className = 'flex flex-col gap-bento-gap';
    var count = document.createElement('span'); count.className = 'font-label text-label-sm text-on-surface-variant';
    var list = document.createElement('div'); list.className = 'flex flex-col gap-bento-gap';
    results.appendChild(count); results.appendChild(list);
    tpl.replaceWith(results);

    /* filter jadi bottom sheet */
    var fsec = filter; fsec.remove();
    fsec.classList.add('rounded-b-none', 'border-b-0');
    var fbtn = document.createElement('button'); fbtn.type = 'button'; fbtn.setAttribute('aria-label', 'Buka filter');
    fbtn.className = 'relative shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface border-[1.5px] border-outline-subtle text-on-surface sr-tap';
    fbtn.innerHTML = '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg><span id="fbadge" hidden class="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-indigo text-on-indigo font-label text-[11px] flex items-center justify-center"></span>';
    inp.closest('div').appendChild(fbtn);

    var fchips = $$('button', fsec);
    function fg(label, first) { return fchips.filter(function (b) { return norm(b.textContent) === label; }); }
    var modChips = ['Semua', 'Career', 'Info'].map(function (l) { return fchips.filter(function (b) { return norm(b.textContent) === l; })[0]; });
    var catChips = ['Freelance', 'Part time', 'Magang'].map(function (l) { return fchips.filter(function (b) { return norm(b.textContent) === l; })[0]; });
    var skChips = ['Figma', 'Canva', 'React'].map(function (l) { return fchips.filter(function (b) { return norm(b.textContent) === l; })[0]; });
    skChips.forEach(function (b) { swapChip(b, false); b.setAttribute('data-sr-sc', '1'); });
    modChips.forEach(function (b) { b.setAttribute('data-sr-sc', '1'); });
    function setMod(m) {
      state.mod = m;
      seg.forEach(function (t) { var on = norm(t.textContent) === m; t.setAttribute('aria-selected', on); t.className = on ? 'py-2 rounded-full bg-primary text-on-primary font-label text-label-sm sr-tap' : 'py-2 rounded-full text-on-surface-variant font-label text-label-sm sr-tap'; });
      modChips.forEach(function (b) { swapChip(b, norm(b.textContent) === m); });
      render();
    }
    seg.forEach(function (t) { t.addEventListener('click', function () { setMod(norm(t.textContent)); }); });
    modChips.forEach(function (b) { b.addEventListener('click', function () { setMod(norm(b.textContent)); }); });
    catChips.forEach(function (b) { b.addEventListener('click', function () { var l = norm(b.textContent); state.cat = state.cat === l ? null : l; catChips.forEach(function (o) { o.classList.toggle('sr-sel', norm(o.textContent) === state.cat); }); }); });
    skChips.forEach(function (b) { b.addEventListener('click', function () { swapChip(b, !chipOn(b)); var l = norm(b.textContent), i = state.skill.indexOf(l); if (i > -1) state.skill.splice(i, 1); else state.skill.push(l); }); });
    var reset = btnText('Atur ulang', fsec)[0], apply = $('[data-component-id="button-primary"]', fsec);
    function resetAll() { state.cat = null; state.skill = []; catChips.forEach(function (o) { o.classList.remove('sr-sel'); }); skChips.forEach(function (b) { swapChip(b, false); }); setMod('Semua'); }
    reset.addEventListener('click', resetAll);
    apply.addEventListener('click', function () { closeSheet(); render(); });
    fbtn.addEventListener('click', function () { openSheet(fsec, true); });

    function rowHtml(r) {
      var col = r.m === 'Info' ? 'bg-ochre' : (CATCOL[r.c] || 'bg-surface-container');
      var ini = r.m === 'Info' ? r.t.split(' ').slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() : r.o.split(' ').slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
      return '<div class="flex items-center gap-gutter-md min-w-0"><div class="w-12 h-12 rounded-inner ' + col + ' border-[1.5px] border-outline flex items-center justify-center shrink-0 font-headline text-title-md">' + esc(ini) + '</div>' +
        '<div class="min-w-0"><h2 class="font-title text-title-md text-on-surface">' + esc(r.t) + '</h2><span class="font-body text-body-md text-on-surface-variant tabular-nums">' + esc(r.m + ' · ' + r.c + (r.d ? ' · ' + r.d : '')) + '</span></div></div>' +
        '<svg class="w-5 h-5 shrink-0 text-on-surface-variant" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>';
    }
    function render() {
      var q = norm(inp.value).toLowerCase().split(' ').filter(Boolean);
      var nfil = (state.cat ? 1 : 0) + state.skill.length + (state.mod !== 'Semua' ? 1 : 0);
      var fb = $('#fbadge'); fb.hidden = nfil === 0; fb.textContent = nfil;
      var active = q.length > 0 || nfil > 0;
      recents.hidden = active;
      results.hidden = false;
      var res = DATA.filter(function (r) {
        if (state.mod !== 'Semua' && r.m !== state.mod) return false;
        if (state.cat && r.c !== state.cat) return false;
        if (state.skill.length && !state.skill.some(function (s) { return r.s.indexOf(s) > -1; })) return false;
        var hay = (r.t + ' ' + r.o + ' ' + r.c + ' ' + r.s.join(' ')).toLowerCase();
        return q.every(function (w) { return hay.indexOf(w) > -1; });
      });
      count.textContent = active ? (res.length ? res.length + ' hasil' : '') : 'Terbaru untukmu';
      list.innerHTML = '';
      if (!res.length) { list.innerHTML = '<p class="font-body text-body-md text-on-surface-variant text-center py-8">Belum ada yang cocok. Coba kata lain atau atur ulang filter.</p>'; return; }
      res.forEach(function (r, i) {
        var a = document.createElement('article');
        a.className = 'bg-surface rounded-card border-[1.5px] border-outline-subtle p-gutter-md flex items-center justify-between gap-gutter-md sr-tap';
        a.innerHTML = rowHtml(r); a.setAttribute('role', 'link'); a.tabIndex = 0;
        if (!reduced) { a.style.animation = 'sr-up .4s var(--sr-ease) backwards'; a.style.animationDelay = Math.min(i, 8) * 40 + 'ms'; }
        a.addEventListener('click', function () { go(r.to); });
        a.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(r.to); });
        list.appendChild(a);
      });
    }
    inp.addEventListener('input', render);
    $$('span', recents).filter(function (s) { return s.classList.contains('rounded-full'); }).forEach(function (s) {
      s.classList.add('sr-tap'); s.style.cursor = 'pointer'; s.setAttribute('role', 'button'); s.tabIndex = 0;
      s.addEventListener('click', function () { inp.value = norm(s.textContent); render(); });
    });
    render();
    if (!q0.has('q') || !q0.get('q')) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 400);
  };


  /* ---------- animasi tab bar ---------- */
  function tabbarFx() {
    var nav = $('nav'); if (!nav) return;
    var links = $$('a[href^="#"]', nav); if (!links.length) return;
    var keys = links.map(function (a) { return a.getAttribute('href').slice(1); });
    var ci = keys.indexOf(page); if (ci < 0) return;
    var ind = document.createElement('span'); ind.className = 'sr-ind'; ind.setAttribute('aria-hidden', 'true');
    nav.appendChild(ind);
    function pos(i) { var r = links[i].getBoundingClientRect(), n = nav.getBoundingClientRect(); return (r.left - n.left + r.width / 2 - 14); }
    var pv = parseInt(ss('tabprev'), 10); if (isNaN(pv) || pv === ci) pv = ci;
    ind.style.transition = 'none'; ind.style.transform = 'translateX(' + pos(pv) + 'px)';
    void ind.offsetWidth;
    ind.style.transition = '';
    requestAnimationFrame(function () { ind.style.transform = 'translateX(' + pos(ci) + 'px)'; });
    ss('tabprev', String(ci));
    var ic = $('svg', links[ci]); if (ic && !reduced) ic.classList.add('sr-pop');
    links.forEach(function (a, i) { a.addEventListener('pointerdown', function () { ss('tabprev', String(ci)); }); });
    window.addEventListener('resize', function () { ind.style.transition = 'none'; ind.style.transform = 'translateX(' + pos(ci) + 'px)'; });
  }

  /* ---------- mulai ---------- */
  function start() {
    common();
    tabbarFx();
    if (init[page]) init[page]();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.__srawung = { go: go, back: back, toast: toast };
})();
