// PartyLab phone controller. Talks only to the TV: directly on the home network, or through the PartyLab relay over the internet. No accounts, no analytics.
"use strict";
(function () {
  const $app = document.getElementById("app");
  const $banner = document.getElementById("banner");
  const $me = document.getElementById("me");
  const params = new URLSearchParams(location.search);
  // On the TDF Studio website the page names the relay it talks to (pictures come from there too).
  const relayMeta = document.querySelector('meta[name="pl-relay"]');
  const RELAY = relayMeta && /^https:\/\/[a-z0-9.-]+$/.test(relayMeta.content) ? relayMeta.content : "";
  let room = (params.get("r") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  const store = (() => { try { const k = "__pl"; localStorage.setItem(k, "1"); localStorage.removeItem(k); return localStorage; } catch (e) { return null; } })();
  const mem = {};
  const get = (k) => (store ? store.getItem(k) : mem[k]) || "";
  const set = (k, v) => { if (store) store.setItem(k, v); else mem[k] = v; };
  const del = (k) => { if (store) store.removeItem(k); else delete mem[k]; };
  function rnd(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join(""); }
  let device = get("pl_device");
  if (!/^[0-9a-f]{32}$/.test(device)) { device = rnd(16); set("pl_device", device); }

  let ws = null, retry = 0, dead = false, welcome = null, snap = null, pid = "";
  // The interface speaks the chosen language; at the first visit that is the phone's own, otherwise English.
  const uiLang = (l) => { l = (l || "").toLowerCase().split("-")[0]; if (l === "no") l = "nb"; if (["bs", "sr", "sh"].includes(l)) l = "hr"; return PL_T[l] ? l : ""; };
  let lang = uiLang(get("pl_lang")) || uiLang(navigator.language) || "en";
  let selected = [], pendingCid = "", lastQid = "", endAt = 0, cdTimer = 0, lastScreen = "", lastHtml = "";
  let form = { nick: get("pl_nick"), avatar: parseInt(get("pl_avatar") || "-1", 10) };

  const T = (k, v) => t(lang, k, v);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const avatar = (i, cls) => `<i class="avatar a${((i % 12) + 12) % 12} ${cls || ""}"></i>`;
  const svg = (box, body, cls) => `<svg class="${cls || "ico"}" viewBox="${box}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const ICON = {
    check: svg("0 0 24 24", '<path d="M5 12.5l4.6 4.6L19 7.5"/>'),
    cross: svg("0 0 24 24", '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
    pause: svg("0 0 24 24", '<path d="M8.5 7v10M15.5 7v10"/>'),
    crown: svg("0 0 24 24", '<path fill="currentColor" stroke-width="1.5" d="M3.5 18L2.5 7.5l5.2 4L12 5l4.3 6.5 5.2-4L20.5 18z"/>'),
    warn: svg("0 0 100 90", '<path stroke-width="7" d="M50 8L93 82H7z"/><path stroke-width="9" d="M50 34v22"/><path stroke-width="11" d="M50 69v.1"/>', "sign"),
    alarm: svg("0 0 140 110", '<g stroke-width="7"><circle cx="70" cy="60" r="36"/><path d="M70 40v21h14M44 25a14 14 0 0 1 19-10M96 25a14 14 0 0 0-19-10"/></g><path stroke-width="5" d="M22 60H8M27 41l-12-7M27 79l-12 7M118 60h14M113 41l12-7M113 79l12 7"/>', "sign wide"),
  };
  const SPINNER = svg("0 0 100 100", Array.from({ length: 12 }, (_, i) => `<path class="s${i}" transform="rotate(${i * 30} 50 50)" d="M50 10v14"/>`).join(""), "spin");

  function banner(text, icon) { $banner.classList.toggle("hidden", !text); if (text) $banner.innerHTML = (icon || "") + `<span>${esc(text)}</span>`; }
  function send(obj) { if (ws && ws.readyState === 1) { ws.send(JSON.stringify(obj)); return true; } return false; }

  // ------------------------------------------------------------ connection
  function connect() {
    if (dead) return;
    if (!room) { renderCode(); return; }
    const url = RELAY
      ? RELAY.replace(/^https:/, "wss:") + "/ws?r=" + encodeURIComponent(room)
      : location.protocol === "https:"
        ? "wss://" + location.host + "/ws?r=" + encodeURIComponent(room)
        : "ws://" + location.hostname + ":" + (parseInt(location.port || "80", 10) + 1) + "/";
    try { ws = new WebSocket(url); } catch (e) { scheduleRetry(); return; }
    ws.onopen = () => { retry = 0; banner(""); send({ t: "hello", room, device, token: get("pl_tok_" + room) }); };
    ws.onmessage = (ev) => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } onMessage(m); };
    ws.onclose = () => { ws = null; if (!dead) { banner(T("reconnecting")); scheduleRetry(); } };
    ws.onerror = () => {};
  }
  function scheduleRetry() { retry = Math.min(retry + 1, 6); setTimeout(connect, [0, 500, 1000, 2000, 3000, 4000, 5000][retry]); }
  setInterval(() => send({ t: "ping" }), 15000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !ws && !dead) connect(); });

  function onMessage(m) {
    switch (m.t) {
      case "retry": // relay: the TV is away for a moment or just came back -> reconnect now
        if (ws) { const old = ws; ws = null; old.onclose = null; try { old.close(); } catch (e) {} }
        banner(T("reconnecting")); retry = 0; setTimeout(connect, 700);
        break;
      case "welcome":
        welcome = m;
        if (m.state === "LOBBY") renderJoin(); else if (!pid) fatal(m.state === "CONFIG" ? "e_lobby_closed" : "e_game_started", m.state === "CONFIG");
        break;
      case "joined":
        pid = m.pid; set("pl_tok_" + room, m.token); break;
      case "state":
        if (snap && m.seq < snap.seq) return; // stale
        snap = m; render(); break;
      case "locked":
        if (snap && snap.state === "QUESTION_OPEN") { snap.locked_count = m.count; const el = document.getElementById("lockcount"); if (el) el.textContent = T("locked_wait", { n: m.count, m: m.of }); }
        break;
      case "ack":
        if (m.ref === "lock") { if (m.ok || m.error === "already_locked") { pendingCid = ""; if (navigator.vibrate) navigator.vibrate(40); if (snap && snap.me && !snap.me.locked) { snap.me.locked = true; snap.me.answer = selected.slice(); render(); } } else if (m.error === "closed" || m.error === "paused") pendingCid = ""; }
        if (m.ref === "profile" && !m.ok) toast("e_" + m.error);
        break;
      case "kicked": del("pl_tok_" + room); fatal("e_kicked"); dead = true; break;
      case "session_moved": dead = true; fatal("e_session_moved"); break;
      case "error":
        if (m.ref === "join") {
          if (m.error === "bad_token") del("pl_tok_" + room);
          if (["room_full", "game_started", "kicked", "lobby_closed"].includes(m.error)) fatal("e_" + m.error, m.error === "lobby_closed");
          else { toast("e_" + m.error); const b = document.getElementById("joinbtn"); if (b) b.disabled = false; }
        } else if (m.error === "no_room") { dead = true; fatal("e_no_room"); }
        break;
    }
  }

  // ------------------------------------------------------------ screens
  // Draws a screen. The same screen is touched only when something in it changed; only a new screen moves in.
  function view(html, name) {
    const fresh = lastScreen !== name;
    if (!fresh && html === lastHtml) return false;
    $app.innerHTML = html;
    if (fresh) { $app.classList.remove("enter"); void $app.offsetWidth; $app.classList.add("enter"); document.body.dataset.screen = name.split("-")[0]; window.scrollTo(0, 0); }
    lastScreen = name; lastHtml = html;
    return true;
  }
  const kicker = () => `<p class="kicker">${esc(T("q_of", { n: snap.index + 1, m: snap.total }))}</p>`;
  const standing = (row) => esc(T("your_rank", { r: row.rank || "–" })) + " · " + esc(T("score", { s: (snap.me || row).score || 0 }));
  function toast(key) {
    const el = document.createElement("div"); el.className = "toast"; el.textContent = T(key) === key ? T("e_generic") : T(key);
    document.body.appendChild(el); setTimeout(() => el.remove(), 3200);
  }
  function fatal(key, canRetry) {
    $me.innerHTML = ""; banner("");
    view(`<section class="middle">${ICON.warn}<h1>${esc(T(key))}</h1>` + (canRetry ? `<button class="btn" id="again">${esc(T("retry"))}</button>` : "") + `</section>`, "fatal");
    const a = document.getElementById("again");
    if (a) a.onclick = () => { dead = false; renderConnecting(); if (ws) ws.close(); else connect(); };
  }
  function renderConnecting() { view(`<section class="middle">${SPINNER}<h1>${esc(T("connecting"))}</h1></section>`, "connecting"); }
  function renderCode() {
    view(`<section class="middle"><h1 class="huge">${esc(T("join_title"))}</h1><label class="lbl" for="code">${esc(T("room"))}</label>
      <input id="code" class="inp code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD">
      <button class="btn" id="go">${esc(T("join"))}</button></section>`, "code");
    const go = () => { const v = document.getElementById("code").value.toUpperCase().replace(/[^A-Z0-9]/g, ""); if (v.length >= 4) { room = v; history.replaceState(null, "", "?r=" + v); renderConnecting(); connect(); } };
    document.getElementById("go").onclick = go;
    document.getElementById("code").onkeydown = (e) => { if (e.key === "Enter") go(); };
  }
  // The questions exist in fewer languages than the interface: everybody else reads them in English.
  function questionLang() { const l = (welcome && welcome.locales) || ["en"]; return l.includes(lang) ? lang : l.includes("en") ? "en" : l[0]; }
  function renderJoin() {
    document.documentElement.lang = lang;
    const grid = Array.from({ length: 12 }, (_, i) => `<button class="av ${form.avatar === i ? "sel" : ""}" data-av="${i}" aria-pressed="${form.avatar === i}" aria-label="Avatar ${i + 1}">${avatar(i)}</button>`).join("");
    const names = Object.keys(PL_LANG_NAMES).map((l) => `<option value="${l}" ${l === lang ? "selected" : ""}>${esc(PL_LANG_NAMES[l])}</option>`).join("");
    view(`<section class="join"><h1>${esc(T("join_title"))}</h1>
      <label class="lbl" for="nick">${esc(T("nick"))}</label>
      <input id="nick" class="inp" maxlength="${(welcome && welcome.nick_max) || 20}" autocomplete="nickname" value="${esc(form.nick)}">
      <div class="lbl">${esc(T("avatar"))}</div><div class="avgrid">${grid}</div>
      <label class="lbl" for="loc">${esc(T("language"))}</label><select id="loc" class="inp">${names}</select>
      ${questionLang() !== lang ? `<p class="hint">${esc(T("q_english"))}</p>` : ""}
      <button class="btn" id="joinbtn">${esc(T("join"))}</button></section>`, "join");
    $app.querySelectorAll(".av").forEach((b) => b.onclick = () => { form.avatar = +b.dataset.av; $app.querySelectorAll(".av").forEach((x) => { x.classList.toggle("sel", x === b); x.setAttribute("aria-pressed", x === b); }); });
    document.getElementById("nick").oninput = (e) => form.nick = e.target.value;
    document.getElementById("loc").onchange = (e) => { lang = e.target.value; set("pl_lang", lang); renderJoin(); };
    document.getElementById("joinbtn").onclick = () => {
      const nick = form.nick.trim();
      if (!nick) { toast("e_bad_nick"); return; }
      if (form.avatar < 0) form.avatar = Math.floor(Math.random() * 12);
      set("pl_nick", nick); set("pl_avatar", String(form.avatar)); set("pl_lang", lang);
      document.getElementById("joinbtn").disabled = true;
      send({ t: "join", room, device, token: get("pl_tok_" + room), nick, avatar: form.avatar, locale: questionLang() });
    };
  }
  function meBar() {
    $me.innerHTML = snap && snap.me ? `${avatar(snap.me.avatar, "round")}<span>${esc(snap.me.nick)}</span><b>${esc(T("score", { s: snap.me.score }))}</b>` : "";
  }
  function playersList() {
    return `<ul class="rows">` + snap.players.map((p) => `<li class="${p.connected ? "" : "off"}">${avatar(p.avatar, "round")}<span class="nm">${esc(p.nick)}${p.id === pid ? ` (${esc(T("you"))})` : ""}</span>${p.ready ? `<i class="dot ok">${ICON.check}</i>` : ""}</li>`).join("") + `</ul>`;
  }
  function render() {
    if (!snap) return;
    document.documentElement.lang = lang;
    meBar();
    const paused = snap.state === "PAUSED";
    const st = paused ? snap.paused_from : snap.state;
    document.body.classList.toggle("paused", paused);
    banner(paused ? T("paused") : "", ICON.pause);
    endAt = snap.remaining_ms !== undefined && !paused ? performance.now() + snap.remaining_ms : 0;
    draw(st);
    startClock(paused);
  }
  function draw(st) {
    switch (st) {
      case "LOBBY": return renderLobby();
      case "COUNTDOWN": return renderCountdown();
      case "QUESTION_OPEN": return renderQuestion();
      case "QUESTION_CLOSED": return renderClosed();
      case "REVEAL": return renderReveal();
      case "LEADERBOARD": return renderBoard();
      case "FINAL": return renderFinal();
      default: return fatal("e_lobby_closed", true);
    }
  }
  function renderLobby() {
    if (!snap.me) { if (welcome) renderJoin(); return; }
    const [head, rest] = T("waiting_host").split(/(?<=!)\s+/);
    if (view(`<section class="center"><div class="oval">${avatar(snap.me.avatar)}</div><h1>${esc(head)}</h1><p class="msg">${esc(rest || "")}</p>
      <button class="switch ${snap.me.ready ? "on" : ""}" id="ready" aria-pressed="${!!snap.me.ready}"><i></i><span>${esc(T(snap.me.ready ? "ready" : "not_ready"))}</span></button></section>
      <section><h2>${esc(T("players"))} ${snap.players.length}/${snap.max_players}</h2>${playersList()}</section>`, "lobby"))
      document.getElementById("ready").onclick = () => send({ t: "ready", ready: !snap.me.ready });
  }
  function renderCountdown() {
    selected = []; pendingCid = "";
    view(`<section class="middle">${kicker()}<h1 class="huge">${esc(T("get_ready"))}</h1><div class="count"><span id="cd"></span></div></section>`, "countdown-" + snap.index);
  }
  function qHead(q) {
    return `${kicker()}<div class="timer" role="timer"><div class="bar" id="bar"></div></div><p class="kind">${esc(T("t_" + q.type))}</p>
      <h1 class="q ${q.question.length > 90 ? "long" : ""}">${esc(q.question)}</h1>${mediaHtml(q)}`;
  }
  function mediaHtml(q, small) {
    if (!q.media || q.media.kind !== "image" || !/^\/m\/[A-Za-z0-9_-]+\.(png|jpg|webp)$/.test(q.media.url)) return "";
    return `<div class="qimg${small ? " small" : ""}"><img src="${esc(RELAY + q.media.url)}" alt="" width="${+q.media.w || 4}" height="${+q.media.h || 3}" decoding="async"></div>`;
  }
  function renderQuestion() {
    const q = snap.question; if (!q) return;
    if (q.id !== lastQid) { lastQid = q.id; selected = []; pendingCid = ""; }
    if (snap.me.locked) {
      view(`<section class="center">${qHead(q)}<div class="locked"><i class="dot ok big">${ICON.check}</i><div><h2>${esc(T("locked"))}</h2>
        <p id="lockcount">${esc(T("locked_wait", { n: snap.locked_count || 0, m: snap.players.filter((p) => p.connected).length }))}</p></div></div>
        <ul class="answers">${answersHtml(q, snap.me.answer, null, true)}</ul></section>`, "locked-" + q.id);
      return;
    }
    if (!view(`<section class="center">${qHead(q)}<ul class="answers" role="${q.type === "multiple" ? "group" : "radiogroup"}">${answersHtml(q, selected, null, false)}</ul>
      <button class="btn lock" id="lock" disabled>${esc(T("lock"))}</button><p class="hint">${esc(T("lock_hint"))}</p></section>`, "q-" + q.id)) return;
    $app.querySelectorAll(".ans").forEach((b) => b.onclick = () => {
      const id = b.dataset.id;
      if (q.type === "multiple") selected = selected.includes(id) ? selected.filter((x) => x !== id) : selected.concat([id]);
      else selected = [id];
      $app.querySelectorAll(".ans").forEach((x) => { const on = selected.includes(x.dataset.id); x.classList.toggle("sel", on); x.setAttribute("aria-checked", on); });
      document.getElementById("lock").disabled = !selected.length;
    });
    document.getElementById("lock").onclick = () => {
      if (!selected.length) return;
      if (!pendingCid) pendingCid = rnd(8);
      send({ t: "lock", cid: pendingCid, answers: selected });
    };
  }
  function answersHtml(q, mine, correct, disabled) {
    return q.answers.map((a, i) => {
      const isMine = (mine || []).includes(a.id);
      let cls = "ans m" + i + (isMine && !correct ? " sel" : ""), tail = isMine && !correct ? `<i class="dot ok">${ICON.check}</i>` : "";
      if (correct && correct.includes(a.id)) { cls += " right"; tail = `<i class="dot ok">${ICON.check}</i>`; }
      else if (correct && isMine) { cls += " miss"; tail = `<i class="dot no">${ICON.cross}</i>`; }
      else if (correct) cls += " dim";
      return `<li><button class="${cls}" data-id="${esc(a.id)}" role="${q.type === "multiple" ? "checkbox" : "radio"}" aria-checked="${isMine}" ${disabled ? "disabled" : ""}>
        <i class="mark" aria-hidden="true"></i><span>${esc(a.text)}</span>${tail}</button></li>`;
    }).join("");
  }
  function renderClosed() {
    const locked = snap.me && snap.me.locked;
    view(`<section class="middle">${locked ? `<i class="dot ok huge-dot">${ICON.check}</i>` : ICON.alarm}<h1 class="huge">${esc(T(locked ? "locked" : "time_up"))}</h1></section>`, "closed-" + snap.index);
  }
  function myRow() { return (snap.board || []).find((r) => r.id === pid); }
  function renderReveal() {
    const q = snap.question, r = snap.result || {}, me = snap.me || {}, row = myRow() || {};
    const answered = (me.answer || []).length > 0;
    const good = me.gained > 0;
    const head = good ? T("correct") : (answered ? T("wrong") : T("missed"));
    if (good && lastConfetti !== "q-" + snap.index) { lastConfetti = "q-" + snap.index; setTimeout(() => confetti(40), 250); if (navigator.vibrate) navigator.vibrate([30, 40, 30]); }
    view(`<section class="center result ${good ? "win" : "lose"}"><i class="dot ${good ? "ok" : "no"} huge-dot">${good ? ICON.check : ICON.cross}</i><h1 class="huge">${esc(head)}</h1>
      ${good ? `<p class="pill ok">${esc(T("points", { p: me.gained }))}</p>` : ""}${r.fastest === pid ? `<p class="msg">${esc(T("fastest"))}</p>` : ""}
      <p class="pill">${ICON.crown}<span>${standing(row)}</span></p>
      ${q ? `<h2 class="q small">${esc(q.question)}</h2>${mediaHtml(q, true)}<ul class="answers small">${answersHtml(q, me.answer, r.correct || [], true)}</ul>` : ""}
      ${snap.explanation ? `<p class="expl">${esc(snap.explanation)}</p>` : ""}</section>`, "reveal-" + snap.index);
  }
  function boardHtml(rows) {
    return `<ol class="rows board">` + rows.map((r) => {
      const d = snap.index > 0 ? r.prev_rank - r.rank : 0;
      return `<li class="${r.id === pid ? "mine" : ""}"><span class="rk">${r.rank}</span>${avatar(r.avatar, "round")}<span class="nm">${esc(r.nick)}</span>
        ${d ? `<i class="${d > 0 ? "up" : "down"}"></i>` : ""}<b>${r.score}</b></li>`;
    }).join("") + `</ol>`;
  }
  function renderBoard() {
    const row = myRow() || {};
    view(`<section class="center"><h1 class="huge">${esc(T("leaderboard"))}</h1><p class="msg">${esc(T("your_rank", { r: row.rank || "–" }))}</p><div class="frame">${boardHtml(snap.board || [])}</div></section>`, "board-" + snap.index);
  }
  function renderFinal() {
    const rows = snap.board || [], row = myRow() || {};
    const pod = (i) => rows[i] ? `<div class="pod p${i + 1}">${i ? "" : ICON.crown}<strong>${rows[i].rank}</strong>${avatar(rows[i].avatar)}<b>${esc(rows[i].nick)}</b><span>${esc(T("score", { s: rows[i].score }))}</span></div>` : "";
    if (view(`<section class="center"><h1>${esc(T("final"))}</h1><div class="podium">${pod(1)}${pod(0)}${pod(2)}</div>
      <p class="msg">${standing(row)} · ${esc(T("stats", { c: row.correct || 0 }))}</p>
      ${boardHtml(rows)}<p class="hint">${esc(T("play_again"))}</p></section>`, "final") && lastConfetti !== "final") { lastConfetti = "final"; confetti(120); }
  }
  let lastConfetti = "";
  function confetti(n) {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = document.createElement("div"); box.className = "confetti";
    const cols = ["#35c4ff", "#b01cff", "#ff2fa8", "#ffffff"];
    for (let i = 0; i < n; i++) {
      const p = document.createElement("i");
      p.style.left = (Math.random() * 100) + "vw"; p.style.background = cols[i % cols.length];
      p.style.animationDuration = (2.2 + Math.random() * 1.8) + "s"; p.style.animationDelay = (Math.random() * 0.6) + "s";
      p.style.setProperty("--dx", ((Math.random() - 0.5) * 120) + "px"); p.style.setProperty("--r", ((Math.random() - 0.5) * 1080) + "deg");
      box.appendChild(p);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 4800);
  }

  // ------------------------------------------------------------ clock (display only; the TV decides)
  function startClock(paused) {
    clearTimeout(cdTimer);
    const bar = document.getElementById("bar"), left = snap.remaining_ms || 0, total = snap.duration_ms || left || 1;
    if (bar) { // the browser moves the bar by itself, no script per frame
      bar.style.transition = "none"; bar.style.transform = `translateX(${-100 + 100 * left / total}%)`;
      if (!paused && left > 0) { void bar.offsetWidth; bar.style.transition = `transform ${left}ms linear`; bar.style.transform = "translateX(-100%)"; }
    }
    if (endAt) tick();
  }
  function tick() {
    const left = endAt - performance.now(), bar = document.getElementById("bar"), cd = document.getElementById("cd");
    if (bar) bar.classList.toggle("low", left < 5000);
    if (cd) cd.textContent = String(Math.max(1, Math.ceil(left / 1000)));
    if (left > 0) cdTimer = setTimeout(tick, (left % 1000) + 5);
  }

  document.documentElement.lang = lang;
  if (room) renderConnecting();
  connect();
})();
