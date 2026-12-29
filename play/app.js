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
  let lang = get("pl_lang") || (navigator.language || "en").split("-")[0];
  let selected = [], pendingCid = "", lastQid = "", endAt = 0, durMs = 0, rafOn = false, lastScreen = "";
  let form = { nick: get("pl_nick"), avatar: parseInt(get("pl_avatar") || "-1", 10), locale: "" };

  const T = (k, v) => t(lang, k, v);
  // Interface language: the chosen question language when the phone page speaks it, otherwise the phone's own language.
  const NAV = (navigator.language || "en").split("-")[0];
  function uiFor(l) { return (PL_T[l] && l !== "en") ? l : (PL_T[NAV] ? NAV : l); }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MARKS = [{ l: "A", i: "▲", c: "m0" }, { l: "B", i: "◆", c: "m1" }, { l: "C", i: "●", c: "m2" }, { l: "D", i: "■", c: "m3" }, { l: "E", i: "★", c: "m4" }];

  function setDir(locale) {
    const base = (locale || "en").split("-")[0];
    document.documentElement.lang = locale || "en";
    document.documentElement.dir = PL_RTL.includes(base) ? "rtl" : "ltr";
  }
  function banner(text) { if (!text) { $banner.classList.add("hidden"); return; } $banner.textContent = text; $banner.classList.remove("hidden"); }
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
  function view(html, name) { if (lastScreen !== name || name === "dyn") $app.innerHTML = html; lastScreen = name; }
  function toast(key) {
    const el = document.createElement("div"); el.className = "toast"; el.textContent = T(key) === key ? T("e_generic") : T(key);
    document.body.appendChild(el); setTimeout(() => el.remove(), 3200);
  }
  function fatal(key, canRetry) {
    lastScreen = "";
    view(`<section class="card center"><div class="big-ico">!</div><p class="msg">${esc(T(key))}</p>` +
      (canRetry ? `<button class="btn" id="again">${esc(T("retry"))}</button>` : "") + `</section>`, "fatal");
    const a = document.getElementById("again"); if (a) a.onclick = () => { dead = false; lastScreen = ""; if (ws) ws.close(); else connect(); };
  }
  function renderCode() {
    view(`<section class="card"><h1>${esc(T("join_title"))}</h1><label class="lbl" for="code">Code</label>
      <input id="code" class="inp code" maxlength="6" autocomplete="off" autocapitalize="characters" inputmode="text" placeholder="ABCD">
      <button class="btn" id="go">${esc(T("join"))}</button></section>`, "code");
    document.getElementById("go").onclick = () => { const v = document.getElementById("code").value.toUpperCase().replace(/[^A-Z0-9]/g, ""); if (v.length >= 4) { room = v; history.replaceState(null, "", "?r=" + v); connect(); } };
  }
  function renderJoin() {
    const locs = (welcome && welcome.locales) || ["en"];
    if (!form.locale) form.locale = locs.includes(get("pl_locale")) ? get("pl_locale") : (locs.includes(lang) ? lang : locs[0]);
    lang = uiFor(form.locale); setDir(lang);
    let av = "";
    for (let i = 0; i < 12; i++) av += `<button class="av ${form.avatar === i ? "sel" : ""}" data-av="${i}" aria-pressed="${form.avatar === i}" aria-label="Avatar ${i + 1}">${plAvatarSVG(i, 52)}</button>`;
    let lo = locs.map((l) => `<option value="${esc(l)}" ${l === form.locale ? "selected" : ""}>${esc(PL_LANG_NAMES[l] || l)}</option>`).join("");
    lastScreen = "";
    view(`<section class="card"><h1>${esc(T("join_title"))}</h1>
      <label class="lbl" for="nick">${esc(T("nick"))}</label>
      <input id="nick" class="inp" maxlength="${(welcome && welcome.nick_max) || 20}" autocomplete="nickname" value="${esc(form.nick)}">
      <div class="lbl">${esc(T("avatar"))}</div><div class="avgrid">${av}</div>
      <label class="lbl" for="loc">${esc(T("language"))}</label><select id="loc" class="inp">${lo}</select>
      <button class="btn" id="joinbtn">${esc(T("join"))}</button></section>`, "join");
    $app.querySelectorAll(".av").forEach((b) => b.onclick = () => { form.avatar = +b.dataset.av; $app.querySelectorAll(".av").forEach((x) => { x.classList.toggle("sel", x === b); x.setAttribute("aria-pressed", x === b); }); });
    document.getElementById("nick").oninput = (e) => form.nick = e.target.value;
    document.getElementById("loc").onchange = (e) => { form.locale = e.target.value; renderJoin(); };
    document.getElementById("joinbtn").onclick = () => {
      const nick = form.nick.trim();
      if (!nick) { toast("e_bad_nick"); return; }
      if (form.avatar < 0) form.avatar = Math.floor(Math.random() * 12);
      set("pl_nick", nick); set("pl_avatar", String(form.avatar)); set("pl_locale", form.locale); set("pl_lang", form.locale);
      document.getElementById("joinbtn").disabled = true;
      send({ t: "join", room, device, token: get("pl_tok_" + room), nick, avatar: form.avatar, locale: form.locale });
    };
  }
  function meBar() {
    if (!snap || !snap.me) { $me.innerHTML = ""; return; }
    $me.innerHTML = `${plAvatarSVG(snap.me.avatar, 28)}<span>${esc(snap.me.nick)}</span><b>${esc(T("score", { s: snap.me.score }))}</b>`;
  }
  function playersList() {
    return `<ul class="plist">` + snap.players.map((p) => `<li class="${p.connected ? "" : "off"}">${plAvatarSVG(p.avatar, 34)}<span>${esc(p.nick)}${p.id === pid ? ` <em>(${esc(T("you"))})</em>` : ""}</span>${p.ready ? '<i class="ok" aria-label="ready">✓</i>' : ""}</li>`).join("") + `</ul>`;
  }
  function render() {
    if (!snap) return;
    if (snap.me) { lang = uiFor(snap.me.locale); setDir(lang); }
    meBar();
    const st = snap.state === "PAUSED" ? snap.paused_from : snap.state;
    banner(snap.state === "PAUSED" ? T("paused") : "");
    if (snap.remaining_ms !== undefined && snap.state !== "PAUSED") { endAt = performance.now() + snap.remaining_ms; durMs = snap.duration_ms || 3000; startTimer(); }
    else if (snap.state === "PAUSED") { endAt = 0; }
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
    view(`<section class="card center"><div class="hero-av">${plAvatarSVG(snap.me.avatar, 96)}</div><p class="msg">${esc(T("waiting_host"))}</p>
      <button class="btn ${snap.me.ready ? "ghost" : ""}" id="ready">${esc(snap.me.ready ? T("not_ready") : T("ready"))}</button></section>
      <section class="card"><h2>${esc(T("players"))} <small>${snap.players.length}/${snap.max_players}</small></h2>${playersList()}</section>`, "dyn");
    document.getElementById("ready").onclick = () => send({ t: "ready", ready: !snap.me.ready });
  }
  function renderCountdown() {
    selected = []; pendingCid = "";
    view(`<section class="card center"><p class="kicker">${esc(T("q_of", { n: snap.index + 1, m: snap.total }))}</p><h1 class="huge">${esc(T("get_ready"))}</h1><div class="count" id="cd"></div></section>`, "countdown");
  }
  function qHead(q) {
    return `<p class="kicker">${esc(T("q_of", { n: snap.index + 1, m: snap.total }))}</p>
      <div class="timer" role="timer"><div class="bar" id="bar"></div></div>
      <span class="badge type-${q.type}">${esc(T("t_" + q.type))}</span><h1 class="q" dir="auto">${esc(q.question)}</h1>${mediaHtml(q)}`;
  }
  function mediaHtml(q, small) {
    if (!q.media || q.media.kind !== "image" || !/^\/m\/[A-Za-z0-9_-]+\.(png|jpg|webp)$/.test(q.media.url)) return "";
    return `<div class="qimg${small ? " small" : ""}"><img src="${esc(RELAY + q.media.url)}" alt="${esc(q.media.alt || "")}" width="${+q.media.w || 4}" height="${+q.media.h || 3}" decoding="async"></div>`;
  }
  function renderQuestion() {
    const q = snap.question; if (!q) return;
    if (q.id !== lastQid) { lastQid = q.id; selected = []; pendingCid = ""; lastScreen = ""; }
    if (snap.me.locked) {
      view(`<section class="card center">${qHead(q)}<div class="big-ico ok">✓</div><h2>${esc(T("locked"))}</h2>
        <p class="msg" id="lockcount">${esc(T("locked_wait", { n: snap.locked_count || 0, m: snap.players.filter((p) => p.connected).length }))}</p>
        <ul class="answers small">${answersHtml(q, snap.me.answer, null, true)}</ul></section>`, "dyn");
      return;
    }
    view(`<section class="card">${qHead(q)}<ul class="answers" role="${q.type === "multiple" ? "group" : "radiogroup"}">${answersHtml(q, selected, null, false)}</ul>
      <button class="btn lock" id="lock">${esc(T("lock"))}</button><p class="hint">${esc(T("lock_hint"))}</p></section>`, "q-" + q.id);
    $app.querySelectorAll(".ans").forEach((b) => b.onclick = () => {
      const id = b.dataset.id;
      if (q.type === "multiple") selected = selected.includes(id) ? selected.filter((x) => x !== id) : selected.concat([id]);
      else selected = [id];
      $app.querySelectorAll(".ans").forEach((x) => { const on = selected.includes(x.dataset.id); x.classList.toggle("sel", on); x.setAttribute("aria-checked", on); });
    });
    document.getElementById("lock").onclick = () => {
      if (!selected.length) { toast("pick_first"); return; }
      if (!pendingCid) pendingCid = rnd(8);
      send({ t: "lock", cid: pendingCid, answers: selected });
    };
  }
  function answersHtml(q, mine, correct, disabled) {
    return q.answers.map((a, i) => {
      const mk = MARKS[i] || MARKS[0];
      const isMine = (mine || []).includes(a.id);
      let cls = "ans " + mk.c + (isMine ? " sel" : "");
      let tail = "";
      if (correct) { if (correct.includes(a.id)) { cls += " right"; tail = '<i class="res">✓</i>'; } else if (isMine) { cls += " wrongpick"; tail = '<i class="res">✗</i>'; } else cls += " dim"; }
      return `<li><button class="${cls}" data-id="${esc(a.id)}" role="${q.type === "multiple" ? "checkbox" : "radio"}" aria-checked="${isMine}" ${disabled ? "disabled" : ""}>
        <span class="mk"><b>${mk.l}</b><i>${mk.i}</i></span><span class="tx" dir="auto">${esc(a.text)}</span>${isMine && !correct ? '<i class="chk">✓</i>' : ""}${tail}</button></li>`;
    }).join("");
  }
  function renderClosed() {
    view(`<section class="card center"><div class="big-ico">⏱</div><h1 class="huge">${esc(snap.me && snap.me.locked ? T("locked") : T("time_up"))}</h1></section>`, "closed");
  }
  function myRow() { return (snap.board || []).find((r) => r.id === pid); }
  function renderReveal() {
    const q = snap.question, r = snap.result || {}, me = snap.me || {}, row = myRow() || {};
    const answered = (me.answer || []).length > 0;
    const good = me.gained > 0;
    const head = good ? T("correct") : (answered ? T("wrong") : T("missed"));
    if (good && lastConfetti !== "q-" + snap.index) { lastConfetti = "q-" + snap.index; setTimeout(() => confetti(40), 250); if (navigator.vibrate) navigator.vibrate([30, 40, 30]); }
    view(`<section class="card center ${good ? "win" : "lose"}"><div class="big-ico ${good ? "ok" : "no"}">${good ? "✓" : "✗"}</div><h1 class="huge">${esc(head)}</h1>
      ${good ? `<p class="pts">${esc(T("points", { p: me.gained }))}</p>` : ""}${r.fastest === pid ? `<p class="fast">⚡ ${esc(T("fastest"))}</p>` : ""}
      <p class="msg">${esc(T("your_rank", { r: row.rank || "–" }))} · ${esc(T("score", { s: me.score }))}</p></section>
      ${q ? `<section class="card"><h2 class="q small" dir="auto">${esc(q.question)}</h2>${mediaHtml(q, true)}<ul class="answers small">${answersHtml(q, me.answer, r.correct || [], true)}</ul>
      ${snap.explanation ? `<p class="expl" dir="auto">${esc(snap.explanation)}</p>` : ""}</section>` : ""}`, "dyn");
  }
  function boardHtml(rows, n) {
    return `<ol class="board">` + rows.slice(0, n).map((r) => {
      const d = r.prev_rank - r.rank;
      return `<li class="${r.id === pid ? "mine" : ""}"><span class="rk">${r.rank}</span>${plAvatarSVG(r.avatar, 34)}<span class="nm">${esc(r.nick)}</span>
        ${d > 0 ? '<i class="up">▲</i>' : d < 0 ? '<i class="down">▼</i>' : ""}<b>${r.score}</b></li>`;
    }).join("") + `</ol>`;
  }
  function renderBoard() {
    const row = myRow() || {};
    view(`<section class="card"><h2>${esc(T("leaderboard"))}</h2><p class="msg">${esc(T("your_rank", { r: row.rank || "–" }))}</p>${boardHtml(snap.board || [], 10)}</section>`, "dyn");
  }
  function renderFinal() {
    const rows = snap.board || [], row = myRow() || {};
    const crown = '<svg class="crown" viewBox="0 0 44 26" aria-hidden="true"><path d="M2 24 L2 7 L12 15 L22 1 L32 15 L42 7 L42 24Z" fill="#ffc94a" stroke="#fff1c2" stroke-width="2" stroke-linejoin="round"/></svg>';
    const podium = rows.slice(0, 3).map((r, i) => `<div class="pod p${i + 1}">${i === 0 ? crown : ""}${plAvatarSVG(r.avatar, i === 0 ? 72 : 56)}<b>${esc(r.nick)}</b><span>${r.score}</span><div class="step">${r.rank}</div></div>`);
    const order = [podium[1] || "", podium[0] || "", podium[2] || ""].join("");
    view(`<section class="card center"><h1>${esc(T("final"))}</h1><div class="podium">${order}</div>
      <p class="msg">${esc(T("your_rank", { r: row.rank || "–" }))} · ${esc(T("score", { s: row.score || 0 }))} · ${esc(T("stats", { c: row.correct || 0 }))}</p>
      ${boardHtml(rows, 10)}<p class="hint">${esc(T("play_again"))}</p></section>`, "final");
    if (lastConfetti !== "final-" + snap.seq) { lastConfetti = "final-" + snap.seq; confetti(140); }
  }
  let lastConfetti = "";
  function confetti(n) {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = document.createElement("div"); box.className = "confetti";
    const cols = ["#ffc94a", "#b44cff", "#3d5bff", "#ff4fd8", "#2fd38a"];
    for (let i = 0; i < n; i++) {
      const p = document.createElement("i");
      p.style.left = (Math.random() * 100) + "vw"; p.style.background = cols[i % cols.length];
      p.style.animationDuration = (2.2 + Math.random() * 1.8) + "s"; p.style.animationDelay = (Math.random() * 0.6) + "s";
      p.style.setProperty("--dx", ((Math.random() - 0.5) * 120) + "px"); p.style.setProperty("--r", ((Math.random() - 0.5) * 1080) + "deg");
      box.appendChild(p);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 4800);
  }

  // ------------------------------------------------------------ timer (display only; the TV decides)
  function startTimer() { if (rafOn) return; rafOn = true; requestAnimationFrame(tick); }
  function tick() {
    const bar = document.getElementById("bar"), cd = document.getElementById("cd");
    const left = Math.max(0, endAt - performance.now());
    if (bar && durMs) { bar.style.width = (100 * left / durMs).toFixed(2) + "%"; bar.classList.toggle("low", left < 5000); }
    if (cd) cd.textContent = endAt ? String(Math.ceil(left / 1000)) : "";
    if (endAt && left > 0) requestAnimationFrame(tick); else rafOn = false;
  }

  setDir(lang);
  $app.innerHTML = `<section class="card center"><div class="spin"></div><p class="msg">${esc(T("connecting"))}</p></section>`;
  connect();
})();
