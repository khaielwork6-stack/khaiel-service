/* khaieldev.com v2. Reads assets/js/config.js (SITE_CONFIG) and assets/data/roblox.js (ROBLOX_DATA).
   Every looping illustration only runs while it's on screen; "reduce motion" gets the finished state. */
(() => {
  const CFG = window.SITE_CONFIG || {};
  const DATA = window.ROBLOX_DATA || { games: [] };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasIO = "IntersectionObserver" in window;
  const track = (name) => { try { if (window.va) window.va("event", { name }); } catch (e) {} };

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const pic = (src, lazy) => {
    const i = document.createElement("img");
    i.alt = ""; i.decoding = "async";
    if (lazy) i.loading = "lazy";
    if (src) i.src = src;
    return i;
  };
  // If Roblox's image server refuses (some browsers do when the page is opened as a file),
  // try the same picture through a public image proxy, then hide it cleanly.
  const viaProxy = (u) => "https://wsrv.nl/?url=" + encodeURIComponent(u.replace(/^https?:\/\//, ""));
  document.addEventListener("error", (e) => {
    const t = e.target;
    if (!t || t.tagName !== "IMG") return;
    const src = t.getAttribute("src") || "";
    if (/rbxcdn\.com/.test(src) && !t.dataset.proxied) { t.dataset.proxied = "1"; t.src = viaProxy(src); }
    else t.classList.add("is-broken");
  }, true);
  const outLink = (href, cls) => {
    const a = el("a", cls);
    a.href = href || "#"; a.target = "_blank"; a.rel = "noopener";
    return a;
  };

  // "[🦃]+1 Loot To Forge" -> "+1 Loot To Forge"
  const clean = (s) => String(s || "")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, "")
    .replace(/\s+/g, " ").trim();
  const compact = (n) => {
    n = Math.max(0, n || 0);
    const f = (v, s) => (v >= 10 && s !== "K" ? Math.round(v) : v >= 100 ? Math.round(v) : +v.toFixed(1)) + s;
    if (n >= 1e9) return f(n / 1e9, "B");
    if (n >= 1e6) return f(n / 1e6, "M");
    if (n >= 1e3) return f(n / 1e3, "K");
    return String(Math.round(n));
  };
  const whole = (n) => Math.round(n || 0).toLocaleString("en-US");
  const ago = (iso) => {
    const t = Date.parse(iso); if (!t) return "";
    const m = Math.max(1, Math.round((Date.now() - t) / 60000));
    if (m < 60) return m + " min ago";
    const h = Math.round(m / 60); if (h < 48) return h + "h ago";
    return Math.round(h / 24) + " days ago";
  };

  // run a pointer handler at most once per frame
  const perFrame = (fn) => {
    let ev = null, queued = false;
    return (e) => { ev = e; if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; fn(ev); }); };
  };
  const countUp = (node, to, fmt, ms = 1900) => {
    if (!node) return;
    if (reduce) { node.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      node.textContent = fmt(to * (1 - Math.pow(1 - t, 4)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const onView = (node, fn, margin = "0px 0px -12% 0px") => {
    if (!node) return;
    if (!hasIO) return fn();
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
    }, { rootMargin: margin });
    io.observe(node);
  };
  // adds .on while the element is on screen, so its loop only runs when someone can see it
  const whileVisible = (node, cb) => {
    if (!node) return;
    if (!hasIO) { node.classList.toggle("on", !reduce); if (cb) cb(true); return; }
    const io = new IntersectionObserver((es) => {
      const v = es[es.length - 1].isIntersecting;
      node.classList.toggle("on", v && !reduce);
      if (cb) cb(v);
    }, { rootMargin: "40px 0px" });
    io.observe(node);
  };

  /* ---------- games ---------- */
  const games = (DATA.games || []).filter((g) => g && g.name).map((g) => Object.assign({}, g, {
    title: clean(g.name) || g.name,
    by: g.creator ? "by " + g.creator : ""
  }));
  const byVisits = games.slice().sort((a, b) => (b.visits || 0) - (a.visits || 0));
  const byPlaying = games.filter((g) => g.thumb).sort((a, b) => (b.playing || 0) - (a.playing || 0));
  const sum = (k) => games.reduce((s, g) => s + (g[k] || 0), 0);
  const worked = +CFG.gamesWorkedOn || games.length;

  /* ---------- config ---------- */
  const user = String(CFG.discordUsername || "").replace(/^@/, "");
  if (CFG.discordUrl) $$("[data-discord]").forEach((a) => { a.href = CFG.discordUrl; });
  if (CFG.tiktokUrl) $$("[data-tiktok]").forEach((a) => { a.href = CFG.tiktokUrl; });
  if (user) $$("[data-discord-user]").forEach((n) => { n.textContent = "@" + user; });
  $$("[data-year]").forEach((n) => { n.textContent = new Date().getFullYear(); });
  $$("[data-worked]").forEach((n) => { n.textContent = worked + "+"; });
  const handle = "@" + (user || "khaieldev");
  $$("[data-copy-label]").forEach((n) => { n.textContent = "Copy " + handle; });
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const label = $("[data-copy-label]", b);
    const done = (t) => {
      b.classList.add("ok");
      if (label) label.textContent = t;
      setTimeout(() => { b.classList.remove("ok"); if (label) label.textContent = "Copy " + handle; }, 2200);
    };
    track("Copy Discord");
    if (navigator.clipboard) navigator.clipboard.writeText(handle.slice(1)).then(() => done("Copied " + handle), () => done(handle));
    else done(handle);
  }));
  $$("[data-discord]").forEach((a) => a.addEventListener("click", () => track("Discord click")));

  /* ---------- header, progress, current section ---------- */
  const topBar = $("[data-top]"), progBar = $(".progress i");
  const scrollJobs = [];
  let ticking = false, docH = 0;
  const measure = () => { docH = document.documentElement.scrollHeight - innerHeight; };
  measure();
  addEventListener("resize", measure);
  addEventListener("load", measure);
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = window.scrollY;
      if (topBar) topBar.classList.toggle("is-scrolled", y > 8);
      if (progBar) progBar.style.transform = "scaleX(" + (docH > 0 ? Math.min(1, y / docH).toFixed(4) : 0) + ")";
      scrollJobs.forEach((f) => f(y));
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (hasIO) {
    const links = $$(".nav a"), map = {};
    links.forEach((a) => { map[a.hash.slice(1)] = a; });
    const nio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("is-cur", a === map[e.target.id]));
    }), { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach((id) => { const s = document.getElementById(id); if (s) nio.observe(s); });
  }

  /* ---------- sections off screen pause their animations ---------- */
  if (hasIO) {
    const pio = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("inview", e.isIntersecting)), { rootMargin: "80px 0px" });
    $$(".pz").forEach((n) => pio.observe(n));
  } else $$(".pz").forEach((n) => n.classList.add("inview"));

  /* ---------- reveals + scrambled labels ---------- */
  if (hasIO) {
    const rio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); }
    }), { rootMargin: "0px 0px -10% 0px" });
    $$("[data-rv]").forEach((n) => rio.observe(n));
  } else $$("[data-rv]").forEach((n) => n.classList.add("in"));

  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=/<>";
  const scramble = (node) => {
    const final = node.textContent;
    if (reduce) return;
    let f = 0; const total = 20;
    const id = setInterval(() => {
      f++;
      node.textContent = final.split("").map((ch, i) => ch === " " || i < (f / total) * final.length
        ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join("");
      if (f >= total) { clearInterval(id); node.textContent = final; }
    }, 38);
  };
  $$("[data-scramble]").forEach((n) => onView(n, () => scramble(n)));

  /* ---------- hero background: real game art, crossfading ---------- */
  const bg = $("[data-hero-bg]");
  const tall = matchMedia("(max-width: 760px), (max-aspect-ratio: 4/5)").matches;
  if (bg && games.length && tall) {
    // phones: wide game art at its real shape, in a slow tilted wall
    const urls = [];
    byVisits.forEach((g) => (g.thumbs && g.thumbs.length ? g.thumbs : [g.thumb]).forEach((u) => { if (u && urls.indexOf(u) < 0) urls.push(u); }));
    const wallBox = el("div", "hero__wall");
    for (let c = 0; c < 3; c++) {
      const col = el("div", "col"), mine = [];
      for (let i = 0; i < 4; i++) mine.push(urls[(c + i * 3) % urls.length]);
      mine.concat(mine).forEach((u) => col.appendChild(pic(u)));
      wallBox.appendChild(col);
    }
    bg.appendChild(wallBox);
    $("#top").classList.add("is-wall");
  } else if (bg && games.length) {
    const urls = [];
    byVisits.forEach((g) => (g.thumbs && g.thumbs.length ? g.thumbs.slice(0, 2) : [g.thumb]).forEach((u) => { if (u && urls.indexOf(u) < 0) urls.push(u); }));
    const slides = urls.slice(0, 10).map((u, i) => {
      const s = el("div", "s"), im = pic(i < 2 ? u : null);
      if (i >= 2) im.dataset.src = u;
      s.appendChild(im); bg.appendChild(s);
      return s;
    });
    const load = (s) => { const im = s && s.firstChild; if (im && !im.getAttribute("src") && im.dataset.src) im.src = im.dataset.src; };
    let cur = 0;
    const show = (k) => {
      const s = slides[k];
      load(s); load(slides[(k + 1) % slides.length]);
      slides.forEach((x) => { if (x !== s) x.classList.remove("on"); });
      s.classList.remove("kb"); void s.offsetWidth; s.classList.add("kb", "on");
      const old = slides[(k - 2 + slides.length) % slides.length];
      if (old && old !== s && slides.length > 2) setTimeout(() => old.classList.remove("kb"), 2000);
    };
    if (slides.length) {
      show(0);
      if (!reduce && slides.length > 1) setInterval(() => {
        if (document.hidden || window.scrollY > innerHeight) return;
        cur = (cur + 1) % slides.length; show(cur);
      }, 5600);
    }
  }

  /* ---------- hero card deck ---------- */
  const deck = $("[data-deck]"), deckIn = $("[data-deck-in]");
  if (deck && deckIn) {
    const list = byPlaying.slice(0, 5);
    if (!list.length) deck.hidden = true;
    const cards = list.map((g, i) => {
      const a = outLink(g.url, "card");
      const top = el("div", "card__img");
      top.appendChild(pic(g.thumb));
      const lv = el("span", "card__live"); lv.append(el("i", "dot"), whole(g.playing) + " playing");
      top.appendChild(lv);
      if (g.likeRatio != null) top.appendChild(el("span", "card__like", Math.round(g.likeRatio) + "% liked"));
      const b = el("div", "card__b");
      b.appendChild(pic(g.icon));
      const t = el("div", "card__t"); t.append(el("b", null, g.title), el("span", null, g.by));
      const v = el("div", "card__v", compact(g.visits)); v.appendChild(el("small", null, "visits"));
      b.append(t, v);
      a.append(top, b, el("i", "card__dim"));
      deckIn.appendChild(a);
      return a;
    });
    let order = cards.slice(), idx = 0, timer = 0, hover = false, visible = true;
    const T = 4200;
    const nEl = $("[data-deck-n]"), barI = $("[data-deck-bar]");
    const setPos = () => order.forEach((c, i) => { c.dataset.pos = Math.min(i, 3); });
    const label = () => {
      if (nEl) nEl.textContent = (idx % list.length) + 1 + " / " + list.length;
      if (barI && !reduce) { barI.classList.remove("go"); void barI.offsetWidth; barI.style.setProperty("--t", T + "ms"); barI.classList.add("go"); }
    };
    const next = () => {
      const c = order[0]; c.classList.add("is-out");
      setTimeout(() => { c.classList.remove("is-out"); order.push(order.shift()); setPos(); idx++; label(); }, 650);
    };
    const run = () => {
      clearInterval(timer); timer = 0;
      if (!reduce && visible && !hover && list.length > 1) timer = setInterval(next, T);
    };
    setPos(); label(); run();
    deck.addEventListener("pointerenter", () => { hover = true; deck.classList.add("is-paused"); run(); });
    deck.addEventListener("pointerleave", () => {
      hover = false; deck.classList.remove("is-paused"); label(); run();
      deckIn.style.setProperty("--rx", "0deg"); deckIn.style.setProperty("--ry", "0deg");
    });
    if (hasIO) new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (visible) label(); run(); }).observe(deck);
    if (finePointer && !reduce) deck.addEventListener("pointermove", perFrame((e) => {
      const r = deck.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      deckIn.style.setProperty("--ry", (x * 16).toFixed(2) + "deg");
      deckIn.style.setProperty("--rx", (-y * 12).toFixed(2) + "deg");
      order[0].style.setProperty("--gx", ((x + 0.5) * 100).toFixed(1) + "%");
      order[0].style.setProperty("--gy", ((y + 0.5) * 100).toFixed(1) + "%");
    }));
  }

  /* ---------- stats ---------- */
  onView($("[data-stats]"), () => setTimeout(() => {
    countUp($('[data-stat="visits"]'), sum("visits"), compact);
    countUp($('[data-stat="favs"]'), sum("favorites"), compact);
    countUp($('[data-stat="live"]'), sum("playing"), whole);
    countUp($('[data-stat="count"]'), worked, (n) => Math.round(n) + "+");
  }, 500), "0px");

  /* ---------- icon belts ---------- */
  $$("[data-belt]").forEach((belt, r) => {
    if (!games.length) return;
    const base = r ? byVisits.slice().reverse() : byVisits;
    let list = base.slice();
    while (list.length < 8) list = list.concat(base);
    list.concat(list).forEach((g, i) => {
      const a = outLink(g.url, "chip");
      if (i >= list.length) { a.setAttribute("aria-hidden", "true"); a.tabIndex = -1; }
      a.appendChild(pic(g.icon));
      const t = el("div"); t.append(el("b", null, g.title), el("span", null, compact(g.visits) + " visits"));
      a.appendChild(t);
      belt.appendChild(a);
    });
    belt.style.setProperty("--t", list.length * (r ? 7 : 6) + "s");
  });

  /* ---------- leaderboard ---------- */
  const rowsBox = $("[data-rows]");
  if (rowsBox) {
    const top = byVisits.slice(0, 10);
    const max = Math.max(1, ...top.map((g) => g.visits || 0));
    const rows = top.map((g, i) => {
      const a = outLink(g.url, "br");
      a.dataset.thumb = g.thumb || "";
      a.appendChild(el("span", "rk", String(i + 1).padStart(2, "0")));
      const gm = el("span", "gm"); gm.appendChild(pic(g.icon));
      const t = el("div");
      t.appendChild(el("b", null, g.title));
      t.appendChild(el("span", null, [g.by, g.role, g.likeRatio != null ? Math.round(g.likeRatio) + "% liked" : ""].filter(Boolean).join(" · ")));
      gm.appendChild(t); a.appendChild(gm);
      const bar = el("span", "bar"), bi = el("i");
      bi.style.setProperty("--w", ((g.visits || 0) / max).toFixed(3));
      bi.style.setProperty("--d", (i * 0.08).toFixed(2) + "s");
      bar.appendChild(bi); a.appendChild(bar);
      a.appendChild(el("span", "vi", compact(g.visits)));
      const pl = el("span", "pl" + (g.playing ? "" : " is-zero"));
      pl.append(el("i", "dot"), whole(g.playing));
      a.appendChild(pl);
      rowsBox.appendChild(a);
      return a;
    });
    const agoEl = $("[data-ago]");
    if (agoEl && DATA.updatedAt) agoEl.textContent = ", updated " + ago(DATA.updatedAt);
    // a highlight walks down the board while it's on screen
    let hot = 0, hotTimer = 0;
    whileVisible($("[data-board]"), (v) => {
      clearInterval(hotTimer); hotTimer = 0;
      if (v && !reduce && rows.length) hotTimer = setInterval(() => {
        const r = rows[hot % rows.length]; r.classList.remove("is-hot"); void r.offsetWidth; r.classList.add("is-hot"); hot++;
      }, 1400);
    });
    // the game's thumbnail follows the pointer over its row
    const peek = $("[data-peek]"), peekImg = peek && $("img", peek);
    if (peek && finePointer) rows.forEach((r) => {
      r.addEventListener("pointerenter", () => { if (r.dataset.thumb) { peekImg.src = r.dataset.thumb; peek.classList.add("on"); } });
      r.addEventListener("pointerleave", () => peek.classList.remove("on"));
      r.addEventListener("pointermove", perFrame((e) => {
        const x = Math.min(e.clientX + 28, innerWidth - 340), y = Math.max(12, e.clientY - 200);
        peek.style.setProperty("--x", x + "px"); peek.style.setProperty("--y", y + "px");
      }));
    });
  }

  /* ---------- results ---------- */
  $$(".case").forEach((c) => onView(c, () => $$("[data-count]", c).forEach((n, i) => {
    const to = +n.dataset.count, f = n.dataset.fmt;
    const fmt = f === "k" ? compact : f === "$" ? (v) => "$" + whole(v) : whole;
    n.textContent = fmt(0);
    setTimeout(() => countUp(n, to, fmt, 2000), i * 350);
  })));

  /* ---------- pricing: build ---------- */
  const build = $("[data-build]");
  if (build) {
    const pool = byVisits.filter((g) => g.thumb);
    const im = $("[data-build-img]"), soft = $("[data-build-soft]"), zoom = $("[data-build-zoom]"), cap = $("[data-build-cap]");
    let k = 0;
    const set = () => {
      const g = pool[k % pool.length]; if (!g) return;
      im.src = soft.src = (g.thumbs && g.thumbs[1]) || g.thumb;
      cap.textContent = g.title + " · " + compact(g.visits) + " visits · " + g.by;
      k++;
    };
    set();
    zoom.addEventListener("animationiteration", set);
    whileVisible(build);
  }

  /* ---------- pricing: game pass store ---------- */
  const shop = $("[data-shop]");
  if (shop) {
    const g = games.filter((x) => (x.passes || []).filter((p) => p.icon).length >= 4)
      .sort((a, b) => (b.visits || 0) - (a.visits || 0))[0];
    if (g) {
      const passes = g.passes.filter((p) => p.icon).sort((a, b) => a.price - b.price);
      const pickIdx = [0, Math.floor(passes.length / 3), Math.floor((passes.length * 2) / 3), passes.length - 1];
      const picks = pickIdx.filter((v, i, a) => a.indexOf(v) === i).map((i) => passes[i]);
      while (picks.length < 4 && passes.length > picks.length) picks.push(passes.find((p) => picks.indexOf(p) < 0));
      $("[data-shop-name]").textContent = g.title;
      const grid = $("[data-shop-grid]");
      let hit = null;
      picks.slice(0, 4).forEach((p, i) => {
        const card = el("div", "pass" + (i === 2 ? " hit" : ""));
        card.appendChild(pic(p.icon));
        const t = el("div"); t.append(el("b", null, clean(p.name) || p.name), el("span", null, "R$ " + whole(p.price)));
        card.appendChild(t); grid.appendChild(card);
        if (i === 2) hit = card;
      });
      const aim = () => {
        if (!hit) return;
        const s = shop.getBoundingClientRect(), r = hit.getBoundingClientRect();
        shop.style.setProperty("--cx", (r.left - s.left + 24).toFixed(0) + "px");
        shop.style.setProperty("--cy", (r.top - s.top + 26).toFixed(0) + "px");
        shop.style.setProperty("--cx0", (s.width * 0.82).toFixed(0) + "px");
        shop.style.setProperty("--cy0", (s.height * 0.92).toFixed(0) + "px");
      };
      whileVisible(shop, (v) => { if (v) aim(); });
      addEventListener("resize", aim);
    } else shop.hidden = true;
  }

  /* ---------- pricing: code that types itself ---------- */
  const code = $("[data-code]");
  if (code) {
    const L = [
      ['<span class="k">local</span> Badges = game:<span class="f">GetService</span>(<span class="s">"BadgeService"</span>)'],
      [" "],
      ['game.Players.PlayerAdded:<span class="f">Connect</span>(<span class="k">function</span>(p)'],
      ['  <span class="k">if</span> PlayerData.<span class="f">load</span>(p).firstJoin <span class="k">then</span>'],
      ['    Badges:<span class="f">AwardBadge</span>(p.UserId, BADGE)'],
      ['  <span class="k">end</span>'],
      ['<span class="k">end</span>)']
    ];
    const body = $("[data-code-body]");
    let d = 0.3;
    L.forEach(([html]) => {
      const line = el("span", "l");
      line.innerHTML = html; // fixed text written above, never data
      const n = line.textContent.length || 1;
      const dur = Math.max(0.05, n * 0.016);
      line.style.setProperty("--n", n);
      line.style.setProperty("--dur", dur.toFixed(2) + "s");
      line.style.setProperty("--d", d.toFixed(2) + "s");
      d += dur + 0.06;
      body.appendChild(line);
    });
    const withBadge = games.find((g) => g.role && (g.badges || []).length) || games.find((g) => (g.badges || []).length);
    const badge = withBadge && withBadge.badges.slice().sort((a, b) => (b.awarded || 0) - (a.awarded || 0))[0];
    if (badge) {
      $("[data-code-badge] img").src = badge.icon;
      $("[data-code-badge-t]").textContent = compact(badge.awarded) + " players have it · " + withBadge.title;
    } else $("[data-code-badge]").hidden = true;
    let loop = 0;
    whileVisible(code, (v) => {
      clearInterval(loop); loop = 0;
      if (v && !reduce) loop = setInterval(() => { code.classList.remove("on"); void code.offsetWidth; code.classList.add("on"); }, 9000);
    });
  }

  $$(".week i").forEach((n, i) => n.style.setProperty("--k", i));

  /* ---------- pricing swipe dots (phones + tablets) ---------- */
  const plansRow = $("[data-plans]"), dots = $$("[data-swipe-dots] button");
  if (plansRow && dots.length) {
    const cards = $$(".plan", plansRow);
    dots.forEach((d, i) => d.addEventListener("click", () => {
      const c = cards[i]; if (!c) return;
      plansRow.scrollTo({ left: c.offsetLeft - cards[0].offsetLeft, behavior: reduce ? "auto" : "smooth" });
    }));
    const setDot = () => {
      const x = plansRow.scrollLeft, max = plansRow.scrollWidth - plansRow.clientWidth;
      let i = 0, best = Infinity;
      cards.forEach((c, k) => { const dist = Math.abs(c.offsetLeft - plansRow.firstElementChild.offsetLeft - x); if (dist < best) { best = dist; i = k; } });
      if (max > 0 && x >= max - 4) i = cards.length - 1;
      dots.forEach((d, k) => d.classList.toggle("on", k === i));
    };
    plansRow.addEventListener("scroll", perFrame(setDot), { passive: true });
  }

  /* ---------- reviews: only real ones, from config.js ---------- */
  const reviews = Array.isArray(CFG.reviews) ? CFG.reviews.filter((r) => r && r.text) : [];
  if (reviews.length) {
    const box = $("[data-review-list]");
    reviews.forEach((r) => {
      const c = el("figure", "rev"); c.style.margin = "0";
      c.appendChild(el("p", null, "“" + r.text + "”"));
      c.appendChild(el("span", null, "— " + [r.name, r.game].filter(Boolean).join(", ")));
      box.appendChild(c);
    });
    $("[data-reviews]").hidden = false;
  }

  /* ---------- thumbnail wall behind the form ---------- */
  const wall = $("[data-wall]");
  if (wall && games.length) {
    const urls = [];
    games.forEach((g) => (g.thumbs || [g.thumb]).forEach((u) => { if (u) urls.push(u); }));
    for (let c = 0; c < 6; c++) {
      const col = el("div", "col");
      const mine = [];
      for (let i = 0; i < 4; i++) mine.push(urls[(c * 4 + i * 3 + c) % urls.length]);
      mine.concat(mine).forEach((u) => col.appendChild(pic(u, true)));
      wall.appendChild(col);
    }
  }

  /* ---------- pointer toys ---------- */
  if (finePointer && !reduce) {
    $$(".spot").forEach((n) => n.addEventListener("pointermove", perFrame((e) => {
      const r = n.getBoundingClientRect();
      n.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
      n.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
    })));
    $$(".mag").forEach((b) => {
      b.addEventListener("pointermove", perFrame((e) => {
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = "translate(" + (x * 0.16).toFixed(1) + "px," + (y * 0.28).toFixed(1) + "px)";
      }));
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }
  onView($("[data-mark]"), () => $("[data-mark]").classList.add("in"), "0px");

  /* ---------- contact dock: always one tap from Discord ---------- */
  const dock = $("[data-dock]"), contact = document.getElementById("contact");
  if (dock) {
    let inContact = false;
    let shown = null;
    const sync = () => {
      const want = window.scrollY > innerHeight * 0.7 && !inContact;
      if (want !== shown) { shown = want; dock.classList.toggle("on", want); }
    };
    if (hasIO && contact) new IntersectionObserver((es) => { inContact = es[es.length - 1].isIntersecting; sync(); }, { rootMargin: "0px 0px -30% 0px" }).observe(contact);
    scrollJobs.push(sync);
    sync();
  }
  const form = $("[data-form]");

  const source = () => {
    try {
      const q = new URLSearchParams(location.search);
      return q.get("utm_source") || q.get("ref") || (document.referrer ? new URL(document.referrer).hostname : "");
    } catch (e) { return ""; }
  };
  if (form) form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("[data-err]", form), btn = $('button[type="submit"]', form);
    err.textContent = "";
    const game = form.game.value.trim(), who = form.contact.value.trim();
    if (!game) { err.textContent = "Add your game link, or your idea."; form.game.focus(); return; }
    if (!who) { err.textContent = "Add your Discord or email so I can reply."; form.contact.focus(); return; }
    const isEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(who);
    const data = { service: form.service.value || "Not sure yet", company: form.company.value, source: source() };
    if (isEmail) data.email = who; else data.discord = who.replace(/^@/, "");
    if (/roblox\.com|^https?:\/\/|^\d{6,}$/i.test(game)) data.game_link = game;
    else { data.no_game = "Starting from an idea"; data.idea = game; }
    btn.disabled = true; btn.firstChild.textContent = "Sending… ";
    try {
      const r = await fetch(CFG.formEndpoint || "/api/lead", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
      });
      if (!r.ok) throw new Error(String(r.status));
      $("[data-done]", form).hidden = false;
      track("Form sent");
    } catch (x) {
      err.textContent = "Couldn't send from here. Message me on Discord instead: ";
      const a = el("a", null, "@" + (user || "khaieldev"));
      a.href = CFG.discordUrl || "#"; a.target = "_blank"; a.rel = "noopener";
      err.appendChild(a);
    } finally {
      btn.disabled = false; btn.firstChild.textContent = "Send it ";
    }
  });
})();
