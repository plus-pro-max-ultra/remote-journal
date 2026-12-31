// Generated-site enhancements. Every page works without JavaScript; this file
// adds search, filters, favorites, notes, the topic preview and offline
// updates on top of the static pages.
(function () {
  "use strict";
  var ROOT = document.body.getAttribute("data-root") || "./";

  // Numbered identifiers retain existing bookmarks, favorites and notes.
  var ARTICLE_ID_ALIASES = {"roads":"001-roads","median":"002-median","imperial":"003-imperial","stock":"004-stock","maps":"005-maps","submarine-cables":"006-submarine-cables","webb-l2":"007-webb-l2","smallpox":"008-smallpox","comet-windows":"009-comet-windows","daylight-saving-time":"010-daylight-saving-time","typhoon-names":"011-typhoon-names","power-frequency":"012-power-frequency","runway-numbers":"013-runway-numbers","escalator-stand-walk":"014-escalator-stand-walk","movie-popcorn":"015-movie-popcorn","survivorship-bias":"016-survivorship-bias","antibiotic-course":"017-antibiotic-course","seven-day-week":"018-seven-day-week","chauvet-dating":"019-chauvet-dating","river-personhood":"020-river-personhood","kilogram":"021-kilogram","check-digits":"022-check-digits","leap-seconds":"023-leap-seconds","humidity":"024-humidity","seed-banks":"025-seed-banks","grand-parc":"026-grand-parc","juror-research":"027-juror-research","boro":"028-boro","concert-applause":"029-concert-applause","chinampas":"030-chinampas","monobloc":"031-monobloc","silbo":"032-silbo","turf-houses":"033-turf-houses","haenyeo":"034-haenyeo","atkins":"035-atkins","dead-mail":"036-dead-mail","token-cost":"037-token-cost","strike-origins":"038-strike-origins","insect-light":"039-insect-light","picture-frames":"040-picture-frames","public-lending-right":"041-public-lending-right","tactile-paving":"042-tactile-paving","frigatebird-sleep":"043-frigatebird-sleep","community-cookbooks":"044-community-cookbooks","lloyds-coffeehouse":"045-lloyds-coffeehouse","vanilla":"046-vanilla","solar-sails":"047-solar-sails","foucault-pendulum":"048-foucault-pendulum","receipt-lottery":"049-receipt-lottery","rain-probability":"050-rain-probability","bridge-expansion-joint":"051-bridge-expansion-joint","body-temperature":"052-body-temperature","coin-edge":"053-coin-edge","granary-rat-guard":"054-granary-rat-guard","bubble-tea-emoji":"055-bubble-tea-emoji","calcutta-icehouse":"050-calcutta-icehouse","aurora-forecast":"056-aurora-forecast","track-gauge":"057-track-gauge","double-line-notes":"058-double-line-notes","traffic-loop":"059-traffic-loop","banana-ripening":"060-banana-ripening","compulsory-voting":"061-compulsory-voting","v-formation-birds":"062-v-formation-birds","braille-six-dots":"063-braille-six-dots","greenwich-meridian":"064-greenwich-meridian","tempered-glass":"065-tempered-glass","halftone-printing":"066-halftone-printing","fish-ladders":"067-fish-ladders","finnish-maternity-package":"068-finnish-maternity-package","ship-load-lines":"069-ship-load-lines","piano-octave-stretch":"070-piano-octave-stretch","benthemplein-water-square":"071-benthemplein-water-square","wombat-cube-droppings":"072-wombat-cube-droppings","paris-street-numbers":"073-paris-street-numbers","canned-food-sterility":"074-canned-food-sterility","marathon-course-measurement":"075-marathon-course-measurement","hydrant-color-codes":"076-hydrant-color-codes","f-number-series":"077-f-number-series"};
  function currentId(id) { return ARTICLE_ID_ALIASES[id] || id; }
  try {
    var savedIds = JSON.parse(localStorage.getItem("faraway-saved") || "[]");
    if (Array.isArray(savedIds)) {
      var migrated = savedIds.map(currentId).filter(function (v, i, a) { return a.indexOf(v) === i; });
      localStorage.setItem("faraway-saved", JSON.stringify(migrated));
    }
    Object.keys(ARTICLE_ID_ALIASES).forEach(function (oldId) {
      var newKey = "faraway-note-" + ARTICLE_ID_ALIASES[oldId];
      var oldNote = localStorage.getItem("faraway-note-" + oldId);
      if (oldNote !== null && localStorage.getItem(newKey) === null) localStorage.setItem(newKey, oldNote);
    });
  } catch (e) { }

  var PAGE = document.body.getAttribute("data-page") || "";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function toast(text) {
    var t = $("#toast"); if (!t) return;
    t.textContent = text; t.classList.add("show");
    clearTimeout(window.__toastT);
    window.__toastT = setTimeout(function () { t.classList.remove("show"); }, 2100);
  }
  function getSaved() { try { return JSON.parse(localStorage.getItem("faraway-saved") || "[]"); } catch (e) { return []; } }
  function setSaved(a) { try { localStorage.setItem("faraway-saved", JSON.stringify(a)); } catch (e) { toast("此瀏覽環境無法儲存收藏，請改用一般瀏覽器開啟。"); } }
  function getNote(id) { try { return localStorage.getItem("faraway-note-" + id) || ""; } catch (e) { return ""; } }
  function setNote(id, v) { try { localStorage.setItem("faraway-note-" + id, v); } catch (e) { } }

  // Offline support: register the service worker, and silently re-check for
  // updates when the reader returns to the tab (the running page is never
  // reloaded mid-read; the new issue appears on the next navigation).
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register(ROOT + "sw.js", { updateViaCache: "none" }).then(function (reg) {
      document.addEventListener("visibilitychange", function () {
        if (!document.hidden) { try { reg.update(); } catch (e) { } }
      });
    }).catch(function () { });
  }

  // Legacy hash links keep working: #/story/<slug> and #/archive redirect to
  // the real pages.
  function hashRedirect() {
    var m = location.hash.match(/^#\/story\/([A-Za-z0-9_-]+)/);
    if (m) { location.replace(ROOT + "articles/" + currentId(m[1]) + "/"); return true; }
    if (location.hash === "#/archive") { location.replace(ROOT + "archive/"); return true; }
    return false;
  }
  if (PAGE === "home" || PAGE === "404") {
    hashRedirect();
    window.addEventListener("hashchange", hashRedirect);
  }

  function setupSurprise() {
    $$("[data-surprise]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var ids = $$(".article-card[data-id]").map(function (c) { return c.getAttribute("data-id"); });
      if (!ids.length && window.FARAWAY_STORIES) ids = window.FARAWAY_STORIES.map(function (s) { return s.id; });
      // Article footers use the complete, current numbered collection, not
      // the cards visible on a page. New issues update this shared registry.
      if (!ids.length) ids = Object.keys(ARTICLE_ID_ALIASES).map(function (key) { return ARTICLE_ID_ALIASES[key]; });
      var current = currentId(document.body.getAttribute("data-id"));
      var pool = ids.map(currentId).filter(function (x, i, all) { return x !== current && all.indexOf(x) === i; });
      if (!pool.length) { location.href = btn.getAttribute("href"); return; }
      var pick = pool[Math.floor(Math.random() * pool.length)];
      location.href = ROOT + "articles/" + pick + "/";
    });
    });
  }
  setupSurprise();

  // ---------------- home ----------------
  if (PAGE === "home") {
    // Two random published issues on every load: never the same article twice,
    // never the Today's Selection hero. Pool comes from the trimmed home-stories.js.
    (function () {
      var side = document.querySelector(".feature-side");
      var pool = (window.FARAWAY_STORIES || []).filter(function (s) { return s && s.id && s.num; });
      if (!side || pool.length < 3) return;
      var heroLink = document.querySelector(".feature .card-link");
      var heroId = heroLink ? (heroLink.getAttribute("href") || "").replace(/^\.\/articles\//, "").replace(/\/$/, "") : "";
      var candidates = pool.filter(function (s) { return s.id !== heroId; });
      if (candidates.length < 2) return;
      for (var i = candidates.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = candidates[i]; candidates[i] = candidates[j]; candidates[j] = tmp;
      }
      var picks = candidates.slice(0, 2);
      var slots = side.querySelectorAll(".mini-feature");
      for (var k = 0; k < slots.length && k < picks.length; k++) {
        var pick = picks[k];
        var tag = (pick.tags && pick.tags[0]) || pick.category || "";
        slots[k].innerHTML = '<div><div class="meta">' + pick.num + ' / ' + (pick.category || "") + '</div>' +
          '<h3><a class="card-link" href="./articles/' + pick.id + '/">' + (pick.title || "") + '</a></h3>' +
          '<p>' + (pick.minutes || "") + ' 分鐘 · ' + tag + '</p></div>' +
          '<a class="text-btn" href="./articles/' + pick.id + '/" style="text-align:left;margin-top:14px">開始閱讀 ↗</a>';
      }
      side.setAttribute("data-random", picks.map(function (p) { return p.id; }).join(","));
    })();
  }

  if (PAGE === "home") {
    var cards = $$(".article-card[data-id]");
    var grid = $("#articleGrid");
    var state = { filter: "all", q: "", savedOnly: false };
    var saved = getSaved();

    function updateSavedCount() { var el = $("#savedCount"); if (el) el.textContent = getSaved().length; }
    updateSavedCount();

    function isDefault() { return state.filter === "all" && !state.q && !state.savedOnly; }
    function matches(c) {
      if (state.filter !== "all" && c.getAttribute("data-cat") !== state.filter) return false;
      if (state.q && c.getAttribute("data-search").indexOf(state.q) === -1) return false;
      if (state.savedOnly && getSaved().indexOf(c.getAttribute("data-id")) === -1) return false;
      return true;
    }
    function render() {
      var filtering = !isDefault();
      grid.classList.toggle("filtering", filtering);
      var shown = 0;
      cards.forEach(function (c, idx) {
        var ok = !filtering || matches(c);
        c.classList.toggle("filter-show", filtering && ok);
        if (!filtering) c.classList.remove("filter-show");
        if (filtering && ok) shown++;
        // MM's 2026-12-31 pick: the default view stops at twelve cards and the
        // 查看全部文章 button; searching or filtering still reaches the whole catalog.
        c.style.display = (!filtering && idx >= 12) ? "none" : "";
      });
      var title = $("#archiveTitle");
      if (title) title.textContent = state.savedOnly ? "我的收藏" : (filtering ? "搜尋與篩選結果" : "最新文章");
      var feat = $("#featureGrid"); if (feat) feat.style.display = filtering ? "none" : "";
      var more = $("#viewAllWrap"); if (more) more.style.display = filtering ? "none" : "";
      var empty = $("#emptyResult");
      if (empty) empty.style.display = (filtering && shown === 0) ? "" : "none";
      if (state.savedOnly) updateSavedCount();
    }
    // category chips
    var cats = [];
    cards.forEach(function (c) { var k = c.getAttribute("data-cat"); if (cats.indexOf(k) === -1) cats.push(k); });
    cats.sort(function (a, b) { return a.localeCompare(b, "zh-Hant"); });
    var fbox = $("#filters");
    if (fbox) {
      fbox.innerHTML = "";
      var all = document.createElement("button");
      all.className = "chip active"; all.setAttribute("data-filter", "all"); all.textContent = "全部探索";
      fbox.appendChild(all);
      cats.forEach(function (c) {
        var b = document.createElement("button");
        b.className = "chip"; b.setAttribute("data-filter", c); b.textContent = c;
        fbox.appendChild(b);
      });
      fbox.addEventListener("click", function (e) {
        var b = e.target.closest("[data-filter]"); if (!b) return;
        state.filter = b.getAttribute("data-filter");
        $$(".chip", fbox).forEach(function (x) { x.classList.toggle("active", x === b); });
        render();
      });
    }
    var si = $("#searchInput");
    if (si) si.addEventListener("input", function () { state.q = si.value.trim().toLowerCase(); render(); });
    var cs = $("#clearSearch");
    if (cs) cs.addEventListener("click", function () { si.value = ""; state.q = ""; state.filter = "all"; state.savedOnly = false; render(); });
    var sn = $("#savedNav");
    if (sn) sn.addEventListener("click", function () {
      state.savedOnly = !state.savedOnly;
      if (state.savedOnly) { state.filter = "all"; state.q = ""; if (si) si.value = ""; }
      render();
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    });

    render();

    // topic preview: recompute from today's date in the reader's timezone so a
    // stale build never shows yesterday's queue.
    function taipeiTodayStr() { return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
    function addDaysStr(dstr, n) { var d = new Date(dstr + "T12:00:00+08:00"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
    function weekdayZh(dstr) { return "日一二三四五六"[new Date(dstr + "T12:00:00+08:00").getUTCDay()]; }
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function renderTopics() {
      var box = $("#previewTopics");
      if (!box || !window.FARAWAY_TOPICS || !window.FARAWAY_STORIES) return;
      var today = taipeiTodayStr();
      var schedule = box.closest("[data-confirmed-schedule]");
      if (schedule) {
        box.querySelectorAll("[data-scheduled-issue]").forEach(function(row) {
          var issue = row.dataset.scheduledIssue;
          var date = row.querySelector("time").dateTime;
          if (date < today || window.FARAWAY_STORIES.some(function(story) { return story.num === issue; })) row.remove();
        });
        if (!box.children.length) {
          box.closest(".topic-block").hidden = true;
          schedule.querySelector(".section-head p").textContent = "目前沒有已排定、尚未刊出的期號。已刊出的文章請見文章索引。";
        }
        return;
      }
      var dates = [];
      for (var i = 1; i <= 7; i++) dates.push(addDaysStr(today, i));
      var byDate = {};
      window.FARAWAY_TOPICS.forEach(function(t) { if (dates.indexOf(t.date) !== -1) byDate[t.date] = t; });
      box.innerHTML = dates.map(function(d) {
        var t = byDate[d];
        var title = t ? esc(t.title) : "題目未選定";
        if (t && t.href && (/^\.\/articles\/[a-z0-9-]+\/$/.test(t.href) || /^https:\/\/plus-pro-max-ultra\.github\.io\/remote-journal\/articles\/[a-z0-9-]+\/$/.test(t.href))) title = '<a href="' + esc(t.href) + '">' + title + '</a>';
        var num = t && /^\d{3}-/.test(t.id) ? t.id.slice(0,3) : "待定";
        return '<div class="topic-row preview"><span class="topic-meta-line"><span class="topic-num">' + num + '</span><span class="topic-date">' + esc(d + "（" + weekdayZh(d) + "）") + '</span><span class="topic-cat">' + esc(t ? t.category : "待選題") + '</span></span><span class="topic-title">' + title + ' <span class="topic-badge">' + esc(t ? t.statusLabel : "尚未排定") + '</span></span></div>';
      }).join("");
    }
    renderTopics();
  }

  // ---------------- archive ----------------
  if (PAGE === "archive") {
    var rows = $$(".topic-row[data-id]");
    var heads = $$(".month-head[data-mh]");
    var astate = { filter: "all", q: "", month: "all" };
    function arender() {
      var shown = 0;
      rows.forEach(function (r) {
        var ok = true;
        if (astate.month !== "all" && r.getAttribute("data-month") !== astate.month) ok = false;
        if (astate.filter !== "all" && r.getAttribute("data-cat") !== astate.filter) ok = false;
        if (astate.q && r.getAttribute("data-search").indexOf(astate.q) === -1) ok = false;
        r.style.display = ok ? "" : "none";
        if (ok) shown++;
      });
      heads.forEach(function (h) {
        var any = rows.some(function (r) { return r.getAttribute("data-month") === h.getAttribute("data-mh") && r.style.display !== "none"; });
        h.style.display = any ? "" : "none";
      });
      var count = $("#archiveCount");
      if (count) count.textContent = shown ? ("共 " + shown + " 篇") : "";
      var empty = $("#archiveEmpty");
      if (empty) empty.style.display = shown === 0 ? "" : "none";
    }
    var acats = [];
    rows.forEach(function (r) { var k = r.getAttribute("data-cat"); if (acats.indexOf(k) === -1) acats.push(k); });
    acats.sort(function (a, b) { return a.localeCompare(b, "zh-Hant"); });
    var af = $("#archiveCategorySelect");
    if (af) {
      var all = document.createElement("option"); all.value = "all"; all.textContent = "全部領域"; af.appendChild(all);
      acats.forEach(function(c){var o=document.createElement("option");o.value=c;o.textContent=c;af.appendChild(o);});
      af.addEventListener("change",function(){astate.filter=af.value;arender();});
    }
    var asi = $("#archiveSearchInput");
    if (asi) asi.addEventListener("input", function () { astate.q = asi.value.trim().toLowerCase(); arender(); });
    var ac = $("#archiveClear");
    if (ac) ac.addEventListener("click", function () { asi.value = ""; astate.q = ""; astate.filter = "all"; astate.month = "all"; var ms = $("#archiveMonthSelect"); if (ms) ms.value = "all"; if (af) af.value = "all"; arender(); });
    var ams = $("#archiveMonthSelect");
    if (ams) ams.addEventListener("change", function () { astate.month = ams.value; arender(); });
  }

  // ---------------- article ----------------
  if (PAGE === "article") {
    // Citation markers jump into the sources block: open the details first.
    document.addEventListener("click", function (e) {
      var a = e.target.closest("sup.cite a, a.source-link");
      if (!a) return;
      e.preventDefault();
      var li = document.querySelector(a.getAttribute("href"));
      if (!li) return;
      var d = li.closest("details");
      if (d && !d.open) d.open = true;
      li.scrollIntoView({ behavior: "auto", block: "center" });
      setTimeout(function () { li.scrollIntoView({ behavior: "auto", block: "center" }); }, 700);
    });
    var id = document.body.getAttribute("data-id");
    var bm = $("#bookmarkBtn");
    function paintBm() {
      var on = getSaved().indexOf(id) !== -1;
      bm.textContent = on ? "✓ 已收藏" : "＋ 收藏這篇";
      bm.classList.toggle("saved", on);
    }
    if (bm) {
      paintBm();
      bm.addEventListener("click", function () {
        var a = getSaved();
        if (a.indexOf(id) !== -1) a = a.filter(function (x) { return x !== id; }); else a.push(id);
        setSaved(a); paintBm();
        toast(a.indexOf(id) !== -1 ? "已加入收藏" : "已從收藏移除");
      });
    }
    var pb = $("#printBtn");
    if (pb) pb.addEventListener("click", function () {
      $$("details.srcblk").forEach(function (d) { d.open = true; });
      window.print();
    });
    window.addEventListener("beforeprint", function () { $$("details.srcblk").forEach(function (d) { d.open = true; }); });
    var cl = $("#copyLinkBtn");
    if (cl) cl.addEventListener("click", function () {
      var title = document.title.replace(/ · 遠方誌.*$/, "");
      var url = location.href;
      function done() { toast("已複製文章連結"); }
      function fallback() {
        try {
          var ta = document.createElement("textarea");
          ta.value = url; document.body.appendChild(ta); ta.select();
          document.execCommand("copy"); document.body.removeChild(ta); done();
        } catch (e) { toast(url); }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, fallback);
      else fallback();
    });
    var note = $("#reflectionNote");
    if (note) {
      note.value = getNote(id);
      note.addEventListener("input", function () { setNote(id, note.value); });
    }
  }

  // back-to-top button (icon only)
  (function () {
    if (document.querySelector(".totop")) return;
    var b = document.createElement("button");
    b.className = "totop"; b.type = "button"; b.setAttribute("aria-label", "回到最上方");
    b.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10l5-5 5 5"/></svg>';
    b.addEventListener("click", function () { window.scrollTo({ top: 0, left: 0, behavior: "smooth" }); });
    document.body.appendChild(b);
    function upd() { b.classList.toggle("show", (window.pageYOffset || document.documentElement.scrollTop) > 700); }
    window.addEventListener("scroll", upd, { passive: true }); upd();
  })();
})();
