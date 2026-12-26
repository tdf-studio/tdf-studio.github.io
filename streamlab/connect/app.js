"use strict";
// TDF Quick Connect phone page. The key arrives in the URL fragment, which browsers never send over the
// network. The access data is encrypted with AES-256-GCM before it leaves the phone.
(() => {
  const TEXT = {
    hr: { intro: "Zalijepi cijeli e-mail svog IPTV pružatelja ili upiši podatke ručno.", email: "E-mail pružatelja",
      manual: "Ručni unos", server: "Poslužitelj", user: "Korisničko ime", pass: "Lozinka", send: "Pošalji na TV",
      compare: "Usporedi ovaj kod s kodom na TV-u i potvrdi na TV-u.", empty: "Zalijepi e-mail ili upiši podatke.",
      sending: "Šaljem…", nokey: "QR kod nije potpun. Ponovno ga skeniraj.", failed: "Slanje nije uspjelo. Pokreni Quick Connect ponovno na TV-u.",
      issues: "TV nije prepoznao podatke. Provjeri e-mail i pokušaj ponovno." },
    de: { intro: "Füge die komplette E-Mail deines IPTV-Anbieters ein oder gib die Daten manuell ein.", email: "E-Mail des Anbieters",
      manual: "Manuelle Eingabe", server: "Server", user: "Benutzername", pass: "Passwort", send: "An TV senden",
      compare: "Vergleiche diesen Code mit dem Code am TV und bestätige am TV.", empty: "Füge die E-Mail ein oder gib die Daten ein.",
      sending: "Wird gesendet…", nokey: "Der QR-Code ist unvollständig. Bitte erneut scannen.", failed: "Senden fehlgeschlagen. Starte Quick Connect am TV neu.",
      issues: "Der TV hat die Daten nicht erkannt. Prüfe die E-Mail und versuche es erneut." },
    en: { intro: "Paste the complete e-mail from your IPTV provider or enter the details manually.", email: "Provider e-mail",
      manual: "Manual entry", server: "Server", user: "Username", pass: "Password", send: "Send to TV",
      compare: "Compare this code with the code on the TV and confirm on the TV.", empty: "Paste the e-mail or enter the details.",
      sending: "Sending…", nokey: "The QR code is incomplete. Please scan it again.", failed: "Sending failed. Restart Quick Connect on the TV.",
      issues: "The TV did not recognize the data. Check the e-mail and try again." },
    es: { intro: "Pega el correo completo de tu proveedor IPTV o introduce los datos a mano.", email: "Correo del proveedor",
      manual: "Introducción manual", server: "Servidor", user: "Usuario", pass: "Contraseña", send: "Enviar a la TV",
      compare: "Compara este código con el de la TV y confirma en la TV.", empty: "Pega el correo o introduce los datos.",
      sending: "Enviando…", nokey: "El código QR está incompleto. Escanéalo de nuevo.", failed: "El envío falló. Vuelve a iniciar Quick Connect en la TV.",
      issues: "La TV no reconoció los datos. Revisa el correo e inténtalo de nuevo." },
    fr: { intro: "Colle l'e-mail complet de ton fournisseur IPTV ou saisis les données à la main.", email: "E-mail du fournisseur",
      manual: "Saisie manuelle", server: "Serveur", user: "Nom d'utilisateur", pass: "Mot de passe", send: "Envoyer à la TV",
      compare: "Compare ce code avec celui de la TV et confirme sur la TV.", empty: "Colle l'e-mail ou saisis les données.",
      sending: "Envoi…", nokey: "Le code QR est incomplet. Scanne-le à nouveau.", failed: "L'envoi a échoué. Relance Quick Connect sur la TV.",
      issues: "La TV n'a pas reconnu les données. Vérifie l'e-mail et réessaie." },
    it: { intro: "Incolla l'e-mail completa del tuo provider IPTV o inserisci i dati a mano.", email: "E-mail del provider",
      manual: "Inserimento manuale", server: "Server", user: "Nome utente", pass: "Password", send: "Invia alla TV",
      compare: "Confronta questo codice con quello sulla TV e conferma sulla TV.", empty: "Incolla l'e-mail o inserisci i dati.",
      sending: "Invio…", nokey: "Il codice QR è incompleto. Scansionalo di nuovo.", failed: "Invio non riuscito. Riavvia Quick Connect sulla TV.",
      issues: "La TV non ha riconosciuto i dati. Controlla l'e-mail e riprova." },
    pt: { intro: "Cola o e-mail completo do teu fornecedor IPTV ou introduz os dados manualmente.", email: "E-mail do fornecedor",
      manual: "Introdução manual", server: "Servidor", user: "Utilizador", pass: "Palavra-passe", send: "Enviar para a TV",
      compare: "Compara este código com o da TV e confirma na TV.", empty: "Cola o e-mail ou introduz os dados.",
      sending: "A enviar…", nokey: "O código QR está incompleto. Lê-o de novo.", failed: "O envio falhou. Reinicia o Quick Connect na TV.",
      issues: "A TV não reconheceu os dados. Verifica o e-mail e tenta de novo." },
    pl: { intro: "Wklej cały e-mail od dostawcy IPTV albo wpisz dane ręcznie.", email: "E-mail dostawcy",
      manual: "Wpis ręczny", server: "Serwer", user: "Nazwa użytkownika", pass: "Hasło", send: "Wyślij do telewizora",
      compare: "Porównaj ten kod z kodem na telewizorze i potwierdź na telewizorze.", empty: "Wklej e-mail albo wpisz dane.",
      sending: "Wysyłanie…", nokey: "Kod QR jest niepełny. Zeskanuj go ponownie.", failed: "Wysyłanie nie powiodło się. Uruchom ponownie Quick Connect na telewizorze.",
      issues: "Telewizor nie rozpoznał danych. Sprawdź e-mail i spróbuj ponownie." },
    nl: { intro: "Plak de volledige e-mail van je IPTV-aanbieder of voer de gegevens handmatig in.", email: "E-mail van de aanbieder",
      manual: "Handmatig invoeren", server: "Server", user: "Gebruikersnaam", pass: "Wachtwoord", send: "Naar tv sturen",
      compare: "Vergelijk deze code met de code op de tv en bevestig op de tv.", empty: "Plak de e-mail of voer de gegevens in.",
      sending: "Verzenden…", nokey: "De QR-code is onvolledig. Scan hem opnieuw.", failed: "Verzenden mislukt. Start Quick Connect opnieuw op de tv.",
      issues: "De tv herkende de gegevens niet. Controleer de e-mail en probeer het opnieuw." },
    tr: { intro: "IPTV sağlayıcının e-postasının tamamını yapıştır veya bilgileri elle gir.", email: "Sağlayıcı e-postası",
      manual: "Elle giriş", server: "Sunucu", user: "Kullanıcı adı", pass: "Şifre", send: "TV'ye gönder",
      compare: "Bu kodu TV'deki kodla karşılaştır ve TV'de onayla.", empty: "E-postayı yapıştır veya bilgileri gir.",
      sending: "Gönderiliyor…", nokey: "QR kodu eksik. Lütfen tekrar tara.", failed: "Gönderim başarısız. TV'de Quick Connect'i yeniden başlat.",
      issues: "TV bilgileri tanımadı. E-postayı kontrol edip tekrar dene." },
    sr: { intro: "Nalepi ceo imejl svog IPTV provajdera ili ručno upiši podatke.", email: "Imejl provajdera",
      manual: "Ručni unos", server: "Server", user: "Korisničko ime", pass: "Lozinka", send: "Pošalji na TV",
      compare: "Uporedi ovaj kod sa kodom na TV-u i potvrdi na TV-u.", empty: "Nalepi imejl ili upiši podatke.",
      sending: "Šaljem…", nokey: "QR kod nije potpun. Ponovo ga skeniraj.", failed: "Slanje nije uspelo. Ponovo pokreni Quick Connect na TV-u.",
      issues: "TV nije prepoznao podatke. Proveri imejl i pokušaj ponovo." },
    bs: { intro: "Zalijepi cijeli e-mail svog IPTV provajdera ili ručno upiši podatke.", email: "E-mail provajdera",
      manual: "Ručni unos", server: "Server", user: "Korisničko ime", pass: "Lozinka", send: "Pošalji na TV",
      compare: "Uporedi ovaj kod s kodom na TV-u i potvrdi na TV-u.", empty: "Zalijepi e-mail ili upiši podatke.",
      sending: "Šaljem…", nokey: "QR kod nije potpun. Ponovo ga skeniraj.", failed: "Slanje nije uspjelo. Ponovo pokreni Quick Connect na TV-u.",
      issues: "TV nije prepoznao podatke. Provjeri e-mail i pokušaj ponovo." },
    sl: { intro: "Prilepi celotno e-pošto svojega ponudnika IPTV ali ročno vpiši podatke.", email: "E-pošta ponudnika",
      manual: "Ročni vnos", server: "Strežnik", user: "Uporabniško ime", pass: "Geslo", send: "Pošlji na TV",
      compare: "Primerjaj to kodo s kodo na TV-ju in potrdi na TV-ju.", empty: "Prilepi e-pošto ali vpiši podatke.",
      sending: "Pošiljam…", nokey: "Koda QR ni popolna. Znova jo skeniraj.", failed: "Pošiljanje ni uspelo. Znova zaženi Quick Connect na TV-ju.",
      issues: "TV ni prepoznal podatkov. Preveri e-pošto in poskusi znova." },
    ru: { intro: "Вставьте письмо IPTV-провайдера целиком или введите данные вручную.", email: "Письмо провайдера",
      manual: "Ручной ввод", server: "Сервер", user: "Имя пользователя", pass: "Пароль", send: "Отправить на ТВ",
      compare: "Сравните этот код с кодом на ТВ и подтвердите на ТВ.", empty: "Вставьте письмо или введите данные.",
      sending: "Отправка…", nokey: "QR-код неполный. Отсканируйте его снова.", failed: "Отправка не удалась. Перезапустите Quick Connect на ТВ.",
      issues: "ТВ не распознал данные. Проверьте письмо и попробуйте снова." },
  };
  const lang = (navigator.language || "en").slice(0, 2).toLowerCase();
  const t = TEXT[lang] || TEXT.en;
  document.documentElement.lang = TEXT[lang] ? lang : "en";
  document.querySelectorAll("[data-t]").forEach((node) => { node.textContent = t[node.dataset.t]; });

  const $ = (id) => document.getElementById(id);
  const status = (message) => { $("status").textContent = message; };
  const b64url = {
    decode(value) {
      const text = atob(value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4));
      return Uint8Array.from(text, (char) => char.charCodeAt(0));
    },
    encode(bytes) {
      let text = "";
      bytes.forEach((byte) => { text += String.fromCharCode(byte); });
      return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    },
  };

  // Home network: http://<TV>/q/<session>/#k=<key>. Internet: https://tdf-studio.github.io/streamlab/connect/#s=<session>&k=<key>
  // (the TV fetches the encrypted message from TDF Studio's relay). The fragment never leaves the phone.
  const RELAY = "https://ebknefmiavymroqfjcnj.supabase.co/functions/v1/streamlab-qc";
  // Android often reloads the tab when the user switches apps to copy the password. The key is removed from
  // the address bar below, so it is kept for this tab only (sessionStorage: never sent, gone when the tab closes).
  const SLOT = "tdf-qc-" + location.pathname;
  let fragment = location.hash;
  try {
    if (fragment) sessionStorage.setItem(SLOT, fragment);
    else fragment = sessionStorage.getItem(SLOT) || "";
  } catch (error) { /* private mode: only the address bar */ }
  const forget = () => { try { sessionStorage.removeItem(SLOT); } catch (error) { /* ignore */ } };
  const lanMatch = /^#k=([A-Za-z0-9_-]{43})$/.exec(fragment);
  const relayMatch = /^#s=([A-Za-z0-9_-]{22})&k=([A-Za-z0-9_-]{43})$/.exec(fragment);
  // Remove the key from the address bar and history right away.
  history.replaceState(null, "", location.pathname);
  const relay = Boolean(relayMatch);
  let key = relayMatch ? b64url.decode(relayMatch[2]) : lanMatch ? b64url.decode(lanMatch[1]) : null;
  if (!key || key.length !== 32) {
    key = null;
    status(t.nokey);
    $("send").disabled = true;
  }
  const session = relay ? relayMatch[1] : (location.pathname.split("/")[2] || "");
  const post = (body) => fetch(relay ? RELAY : `/q/${session}/send`, {
    method: "POST", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(relay ? Object.assign({ op: "send", s: session }, body) : body),
  });
  // Internet: the TV reads the data a few seconds later and reports whether it was complete.
  const verdict = async () => {
    for (let i = 0; i < 20; i++) {
      await new Promise((done) => setTimeout(done, 1500));
      try {
        const answer = await (await fetch(RELAY, { method: "POST", cache: "no-store", credentials: "omit",
          referrerPolicy: "no-referrer", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ op: "status", s: session }) })).json();
        if (answer.state === "received") return "received";
        if (answer.state === "incomplete" || answer.state === "closed" || answer.state === "expired") return answer.state;
      } catch (error) { /* keep waiting */ }
    }
    return "unknown";
  };
  const encoder = new TextEncoder();

  $("form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!key) return;
    let text = $("email").value.trim();
    const manual = [["Server", $("server").value.trim()], ["Username", $("user").value.trim()],
      ["Password", $("pass").value]].filter(([, value]) => value);
    if (manual.length) text += (text ? "\n" : "") + manual.map(([label, value]) => `${label}: ${value}`).join("\n");
    if (!text) { status(t.empty); return; }
    $("send").disabled = true;
    status(t.sending);
    try {
      const nonce = crypto.getRandomValues(new Uint8Array(12));
      const aad = encoder.encode("TDF-QC1|" + session);
      const plain = encoder.encode(JSON.stringify({ v: 1, text }));
      const sealed = TDFCrypto.gcm(key, nonce, aad).encrypt(plain);
      const response = await post({ v: 1, n: b64url.encode(nonce), c: b64url.encode(sealed) });
      if (response.status === 422) { status(t.issues); $("send").disabled = false; return; }
      if (!response.ok) throw new Error("rejected");
      if (relay) {
        status(t.sending);
        const state = await verdict();
        if (state === "incomplete") { status(t.issues); $("send").disabled = false; return; }
        if (state === "closed" || state === "expired") { forget(); throw new Error(state); }
      }
      const marker = encoder.encode("TDF-QC1-CODE|");
      const input = new Uint8Array(marker.length + key.length + sealed.length);
      input.set(marker); input.set(key, marker.length); input.set(sealed, marker.length + key.length);
      const digest = TDFCrypto.sha256(input);
      const code = (((digest[0] << 12) | (digest[1] << 4) | (digest[2] >> 4)) % 1000000).toString().padStart(6, "0");
      $("code").textContent = code.slice(0, 3) + " " + code.slice(3);
      $("result").hidden = false;
      $("form").hidden = true;
      status("");
      key = null;
      forget();
      $("email").value = ""; $("pass").value = "";
    } catch (error) {
      status(t.failed);
    }
  });
})();
