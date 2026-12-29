// Phone UI texts. Question content comes from the server in the player's own language.
"use strict";
const PL_LANG_NAMES = { en: "English", hr: "Hrvatski", de: "Deutsch", es: "Español", fr: "Français", it: "Italiano",
  pt: "Português", ja: "日本語", zh: "中文", ko: "한국어", ar: "العربية", he: "עברית", hi: "हिन्दी", tr: "Türkçe", pl: "Polski" };
const PL_RTL = ["ar", "he", "fa", "ur"];
const PL_T = {
  en: {
    connecting: "Connecting to the TV…", join_title: "Join the game", nick: "Your nickname", avatar: "Pick your avatar",
    language: "Your language", join: "Join", waiting_host: "You're in! Waiting for the host to start…",
    players: "Players", ready: "I'm ready", not_ready: "Not ready", you: "you", get_ready: "Get ready!",
    q_of: "Question {n} of {m}", t_single: "One answer", t_multiple: "Select all correct answers", t_true_false: "True or false",
    lock: "LOCK ANSWER", lock_hint: "After locking you can't change your answer.", pick_first: "Pick an answer first",
    locked: "Locked in!", locked_wait: "Waiting for the others… {n}/{m}", time_up: "Time's up!",
    correct: "Correct!", wrong: "Not this time", missed: "No answer", points: "+{p} points", fastest: "Fastest correct answer!",
    your_rank: "You are #{r}", leaderboard: "Leaderboard", final: "Final results", winner: "Winner", play_again: "Look at the TV — the host can start a new game.",
    paused: "Paused by the host", reconnecting: "Connection lost. Reconnecting…", score: "{s} pts",
    e_room_full: "The room is full (10 players).", e_game_started: "The game has already started.", e_kicked: "The host removed you from this game.",
    e_session_moved: "This game continues in another tab or window.", e_no_room: "Room not found. Scan the QR code on the TV again.",
    e_nick_taken: "This nickname is taken.", e_bad_nick: "Please enter a nickname.", e_bad_locale: "This language isn't available for this game.",
    e_lobby_closed: "The host hasn't opened the lobby yet.", e_generic: "Something went wrong. Try again.", e_bad_token: "Please scan the QR code again.",
    retry: "Try again", stats: "{c} correct answers",
  },
  hr: {
    connecting: "Spajanje s televizorom…", join_title: "Uključi se u igru", nick: "Tvoj nadimak", avatar: "Odaberi avatar",
    language: "Tvoj jezik", join: "Pridruži se", waiting_host: "Unutra si! Čekamo da domaćin pokrene igru…",
    players: "Igrači", ready: "Spreman sam", not_ready: "Nisam spreman", you: "ti", get_ready: "Pripremi se!",
    q_of: "Pitanje {n} od {m}", t_single: "Jedan odgovor", t_multiple: "Odaberi sve točne odgovore", t_true_false: "Točno ili netočno",
    lock: "ZAKLJUČAJ ODGOVOR", lock_hint: "Nakon zaključavanja odgovor više nije moguće promijeniti.", pick_first: "Prvo odaberi odgovor",
    locked: "Zaključano!", locked_wait: "Čekamo ostale… {n}/{m}", time_up: "Vrijeme je isteklo!",
    correct: "Točno!", wrong: "Ovaj put ne", missed: "Bez odgovora", points: "+{p} bodova", fastest: "Najbrži točan odgovor!",
    your_rank: "Ti si #{r}", leaderboard: "Poredak", final: "Konačni rezultati", winner: "Pobjednik", play_again: "Pogledaj TV — domaćin može pokrenuti novu igru.",
    paused: "Domaćin je pauzirao igru", reconnecting: "Veza je prekinuta. Ponovno spajanje…", score: "{s} bod.",
    e_room_full: "Soba je puna (10 igrača).", e_game_started: "Igra je već počela.", e_kicked: "Domaćin te uklonio iz ove igre.",
    e_session_moved: "Igra se nastavlja u drugoj kartici ili prozoru.", e_no_room: "Soba nije pronađena. Ponovno skeniraj QR kod s televizora.",
    e_nick_taken: "Taj je nadimak zauzet.", e_bad_nick: "Upiši nadimak.", e_bad_locale: "Taj jezik nije dostupan za ovu igru.",
    e_lobby_closed: "Domaćin još nije otvorio predvorje.", e_generic: "Nešto nije u redu. Pokušaj ponovno.", e_bad_token: "Ponovno skeniraj QR kod.",
    retry: "Pokušaj ponovno", stats: "Točnih odgovora: {c}",
  },
  de: {
    connecting: "Verbindung zum Fernseher…", join_title: "Mitspielen", nick: "Dein Spitzname", avatar: "Wähle deinen Avatar",
    language: "Deine Sprache", join: "Beitreten", waiting_host: "Du bist dabei! Warte, bis der Gastgeber startet…",
    players: "Spieler", ready: "Ich bin bereit", not_ready: "Nicht bereit", you: "du", get_ready: "Mach dich bereit!",
    q_of: "Frage {n} von {m}", t_single: "Eine Antwort", t_multiple: "Wähle alle richtigen Antworten", t_true_false: "Richtig oder falsch",
    lock: "ANTWORT FESTLEGEN", lock_hint: "Nach dem Festlegen kannst du die Antwort nicht mehr ändern.", pick_first: "Wähle zuerst eine Antwort",
    locked: "Festgelegt!", locked_wait: "Warte auf die anderen… {n}/{m}", time_up: "Zeit abgelaufen!",
    correct: "Richtig!", wrong: "Diesmal nicht", missed: "Keine Antwort", points: "+{p} Punkte", fastest: "Schnellste richtige Antwort!",
    your_rank: "Du bist #{r}", leaderboard: "Rangliste", final: "Endergebnis", winner: "Sieger", play_again: "Schau auf den Fernseher – der Gastgeber kann ein neues Spiel starten.",
    paused: "Vom Gastgeber pausiert", reconnecting: "Verbindung verloren. Verbinde neu…", score: "{s} P.",
    e_room_full: "Der Raum ist voll (10 Spieler).", e_game_started: "Das Spiel hat schon begonnen.", e_kicked: "Der Gastgeber hat dich aus diesem Spiel entfernt.",
    e_session_moved: "Das Spiel läuft in einem anderen Tab oder Fenster weiter.", e_no_room: "Raum nicht gefunden. Scanne den QR-Code am Fernseher erneut.",
    e_nick_taken: "Dieser Spitzname ist vergeben.", e_bad_nick: "Bitte gib einen Spitznamen ein.", e_bad_locale: "Diese Sprache ist für dieses Spiel nicht verfügbar.",
    e_lobby_closed: "Der Gastgeber hat die Lobby noch nicht geöffnet.", e_generic: "Etwas ist schiefgelaufen. Versuch es noch einmal.", e_bad_token: "Bitte scanne den QR-Code erneut.",
    retry: "Erneut versuchen", stats: "{c} richtige Antworten",
  },
};
function plUiLang(locale) { return PL_T[locale] ? locale : (PL_T[(locale || "").split("-")[0]] ? locale.split("-")[0] : "en"); }
function t(locale, key, vars) {
  let s = (PL_T[plUiLang(locale)] || PL_T.en)[key] || PL_T.en[key] || key;
  if (vars) for (const k in vars) s = s.replace("{" + k + "}", String(vars[k]));
  return s;
}
