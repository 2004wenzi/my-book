/* ==========================================================================
   book.js — renders the chapters and drives the page-turn, the drawers,
   the sticker lightbox and the bilingual toggle.
   ========================================================================== */
(function () {
  "use strict";

  const S = window.SITE;
  const doc = document.documentElement;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

  let LANG = doc.dataset.lang === "en" ? "en" : "zh";
  const t = (o) => (o && typeof o === "object" ? (LANG === "zh" ? o.zh : o.en) : o);
  /* bilingual markup — both languages ship, CSS decides which shows */
  const bi = (o, cls) =>
    o == null ? "" : '<span class="zh' + (cls ? " " + cls : "") + '">' + o.zh +
      '</span><span class="en' + (cls ? " " + cls : "") + '">' + o.en + "</span>";
  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  /* hand-drawn note: in zh the scanned paper scrap replaces the copy, en keeps the text */
  const biHand = (img, zh, en, cls) => {
    if (!img) return bi({ zh: zh, en: en }, cls);
    const c = cls ? " " + cls : "";
    const file = "assets/img/" + img;
    return '<span class="zh' + c + '"><button class="handnote" type="button" data-shot="' + file +
      '" data-cap="' + esc(zh) + '" aria-label="' + esc(zh) + ' · \u70b9\u5f00\u770b\u5927\u56fe">' +
      '<img src="' + file + '" alt="' + esc(zh) + '" loading="lazy"></button></span>' +
      '<span class="en' + c + '">' + en + "</span>";
  };

  const FLIP = 920;
  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DUR = RM ? 1 : FLIP;

  /* ==================================================================== rail */
  function renderRail() {
    $("#rail").innerHTML = S.chapters.map(
      (c, i) =>
        '<a class="rail__item" href="#' + c.id + '" data-i="' + i + '">' +
        '<span class="rail__label zh">' + c.zh + "</span>" +
        '<span class="rail__label en">' + c.en + "</span>" +
        '<span class="rail__num">' + c.num + "</span></a>"
    ).join("");
    $("#chipnav").innerHTML = S.chapters.map(
      (c, i) =>
        '<a class="chip" href="#' + c.id + '" data-i="' + i + '">' +
        '<span class="chip__n">' + c.num + "</span>" +
        '<span class="zh">' + c.zh + "</span>" +
        '<span class="en">' + c.en + "</span></a>"
    ).join("");
  }

  /* ==================================================================== cover */
  function renderCover() {
    const m = S.me;
    const vols = S.chapters.slice(1, 5).map((c, i) => {
      const r = S.roles[i];
      return (
        '<button class="vol" type="button" data-goto="' + c.id + '" style="--volc:' + r.c + '">' +
        '<span class="vol__no">' + c.num + "</span>" +
        '<span class="vol__en">' + esc(r.en) + "</span>" +
        '<span class="vol__zh">' + bi({ zh: r.line_zh, en: r.line_en }) + "</span>" +
        '<span class="vol__hint">' + bi({ zh: "翻开", en: "Open" }) + " →</span>" +
        "</button>"
      );
    }).join("");

    $("#pg-cover .page__inner").innerHTML =
      '<div class="home">' +
        "<div>" +
          '<p class="home__stamp"><i></i>' +
            bi({ zh: "一本关于「不同身份的我」的互动插画书",
                 en: "An interactive picture-book of my several selves" }) +
          "</p>" +
          '<h1 class="t-hero home__name">' + esc(m.en).toUpperCase().replace(" ", "<br>") + "</h1>" +
          '<p class="t-sub home__name" style="margin-top:14px;color:var(--pink)">' + esc(m.zh) + "</p>" +
          '<p class="home__tag">' + bi({ zh: m.tag_zh, en: m.tag_en }) + "</p>" +
          '<div class="home__roles">' +
            S.roles.map((r) =>
              '<span class="tag" style="border-color:' + r.c + '66;color:' + r.c + '">' +
              bi({ zh: r.zh + " · " + r.en, en: r.en }) + "</span>").join("") +
          "</div>" +
          '<div class="home__cta home__cta--hand">' +
            '<button class="handnote handnote--cover zh" type="button" data-goto="student" ' +
              'aria-label="\u7ffb\u5f00\u8fd9\u672c\u4e66 \u00b7 \u70b9\u5f00\u770b\u5927\u56fe">' +
              '<img src="assets/img/hand/01-cover.png" alt="\u7ffb\u5f00\u8fd9\u672c\u4e66" loading="lazy"></button>' +
            '<button class="pill pill--pink en" type="button" data-goto="student">Open the book →</button>' +
            '<a class="pill" href="cv.html">' + bi({ zh: "一键简历", en: "Résumé" }) + "</a>" +
            '<a class="pill" href="mailto:' + m.email + '">' + bi({ zh: "写邮件", en: "Email me" }) + "</a>" +
          "</div>" +
        "</div>" +
        '<div class="heroPortrait">' +
          '<span class="heroPortrait__halo"></span>' +
          '<span class="heroPortrait__badge heroPortrait__badge--a">' +
            bi({ zh: "2027 届", en: "Class of 2027" }) + "</span>" +
          '<span class="heroPortrait__badge heroPortrait__badge--b">' +
            bi({ zh: "开放实习与秋招", en: "Open to 2026/27" }) + "</span>" +
          '<img class="heroPortrait__img sticker sticker--float" src="assets/img/cut/portrait.webp" ' +
            'alt="' + esc(t({ zh: m.zh + " 证件照", en: m.en + " portrait" })) + '" width="760" height="1040">' +
        "</div>" +
      "</div>" +
      '<div class="window">' +
        '<div class="shelfcase">' + vols + "</div>" +
        '<div class="shelfboard"></div>' +
      "</div>" +
      '<p class="t-small" style="margin-top:22px">' +
        bi({ zh: "翻页或用右侧目录跳转 · ← → 键也可以翻页",
             en: "Turn pages, use the chapter list, or press ← →" }) +
      "</p>";
  }

  // 让书脊 / 封面上的标题完整显示：按字数把字号缩到装得下为止
  function emLen(str) {
    let w = 0;
    for (const ch of str) {
      const c = ch.codePointAt(0);
      w += c > 0x2e80 ? 1 : ch === " " ? 0.34 : 0.56;
    }
    return Math.max(1, w);
  }
  function fitLabels() {
    document.querySelectorAll(".spine__t").forEach((t) => {
      const box = t.closest(".spine");
      if (!box) return;
      const r = box.getBoundingClientRect();
      if (!r.height) return;
      const em = emLen(t.textContent);
      let fs = 11.4;
      for (; fs > 6.6; fs -= 0.2) {
        const colW = fs * 1.32;
        const cols = Math.max(1, Math.floor((r.width - 22) / colW));
        const perCol = Math.max(1, Math.floor((r.height - 24) / fs));
        if (em <= cols * perCol * 1.02) break;
      }
      t.style.fontSize = fs.toFixed(2) + "px";
      t.style.lineHeight = "1.06";
    });
    document.querySelectorAll(".cover3d__glyph").forEach((g) => {
      const art = g.parentElement;
      if (!art) return;
      const r = art.getBoundingClientRect();
      if (!r.height) return;
      const boxH = r.height - 26;
      const rng = document.createRange();
      const probe = (f) => {
        g.style.fontSize = f + "px";
        g.style.lineHeight = "1.16";
        rng.selectNodeContents(g);
        const rects = [...rng.getClientRects()].filter((q) => q.width > 1 && q.height > 1);
        if (!rects.length) return { n: 1, h: 0 };
        const top = Math.min(...rects.map((q) => q.top));
        const bottom = Math.max(...rects.map((q) => q.bottom));
        const tops = new Set(rects.map((q) => Math.round(q.top)));
        return { n: tops.size, h: bottom - top };
      };
      let fs = 0;
      for (let f = 44; f >= 14; f -= 1) {
        const m = probe(f);
        if (m.h <= boxH && m.n <= 3) { fs = f; break; }
      }
      if (!fs) { probe(14); fs = 14; }
      g.style.fontSize = fs.toFixed(1) + "px";
      g.style.lineHeight = "1.16";
    });
  }

  /* ================================================================== student */
  function deckCard(d) {
    const art = d.video
      ? '<video src="' + d.video + '#t=1.2" preload="metadata" muted playsinline></video>' +
        '<span class="cover3d__play">\u25b6</span>'
      : d.art
        ? '<img src="assets/' + d.art + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">'
        : "";
    const glyph = (d.art || d.video) ? "" :
      '<span class="cover3d__glyph"><span class="cover3d__glyph-in">' + bi(d) + "</span></span>";
    return (
      '<button class="cover3d" type="button" data-deck="' + d.key + '" style="--cc:' + d.cc + '">' +
        '<span class="cover3d__art">' + art + glyph + "</span>" +
        '<span class="cover3d__body">' +
          '<span class="cover3d__t">' + bi(d) + "</span>" +
          '<span class="cover3d__m">' + bi({ zh: d.meta_zh, en: d.meta_en }) + "</span>" +
          '<span class="cover3d__d">' + esc(t({ zh: d.bullets_zh[0], en: d.bullets_en[0] })) + "</span>" +
          '<span class="cover3d__f">' + bi({ zh: "\u67e5\u770b\u8d44\u6599", en: "View" }) + " <span>\u2197</span></span>" +
        "</span>" +
      "</button>"
    );
  }

  function renderStudent() {
    const st = S.student;
    const shelves = st.shelves.map((sh) => {
      const books = sh.books.map((b) => {
        const inner = b.img
          ? '<img src="assets/img/' + b.img + '" alt="" loading="lazy">'
          : '<span class="spine__t">' + esc(t(b)) + "</span>";
        return (
          '<button class="spine' + (b.lean ? " spine--lean" : "") + '" type="button" data-book="' + b.id + '"' +
          ' style="--w:' + Math.round((b.w || 50) * 1.55) + "px;--h:" + Math.round((b.h || 170) * 1.18) +
          "px;--sc:" + b.color + '"' +
          ' title="' + esc(t(b)) + '" aria-label="' + esc(t(b)) + '">' + inner + "</button>"
        );
      }).join("");
      return (
        '<div class="shelfrow">' +
          '<div class="shelfrow__label"><b>' + bi(sh) + "</b></div>" +
          '<div class="shelfrow__books">' + books + "</div>" +
          '<div class="shelfboard--row"></div>' +
        "</div>"
      );
    }).join("");

    const decks = st.materials.map(deckCard).join("");

    $("#pg-student .page__inner").innerHTML =
      chapterHead("student", "01", { zh: "\u5b66\u751f", en: "STUDENT" },
        { zh: "I LEARN.", en: "I LEARN." }, st.lead_zh, st.lead_en, st.lead_img) +
      '<section class="bookshelf">' + shelves + "</section>" +
      '<div class="rule"></div>' +
      '<div class="chead"><div class="chead__row"><div>' +
        '<span class="chead__num">' + bi({ zh: "\u8d44\u6599\u5c55\u793a", en: "MATERIALS" }) + "</span>" +
        '<h2 class="t-sub">' + bi({ zh: "\u505a\u51fa\u6765\u7684\u4e1c\u897f", en: "The actual deliverables" }) + "</h2>" +
      "</div>" +
      '<p class="chead__lead">' + bi({ zh: st.materials_zh, en: st.materials_en }) + "</p>" +
      "</div></div>" +
      '<div class="grid3">' + decks + "</div>";

    fitLabels();
    requestAnimationFrame(() => { fitLabels(); setTimeout(fitLabels, 260); });
  }

  function chapterHead(id, num, name, role, leadZh, leadEn, leadImg) {
    const c = S.chapters.find((x) => x.id === id) || {};
    return (
      '<header class="chead"><div class="chead__row"><div>' +
        '<span class="chead__num">' + num + " / " + bi(name) + " \u2014 " + esc(role.en) + "</span>" +
        '<h2 class="t-ch">' + bi(name) + "<br>" +
          '<span class="pink">' + esc(role.en) + "</span>" +
          '<span style="color:var(--muted);font-size:.3em;letter-spacing:0">' +
            bi({ zh: c.role_zh ? "\u00b7 " + c.role_zh : "", en: "" }) + "</span>" +
        "</h2>" +
      "</div>" +
      '<p class="chead__lead' + (leadImg ? " chead__lead--hand" : "") + '">' +
        biHand(leadImg, leadZh, leadEn) + "</p>" +
      "</div></header>"
    );
  }

  /* ===================================================================== work */
  function renderWork() {
    const w = S.work;
    const dossier = (d) =>
      '<article class="dossier">' +
        "<div>" +
          '<p class="dossier__when">' + esc(d.when) + "</p>" +
          '<p class="dossier__org">' + bi(d) + "</p>" +
          '<p class="dossier__role">' + bi({ zh: d.org_zh, en: d.org_en }) + "</p>" +
          '<div class="stats">' + d.stats.map((s) =>
            '<div class="stat"><b>' + esc(s[0]) + "</b><span>" + bi(s[1]) + "</span></div>").join("") + "</div>" +
        "</div>" +
        "<div>" +
          '<dl class="dossier__rows">' +
            "<div class=\"drow\"><dt>" + bi({ zh: "\u80cc\u666f", en: "Context" }) + "</dt><dd>" +
              bi({ zh: d.ctx_zh, en: d.ctx_en }) + "</dd></div>" +
            "<div class=\"drow\"><dt>" + bi({ zh: "\u804c\u8d23", en: "Role" }) + "</dt><dd>" +
              bi({ zh: d.duty_zh, en: d.duty_en }) + "</dd></div>" +
            "<div class=\"drow\"><dt>" + bi({ zh: "\u7ed3\u679c", en: "Impact" }) + "</dt><dd>" +
              bi({ zh: d.res_zh, en: d.res_en }) + "</dd></div>" +
          "</dl>" +
        "</div>" +
      "</article>";

    const company = (c) =>
      '<a class="linkcard" href="' + c.url + '" target="_blank" rel="noopener">' +
        "<div>" +
          '<p class="t-h3">' + bi(c) + " \u2197</p>" +
          '<p class="t-small" style="margin-top:6px">' + bi({ zh: c.desc_zh, en: c.desc_en }) + "</p>" +
          '<p class="linkcard__u">' + esc(c.url) + "</p>" +
        "</div>" +
        '<span class="pill pill--sm">' + bi({ zh: c.tag_zh, en: c.tag_en }) + "</span>" +
      "</a>";

    const research = w.research.map((r) =>
      '<article class="track" style="gap:10px">' +
        '<p class="track__kicker">' + r.n + "</p>" +
        '<h3 class="t-h3">' + bi(r) + "</h3>" +
        '<p class="qa__a">' + bi(r.body_zh ? { zh: r.body_zh, en: r.body_en } : r) + "</p>" +
        '<div class="tagrow">' + r.tags.map((x) => '<span class="tag">' + esc(x) + "</span>").join("") + "</div>" +
      "</article>").join("");

    const caps = w.caps.map((c) =>
      '<article class="track" style="gap:12px">' +
        '<h3 class="t-h3">' + bi(c) + "</h3>" +
        '<ul class="valueList">' +
          c.items_zh.map((_, i) =>
            "<li><b>\u2014</b><span>" + bi({ zh: c.items_zh[i], en: c.items_en[i] }) + "</span></li>").join("") +
        "</ul>" +
      "</article>").join("");

    const ai = w.ai.items.map((it) =>
      '<article class="aiCard">' +
        '<button class="aiCard__shot" type="button" data-shot="assets/img/' + it.img + '"' +
        ' data-cap="' + esc(it.zh) + '" aria-label="' + esc(it.zh) + ' \u00b7 \u70b9\u5f00\u770b\u5927\u56fe">' +
          '<img src="assets/img/' + it.img + '" alt="' + esc(it.zh) + '" loading="lazy">' +
        "</button>" +
        '<div class="aiCard__body">' +
          '<p class="track__kicker">' + bi({ zh: it.meta_zh, en: it.meta_en }) + "</p>" +
          '<h3 class="t-h3">' + bi(it) + "</h3>" +
          '<p class="qa__a">' + bi({ zh: it.body_zh, en: it.body_en }) + "</p>" +
        "</div>" +
      "</article>").join("");

    $("#pg-work .page__inner").innerHTML =
      chapterHead("work", "02", { zh: "\u804c\u573a", en: "PROFESSIONAL" }, { en: "I WORK." },
        w.lead_zh, w.lead_en, w.lead_img) +
      '<section style="display:grid;gap:clamp(14px,1.8vw,24px)">' +
        w.internships.map(dossier).join("") + w.companies.map(company).join("") +
      "</section>" +
      '<div class="rule"></div>' +
      '<div class="chead"><div class="chead__row"><div>' +
        '<span class="chead__num">' + bi({ zh: "\u7814\u7a76\u65b9\u5411", en: "RESEARCH INTERESTS" }) + "</span>" +
        '<h2 class="t-sub">' + bi({ zh: "\u6211\u5728\u5173\u5fc3\u4ec0\u4e48", en: "What I'm trying to understand" }) + "</h2>" +
      "</div>" +
      '<p class="chead__lead chead__lead--hand">' + biHand(
        "hand/04-research.png",
        "\u6bcf\u4e2a\u65b9\u5411\u90fd\u5199\u4e86\uff1a\u95ee\u9898\u662f\u4ec0\u4e48\u3001\u6211\u4e3a\u4ec0\u4e48\u5728\u610f\u3001\u5df2\u7ecf\u505a\u8fc7\u4ec0\u4e48\u3002",
        "Each line states the question, why I care, and what already exists.") + "</p>" +
      "</div></div>" +
      '<div class="grid3">' + research + "</div>" +
      '<div class="rule"></div>' +
      '<div class="chead"><div class="chead__row"><div>' +
        '<span class="chead__num">' + bi({ zh: "\u80fd\u529b", en: "CAPABILITIES" }) + "</span>" +
        '<h2 class="t-sub">' + bi({ zh: "\u6309\u80fd\u529b\u5f52\u7c7b\uff0c\u4e0d\u6309\u8f6f\u4ef6\u540d", en: "By capability, not by software" }) + "</h2>" +
      "</div></div></div>" +
      '<div class="grid2">' + caps + "</div>" +
      '<div class="rule"></div>' +
      '<div class="chead"><div class="chead__row"><div>' +
        '<span class="chead__num">' + bi({ zh: w.ai.kicker_zh, en: w.ai.kicker_en }) + "</span>" +
        '<h2 class="t-sub">' + bi({ zh: w.ai.head_zh, en: w.ai.head_en }) + "</h2>" +
      "</div>" +
      '<p class="chead__lead">' + bi({ zh: w.ai.lead_zh, en: w.ai.lead_en }) + "</p>" +
      "</div></div>" +
      '<div class="aiGrid">' + ai + "</div>";
  }

  /* ===================================================================== life */
  function renderLife() {
    const l = S.life;
    const group = (g) =>
      '<section class="lifeGroup">' +
        '<div class="lifeGroup__head">' +
          '<h3>' + bi(g) + "</h3>" +
          '<span>' + esc(t({ zh: g.en, en: g.zh })) + "</span>" +
        "</div>" +
        '<p class="chead__lead' + (g.note_img ? " chead__lead--hand" : "") +
          '" style="max-width:60ch">' + biHand(g.note_img, g.note_zh, g.note_en) + "</p>" +
        '<div class="wall wall--frames">' +
          g.items.map((it) =>
            '<button class="tile tile--frame" type="button" data-shot="assets/img/' + it.img + '"' +
            ' data-cap="' + esc(t({ zh: it.cap_zh, en: it.cap_en })) + '">' +
              '<img src="assets/img/' + it.img + '" alt="' + esc(it.cap_zh) + '" loading="lazy">' +
              '<span class="tile__cap">' + bi({ zh: it.cap_zh, en: it.cap_en }) + "</span>" +
            "</button>").join("") +
        "</div>" +
        '<div class="shelfboard--row"></div>' +
      "</section>";

    $("#pg-life .page__inner").innerHTML =
      chapterHead("life", "03", { zh: "\u751f\u6d3b", en: "LIFE" }, { en: "I EXPERIENCE." },
        l.lead_zh, l.lead_en, l.lead_img) +
      '<div style="display:grid;gap:clamp(30px,5vh,64px)">' +
        l.groups.map(group).join("") +
      "</div>";
  }

  /* ===================================================================== next */
  function renderNext() {
    const n = S.next;
    const track = (tr) =>
      '<article class="track' + (tr.alt ? " track--alt" : "") + '">' +
        '<div class="track__head">' +
          '<span class="track__kicker">' + bi({ zh: tr.kicker_zh, en: tr.kicker_en }) + "</span>" +
          '<span class="track__kicker" style="color:var(--muted-2)">' +
            (tr.kind === "grad" ? "MSc / MA" : "FULL-TIME") + "</span>" +
        "</div>" +
        '<h3 class="t-sub">' + bi({ zh: tr.head_zh, en: tr.head_en }) + "</h3>" +
        '<div class="qa">' +
          tr.qa.map((q) => {
            const slots = q.slots
              ? '<div class="slot">' + bi({ zh: q.slot_zh, en: q.slot_en }) +
                  q.slots.map((s, i) =>
                    "<div style=\"margin-top:8px\"><b>" + esc(s) + "</b></div>").join("") + "</div>"
              : "";
            return (
              '<div class="qa__item">' +
                '<p class="qa__q"><i>Q</i><span>' + bi({ zh: q.q_zh, en: q.q_en }) + "</span></p>" +
                '<p class="qa__a">' + bi({ zh: q.a_zh, en: q.a_en }) + "</p>" +
                slots +
              "</div>"
            );
          }).join("") +
        "</div>" +
      "</article>";

    $("#pg-next .page__inner").innerHTML =
      chapterHead("next", "04", { zh: "下一站", en: "WHY NEXT" }, { en: "WHY HERE?" },
        n.lead_zh, n.lead_en, n.lead_img) +
      '<div class="tracks">' + n.tracks.map(track).join("") + "</div>";
  }

  /* ================================================================== contact */
  function renderContact() {
    const m = S.me, c = S.contact;
    const item = (label, value, href, copy, wide) =>
      '<div class="contactItem' + (wide ? " contactItem--wide" : "") + '">' +
        "<h3>" + esc(label) + "</h3>" +
        (href ? '<a href="' + href + '">' + esc(value) + "</a>"
              : "<p>" + esc(value) + "</p>") +
        (copy ? '<button class="copyBtn" type="button" data-copy="' + esc(copy) + '">' +
          bi({ zh: "复制", en: "Copy" }) + "</button>" : "") +
      "</div>";

    $("#pg-contact .page__inner").innerHTML =
      '<header class="chead"><div class="chead__row"><div>' +
        '<span class="chead__num">05 / ' + bi({ zh: "联系", en: "CONTACT" }) + "</span>" +
        '<h2 class="t-ch' + (c.head_img ? " t-ch--hand" : "") + '">' +
          biHand(c.head_img, c.head_zh, c.head_en) + "</h2>" +
      "</div>" +
      '<p class="chead__lead">' + bi({ zh: c.lead_zh, en: c.lead_en }) + "</p>" +
      "</div></header>" +
      (c.cta_img ? '<div class="handcta zh"><button class="handnote handnote--cta" type="button" ' +
        'data-shot="assets/img/' + c.cta_img + '" data-cap="\u8bf7\u8054\u7cfb\u6211\uff01" ' +
        'aria-label="\u8bf7\u8054\u7cfb\u6211\uff01 \u00b7 \u70b9\u5f00\u770b\u5927\u56fe">' +
        '<img src="assets/img/' + c.cta_img + '" alt="\u8bf7\u8054\u7cfb\u6211\uff01" loading="lazy">' +
        "</button></div>" : "") +
      '<div class="contactCard">' +
        '<div class="contactGrid">' +
          item("EMAIL", m.email, "mailto:" + m.email, m.email) +
          '<div class="contactItem contactItem--qr">' +
            "<h3>" + esc(t({ zh: "微信", en: "WeChat" })) + "</h3>" +
            '<button class="qrShot" type="button" data-shot="' + esc(m.wechatQr) + '"' +
              ' data-cap="' + esc(t({ zh: "微信二维码 · 扫码添加", en: "WeChat QR code · scan to add" })) + '"' +
              ' aria-label="' + esc(t({ zh: "微信二维码，点开放大", en: "WeChat QR code, click to enlarge" })) + '">' +
              '<img src="' + esc(m.wechatQr) + '" alt="' +
                esc(t({ zh: "微信二维码", en: "WeChat QR code" })) + '" width="972" height="1409" loading="lazy">' +
            "</button>" +
            '<p class="qrHint">' + bi({ zh: "扫码添加 · 点开放大", en: "Scan to add · tap to enlarge" }) + "</p>" +
          "</div>" +
          item(t({ zh: "简历", en: "Résumé" }), t({ zh: "打开简历", en: "Open résumé" }), "cv.html", "") +
          item(t({ zh: "所在地", en: "Location" }), t({ zh: m.loc_zh, en: m.loc_en }), "", "") +
          item(t({ zh: "学校", en: "School" }), m.school, "", "") +
        "</div>" +
      "</div>" +
      '<div class="home__cta" style="margin-top:26px">' +
        '<a class="pill pill--pink" href="cv.html">' + bi({ zh: "一键简历", en: "Résumé" }) + " →</a>" +
        '<a class="pill" href="mailto:' + m.email + '">' + bi({ zh: "写邮件", en: "Email" }) + "</a>" +
        '<button class="pill" type="button" data-goto="cover">' + bi({ zh: "回到封面", en: "Back to cover" }) + "</button>" +
      "</div>" +
      '<p class="t-small" style="margin-top:40px">' +
        bi({ zh: "孙畅宏 · 澳门大学 · 2027 届 · 本站所有项目描述来自真实文件",
             en: "Sun Changhong · University of Macau · Class of 2027 · every project on this site comes from a real file" }) +
      "</p>";
  }

  /* ================================================================ drawer */
  const scrim = $("#scrim"), drawer = $("#drawer");
  function openDrawer(html) {
    $("#drawerBody").innerHTML = html;
    scrim.classList.add("is-on");
    drawer.classList.add("is-on");
    drawer.setAttribute("aria-hidden", "false");
    $("#drawerBody").scrollTop = 0;
    $("#drawerClose").focus({ preventScroll: true });
  }
  function closeDrawer() {
    scrim.classList.remove("is-on");
    drawer.classList.remove("is-on");
    drawer.setAttribute("aria-hidden", "true");
  }
  scrim.addEventListener("click", closeDrawer);
  $("#drawerClose").addEventListener("click", closeDrawer);

  function findBook(id) {
    for (const sh of S.student.shelves) {
      const b = sh.books.find((x) => x.id === id);
      if (b) return b;
    }
    return null;
  }

  function bookDetail(b) {
    const files = (b.files || []).map((f) =>
      '<a class="linkcard" href="' + f.href + '" target="_blank" rel="noopener" download>' +
        "<div><p class=\"t-h4\">" + esc(t(f)) + "</p>" +
        '<p class="linkcard__u">' + esc(f.size) + "</p></div>" +
        '<span class="pill pill--sm">' + bi({ zh: "\u6253\u5f00", en: "Open" }) + "</span></a>").join("");
    const fig = b.video
      ? '<video class="drawer__video" src="' + b.video + '" controls preload="metadata" playsinline></video>'
      : b.img
        ? '<img class="drawer__fig' + (b.frame ? "" : " drawer__fig--sticker") +
          '" src="assets/img/' + b.img + '" alt="">'
        : "";
    return (
      '<p class="track__kicker">' + esc(b.meta) + "</p>" +
      '<h3 class="t-sub" style="margin-top:10px">' + bi(b) + "</h3>" +
      fig +
      (b.q_img ? '<p class="qa__a" style="margin-top:20px">' + biHand(b.q_img, b.q_zh, b.q_en) + "</p>" : "") +
      '<p class="qa__a" style="margin-top:18px">' + bi({ zh: b.sum_zh, en: b.sum_en }) + "</p>" +
      (files ? '<h4 class="t-h3" style="margin-top:24px">' +
        bi({ zh: "\u76f8\u5173\u6587\u4ef6", en: "Files" }) + '</h4><div class="drawer__files">' + files + "</div>"
        : "")
    );
  }

  function deckDetail(d) {
    const builtin = (d.href || "").indexOf("assets/") === 0; const onRequest = (d.href || "").charAt(0) === "#";
    return (
      '<p class="track__kicker">' + bi({ zh: d.meta_zh, en: d.meta_en }) + "</p>" +
      '<h3 class="t-sub" style="margin-top:10px">' + bi(d) + "</h3>" +
      (d.video
        ? '<video class="drawer__video" src="' + d.video + '" controls preload="metadata" playsinline></video>'
        : d.art ? '<img class="drawer__fig" src="assets/' + d.art + '" alt="" loading="lazy">' : "") +
      '<h4 class="t-h3" style="margin-top:22px">' + bi({ zh: "\u91cc\u9762\u6709\u4ec0\u4e48", en: "What's inside" }) + "</h4>" +
      '<ul class="valueList" style="margin-top:12px">' +
        d.bullets_zh.map((_, i) =>
          "<li><b>\u2014</b><span>" + bi({ zh: d.bullets_zh[i], en: d.bullets_en[i] }) + "</span></li>").join("") +
      "</ul>" +
      '<div class="drawer__files" style="margin-top:24px">' +
        '<a class="linkcard" href="' + d.href + '" target="_blank" rel="noopener"' +
          (d.video ? "" : " download") + ">" +
          "<div><p class=\"t-h4\">" + bi({ zh: d.file_zh, en: d.file_en }) + "</p>" +
          '<p class="linkcard__u">' + esc(d.size) + " \u00b7 " +
            bi({ zh: onRequest ? "\u539F\u4EF6\u53EF\u90AE\u4EF6\u7D22\u53D6" : (builtin ? "\u5DF2\u653E\u8FDB\u7AD9\u70B9" : "\u76F8\u5BF9\u9879\u76EE\u6839\u76EE\u5F55"),
                 en: onRequest ? "available on request" : (builtin ? "inside the site" : "relative to the project root") }) + "</p></div>" +
          '<span class="pill pill--sm">' + bi(onRequest ? { zh: "\u5199\u90AE\u4EF6\u7D22\u53D6", en: "Email me" } : { zh: "\u6253\u5f00\u539f\u4ef6", en: "Open" }) + "</span></a>" +
      "</div>" +
      '<p class="t-small" style="margin-top:14px">' +
        (builtin
          ? bi({ zh: "文件已经放进站点里，点开就能直接看或下载。",
                 en: "The file ships inside the site and opens or downloads in one click." })
          : bi({ zh: "该文件在项目文件夹内，点开即可打开。",
                 en: "The file lives inside the project folder; open it in one click." })) +
      "</p>"
    );
  }

  /* =============================================================== lightbox */
  const lb = $("#lightbox");
  function openShot(src, cap) {
    $("#lightboxImg").src = src;
    $("#lightboxImg").alt = cap || "";
    $("#lightboxCap").textContent = cap || "";
    lb.classList.add("is-on");
  }
  function closeShot() { lb.classList.remove("is-on"); }
  lb.addEventListener("click", closeShot);

  /* ================================================================== flip */
  const pageEls = $$(".page");
  const N = pageEls.length;
  let cur = 0, busy = false;

  pageEls.forEach((p, i) => {
    p.style.zIndex = String(N - i);
    p.style.transition = "transform " + DUR + "ms var(--ease), opacity " + DUR + "ms var(--ease)";
    p.style.visibility = i === 0 ? "visible" : "hidden";
    p.style.transform = "rotateY(0deg)";
    p.dataset.state = i === 0 ? "current" : "after";
  });

  function syncA11y() {
    pageEls.forEach((p, i) => {
      const on = i === cur;
      p.setAttribute("aria-hidden", on ? "false" : "true");
      const sc = $(".page__scroll", p);
      if (sc) {
        if (on) sc.removeAttribute("inert");
        else sc.setAttribute("inert", "");
      }
    });
    $$("#rail .rail__item").forEach((a, i) =>
      a.setAttribute("aria-current", i === cur ? "true" : "false"));
    $$("#chipnav .chip").forEach((a, i) =>
      a.setAttribute("aria-current", i === cur ? "true" : "false"));
    const active = $("#chipnav .chip[aria-current='true']");
    if (active && active.scrollIntoView) {
      try { active.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {}
    }
    const fill = $("#folioFill");
    if (fill) fill.style.width = (cur / (N - 1)) * 100 + "%";
    const ch = $("#folioCh");
    if (ch) {
      const c = S.chapters[cur];
      ch.innerHTML = c.num + " · " + bi(c);
    }
    $("#prevBtn").disabled = cur === 0;
    $("#nextBtn").disabled = cur === N - 1;
  }

  function goTo(i, skipMotion) {
    i = Math.max(0, Math.min(N - 1, i));
    if (i === cur) return;
    if (busy) return;

    const from = pageEls[cur], to = pageEls[i];
    const forward = i > cur;
    const instant = skipMotion || RM;

    busy = true;
    history.replaceState(null, "", "#" + S.chapters[i].id);

    if (instant) {
      from.style.visibility = "hidden";
      from.style.transform = forward ? "rotateY(-179deg)" : "rotateY(0deg)";
      from.dataset.state = forward ? "out" : "after";
      to.style.visibility = "visible";
      to.style.transform = "rotateY(0deg)";
      to.dataset.state = "current";
      cur = i; busy = false; syncA11y(); return;
    }

    const sc = $(".page__scroll", to);
    if (sc) sc.scrollTop = 0;

    if (forward) {
      to.style.visibility = "visible";
      to.style.transform = "rotateY(0deg)";
      to.style.opacity = "1";
      to.dataset.state = "current";
      from.style.zIndex = String(N + 5);
      from.style.visibility = "visible";
      from.dataset.state = "flipping";
      requestAnimationFrame(() => requestAnimationFrame(() => {
        from.style.transform = "rotateY(-179deg)";
      }));
      setTimeout(() => {
        from.style.visibility = "hidden";
        from.style.transform = "rotateY(-179deg)";
        from.style.zIndex = String(N - cur);
        from.dataset.state = "out";
        cur = i; busy = false; syncA11y();
      }, DUR + 20);
    } else {
      to.style.zIndex = String(N + 5);
      to.style.transition = "none";
      to.style.transform = "rotateY(-179deg)";
      to.style.visibility = "visible";
      to.dataset.state = "in-front";
      /* force reflow so the start transform is committed */
      void to.offsetWidth;
      to.style.transition = "transform " + DUR + "ms var(--ease)";
      requestAnimationFrame(() => requestAnimationFrame(() => {
        to.style.transform = "rotateY(0deg)";
        to.dataset.state = "flipping";
      }));
      setTimeout(() => {
        to.style.zIndex = String(N - i);
        to.dataset.state = "current";
        from.style.visibility = "hidden";
        from.style.transform = "rotateY(0deg)";
        from.dataset.state = "after";
        cur = i; busy = false; syncA11y();
      }, DUR + 20);
    }
  }

  /* ================================================================== wiring */
  function wire() {
    document.addEventListener("click", (e) => {
      const g = e.target.closest("[data-goto]");
      if (g) { e.preventDefault(); goTo(indexOf(g.dataset.goto)); closeDrawer(); return; }
      const b = e.target.closest("[data-book]");
      if (b) { const bk = findBook(b.dataset.book); if (bk) openDrawer(bookDetail(bk)); return; }
      const d = e.target.closest("[data-deck]");
      if (d) {
        const dk = S.student.materials.find((x) => x.key === d.dataset.deck);
        if (dk) openDrawer(deckDetail(dk));
        return;
      }
      const s = e.target.closest("[data-shot]");
      if (s) { openShot(s.dataset.shot, s.dataset.cap); return; }
      const c = e.target.closest("[data-copy]");
      if (c) {
        const v = c.dataset.copy;
        (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject())
          .then(() => toast(t({ zh: "已复制：" , en: "Copied: " }) + v))
          .catch(() => toast(v));
        return;
      }
      const r = e.target.closest("#rail .rail__item, #chipnav .chip");
      if (r) { e.preventDefault(); goTo(Number(r.dataset.i)); return; }
    });

    $("#prevBtn").addEventListener("click", () => goTo(cur - 1));
    $("#nextBtn").addEventListener("click", () => goTo(cur + 1));

    document.addEventListener("keydown", (e) => {
      if (e.target.matches("input,textarea")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); goTo(cur + 1); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); goTo(cur - 1); }
      else if (e.key === "Home") { e.preventDefault(); goTo(0); }
      else if (e.key === "End") { e.preventDefault(); goTo(N - 1); }
      else if (e.key === "Escape") { closeDrawer(); closeShot(); }
    });

    /* swipe */
    let tx = 0, ty = 0, tt = 0;
    const book = $("#book");
    book.addEventListener("touchstart", (e) => {
      const t0 = e.changedTouches[0];
      tx = t0.clientX; ty = t0.clientY; tt = Date.now();
    }, { passive: true });
    book.addEventListener("touchend", (e) => {
      const t0 = e.changedTouches[0];
      const dx = t0.clientX - tx, dy = t0.clientY - ty;
      if (Date.now() - tt > 700) return;
      if (Math.abs(dx) < 65 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
      goTo(dx < 0 ? cur + 1 : cur - 1);
    }, { passive: true });

    /* wheel at the edges of a page turns it */
    let lock = 0;
    book.addEventListener("wheel", (e) => {
      const sc = $(".page__scroll", pageEls[cur]);
      if (!sc) return;
      const atTop = sc.scrollTop <= 1;
      const atEnd = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2;
      const now = Date.now();
      if (now - lock < 900) return;
      if (e.deltaY > 22 && atEnd && cur < N - 1) { lock = now; goTo(cur + 1); }
      else if (e.deltaY < -22 && atTop && cur > 0) { lock = now; goTo(cur - 1); }
    }, { passive: true });

    /* language */
    $("#langBtn").addEventListener("click", () => {
      LANG = LANG === "zh" ? "en" : "zh";
      doc.dataset.lang = LANG;
      doc.lang = LANG === "zh" ? "zh-CN" : "en";
      try { localStorage.setItem("sc-lang", LANG); } catch (e) {}
      document.title = LANG === "zh"
        ? "孙畅宏 · 一本关于不同身份的我的书"
        : "Sun Changhong · A book of my several selves";
    
    requestAnimationFrame(() => { fitLabels(); setTimeout(fitLabels, 220); });});
  }

  function indexOf(id) {
    return Math.max(0, S.chapters.findIndex((c) => c.id === id));
  }

  let toastTimer = 0;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-on"), 2200);
  }

  /* ==================================================================== boot */
  renderRail();
  renderCover();
  renderStudent();
  renderWork();
  renderLife();
  renderNext();
  renderContact();
  wire();
  const start = indexOf((location.hash || "#cover").slice(1));
  if (start > 0) {
    pageEls.forEach((p, i) => {
      p.style.visibility = i === start ? "visible" : "hidden";
      p.style.transform = i < start ? "rotateY(-179deg)" : "rotateY(0deg)";
      p.dataset.state = i === start ? "current" : i < start ? "out" : "after";
    });
    cur = start;
  }
  syncA11y();
  window.addEventListener("hashchange", () => goTo(indexOf(location.hash.slice(1))));
})();
