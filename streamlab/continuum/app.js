"use strict";
// StreamLab Continuum Quick Connect, the page the TV's QR code opens. One form per kind of source ("t" in the
// fragment). The key arrives in the URL fragment, which browsers never send over the network; the data is
// encrypted with AES-256-GCM before it leaves the phone and only the TV can read it.
(() => {
  const TEXT = {
    hr: {"exlist": "lista.m3u", "exfolder": "Filmovi", "email": "E-mail pružatelja", "server": "Poslužitelj", "user": "Korisničko ime", "pass": "Lozinka", "send": "Pošalji na TV", "compare": "Usporedi ovaj kod s kodom na TV-u i potvrdi na TV-u.", "sending": "Šaljem…", "nokey": "QR kod nije potpun. Ponovno ga skeniraj.", "connected": "Povezano s TV-om", "connecting": "Tražim TV…", "offline": "TV se ne javlja", "expired": "QR kod je istekao. Na TV-u otvori novi.", "optional": "opcionalno", "notreq": "Nije obavezno", "folder": "mrežna mapa", "guide": "TV vodič (XMLTV)", "paste": "Zalijepi e-mail pružatelja", "type": "Upiši podatke ručno", "missing": "Ispuni obavezna polja.", "issues": "TV nije prepoznao podatke. Provjeri ih i pokušaj ponovno.", "failed": "Slanje nije uspjelo. Na TV-u otvori novi QR kod.", "list": "Adresa liste (M3U)", "portal": "Adresa portala", "mac": "MAC adresa", "share": "Mrežna mapa", "badaddr": "Upiši ispravnu adresu.", "badmac": "Upiši ispravnu MAC adresu.", "badshare": "Upiši uređaj i mapu, npr. \\\\NAS\\Filmovi", "host": "Adresa poslužitelja"},
    en: {"exlist": "playlist.m3u", "exfolder": "Movies", "email": "Provider e-mail", "server": "Server", "user": "Username", "pass": "Password", "send": "Send to TV", "compare": "Compare this code with the code on the TV and confirm on the TV.", "sending": "Sending…", "nokey": "The QR code is incomplete. Please scan it again.", "connected": "Connected to the TV", "connecting": "Looking for the TV…", "offline": "The TV does not answer", "expired": "The QR code has expired. Open a new one on the TV.", "optional": "optional", "notreq": "Optional", "folder": "network folder", "guide": "TV guide (XMLTV)", "paste": "Paste the provider's e-mail", "type": "Enter the details manually", "missing": "Fill in the required fields.", "issues": "The TV did not recognize the details. Check them and try again.", "failed": "Sending failed. Open a new QR code on the TV.", "list": "Playlist address (M3U)", "portal": "Portal address", "mac": "MAC address", "share": "Network folder", "badaddr": "Enter a valid address.", "badmac": "Enter a valid MAC address.", "badshare": "Enter device and folder, e.g. \\\\NAS\\Movies", "host": "Server address"},
    de: {"exlist": "liste.m3u", "exfolder": "Filme", "email": "E-Mail des Anbieters", "server": "Server", "user": "Benutzername", "pass": "Passwort", "send": "An TV senden", "compare": "Vergleiche diesen Code mit dem Code am TV und bestätige am TV.", "sending": "Wird gesendet…", "nokey": "Der QR-Code ist unvollständig. Bitte erneut scannen.", "connected": "Mit dem TV verbunden", "connecting": "Suche den TV…", "offline": "TV antwortet nicht", "expired": "Der QR-Code ist abgelaufen. Öffne am TV einen neuen.", "optional": "optional", "notreq": "Optional", "folder": "Netzwerkordner", "guide": "TV-Guide (XMLTV)", "paste": "E-Mail des Anbieters einfügen", "type": "Daten manuell eingeben", "missing": "Bitte die Pflichtfelder ausfüllen.", "issues": "Der TV hat die Daten nicht erkannt. Prüfe sie und versuche es erneut.", "failed": "Senden fehlgeschlagen. Öffne am TV einen neuen QR-Code.", "list": "Adresse der Playlist (M3U)", "portal": "Portal-Adresse", "mac": "MAC-Adresse", "share": "Netzwerkordner", "badaddr": "Gültige Adresse eingeben.", "badmac": "Gültige MAC-Adresse eingeben.", "badshare": "Gerät und Ordner eingeben, z. B. \\\\NAS\\Filme", "host": "Serveradresse"},
    es: {"exlist": "lista.m3u", "exfolder": "Películas", "email": "Correo del proveedor", "server": "Servidor", "user": "Usuario", "pass": "Contraseña", "send": "Enviar a la TV", "compare": "Compara este código con el de la TV y confirma en la TV.", "sending": "Enviando…", "nokey": "El código QR está incompleto. Escanéalo de nuevo.", "connected": "Conectado a la TV", "connecting": "Buscando la TV…", "offline": "La TV no responde", "expired": "El código QR caducó. Abre uno nuevo en la TV.", "optional": "opcional", "notreq": "Opcional", "folder": "carpeta de red", "guide": "Guía TV (XMLTV)", "paste": "Pegar el correo del proveedor", "type": "Introducir los datos a mano", "missing": "Rellena los campos obligatorios.", "issues": "La TV no reconoció los datos. Revísalos e inténtalo de nuevo.", "failed": "El envío falló. Abre un código QR nuevo en la TV.", "list": "Dirección de la lista (M3U)", "portal": "Dirección del portal", "mac": "Dirección MAC", "share": "Carpeta de red", "badaddr": "Escribe una dirección válida.", "badmac": "Escribe una dirección MAC válida.", "badshare": "Escribe dispositivo y carpeta, p. ej. \\\\NAS\\Cine", "host": "Dirección del servidor"},
    fr: {"exlist": "liste.m3u", "exfolder": "Films", "email": "E-mail du fournisseur", "server": "Serveur", "user": "Nom d'utilisateur", "pass": "Mot de passe", "send": "Envoyer à la TV", "compare": "Compare ce code avec celui de la TV et confirme sur la TV.", "sending": "Envoi…", "nokey": "Le code QR est incomplet. Scanne-le à nouveau.", "connected": "Connecté à la TV", "connecting": "Recherche de la TV…", "offline": "La TV ne répond pas", "expired": "Le code QR a expiré. Ouvre-en un nouveau sur la TV.", "optional": "facultatif", "notreq": "Facultatif", "folder": "dossier réseau", "guide": "Guide TV (XMLTV)", "paste": "Coller l'e-mail du fournisseur", "type": "Saisir les données à la main", "missing": "Remplis les champs obligatoires.", "issues": "La TV n'a pas reconnu les données. Vérifie-les et réessaie.", "failed": "L'envoi a échoué. Ouvre un nouveau code QR sur la TV.", "list": "Adresse de la liste (M3U)", "portal": "Adresse du portail", "mac": "Adresse MAC", "share": "Dossier réseau", "badaddr": "Saisis une adresse valide.", "badmac": "Saisis une adresse MAC valide.", "badshare": "Saisis l'appareil et le dossier, p. ex. \\\\NAS\\Films", "host": "Adresse du serveur"},
    it: {"exlist": "lista.m3u", "exfolder": "Film", "email": "E-mail del provider", "server": "Server", "user": "Nome utente", "pass": "Password", "send": "Invia alla TV", "compare": "Confronta questo codice con quello sulla TV e conferma sulla TV.", "sending": "Invio…", "nokey": "Il codice QR è incompleto. Scansionalo di nuovo.", "connected": "Collegato alla TV", "connecting": "Cerco la TV…", "offline": "La TV non risponde", "expired": "Il codice QR è scaduto. Aprine uno nuovo sulla TV.", "optional": "facoltativo", "notreq": "Facoltativo", "folder": "cartella di rete", "guide": "Guida TV (XMLTV)", "paste": "Incolla l'e-mail del provider", "type": "Inserisci i dati a mano", "missing": "Compila i campi obbligatori.", "issues": "La TV non ha riconosciuto i dati. Controllali e riprova.", "failed": "Invio non riuscito. Apri un nuovo codice QR sulla TV.", "list": "Indirizzo della lista (M3U)", "portal": "Indirizzo del portale", "mac": "Indirizzo MAC", "share": "Cartella di rete", "badaddr": "Inserisci un indirizzo valido.", "badmac": "Inserisci un indirizzo MAC valido.", "badshare": "Inserisci dispositivo e cartella, es. \\\\NAS\\Film", "host": "Indirizzo del server"},
    pt: {"exlist": "lista.m3u", "exfolder": "Filmes", "email": "E-mail do fornecedor", "server": "Servidor", "user": "Utilizador", "pass": "Palavra-passe", "send": "Enviar para a TV", "compare": "Compara este código com o da TV e confirma na TV.", "sending": "A enviar…", "nokey": "O código QR está incompleto. Lê-o de novo.", "connected": "Ligado à TV", "connecting": "À procura da TV…", "offline": "A TV não responde", "expired": "O código QR expirou. Abre um novo na TV.", "optional": "opcional", "notreq": "Opcional", "folder": "pasta de rede", "guide": "Guia de TV (XMLTV)", "paste": "Colar o e-mail do fornecedor", "type": "Introduzir os dados à mão", "missing": "Preenche os campos obrigatórios.", "issues": "A TV não reconheceu os dados. Verifica-os e tenta de novo.", "failed": "O envio falhou. Abre um novo código QR na TV.", "list": "Endereço da lista (M3U)", "portal": "Endereço do portal", "mac": "Endereço MAC", "share": "Pasta de rede", "badaddr": "Introduz um endereço válido.", "badmac": "Introduz um endereço MAC válido.", "badshare": "Introduz dispositivo e pasta, ex. \\\\NAS\\Filmes", "host": "Endereço do servidor"},
    pl: {"exlist": "lista.m3u", "exfolder": "Filmy", "email": "E-mail dostawcy", "server": "Serwer", "user": "Nazwa użytkownika", "pass": "Hasło", "send": "Wyślij do telewizora", "compare": "Porównaj ten kod z kodem na telewizorze i potwierdź na telewizorze.", "sending": "Wysyłanie…", "nokey": "Kod QR jest niepełny. Zeskanuj go ponownie.", "connected": "Połączono z telewizorem", "connecting": "Szukam telewizora…", "offline": "Telewizor nie odpowiada", "expired": "Kod QR wygasł. Otwórz nowy na telewizorze.", "optional": "opcjonalnie", "notreq": "Opcjonalnie", "folder": "folder sieciowy", "guide": "Program TV (XMLTV)", "paste": "Wklej e-mail dostawcy", "type": "Wpisz dane ręcznie", "missing": "Wypełnij wymagane pola.", "issues": "Telewizor nie rozpoznał danych. Sprawdź je i spróbuj ponownie.", "failed": "Wysyłanie nie powiodło się. Otwórz nowy kod QR na telewizorze.", "list": "Adres listy (M3U)", "portal": "Adres portalu", "mac": "Adres MAC", "share": "Folder sieciowy", "badaddr": "Wpisz poprawny adres.", "badmac": "Wpisz poprawny adres MAC.", "badshare": "Wpisz urządzenie i folder, np. \\\\NAS\\Filmy", "host": "Adres serwera"},
    nl: {"exlist": "lijst.m3u", "exfolder": "Films", "email": "E-mail van de aanbieder", "server": "Server", "user": "Gebruikersnaam", "pass": "Wachtwoord", "send": "Naar tv sturen", "compare": "Vergelijk deze code met de code op de tv en bevestig op de tv.", "sending": "Verzenden…", "nokey": "De QR-code is onvolledig. Scan hem opnieuw.", "connected": "Verbonden met de tv", "connecting": "Tv zoeken…", "offline": "Tv reageert niet", "expired": "De QR-code is verlopen. Open een nieuwe op de tv.", "optional": "optioneel", "notreq": "Optioneel", "folder": "netwerkmap", "guide": "Tv-gids (XMLTV)", "paste": "E-mail van de aanbieder plakken", "type": "Gegevens handmatig invoeren", "missing": "Vul de verplichte velden in.", "issues": "De tv herkende de gegevens niet. Controleer ze en probeer het opnieuw.", "failed": "Verzenden mislukt. Open een nieuwe QR-code op de tv.", "list": "Adres van de lijst (M3U)", "portal": "Portaladres", "mac": "MAC-adres", "share": "Netwerkmap", "badaddr": "Voer een geldig adres in.", "badmac": "Voer een geldig MAC-adres in.", "badshare": "Voer apparaat en map in, bv. \\\\NAS\\Films", "host": "Serveradres"},
    tr: {"exlist": "liste.m3u", "exfolder": "Filmler", "email": "Sağlayıcı e-postası", "server": "Sunucu", "user": "Kullanıcı adı", "pass": "Şifre", "send": "TV'ye gönder", "compare": "Bu kodu TV'deki kodla karşılaştır ve TV'de onayla.", "sending": "Gönderiliyor…", "nokey": "QR kodu eksik. Lütfen tekrar tara.", "connected": "TV'ye bağlı", "connecting": "TV aranıyor…", "offline": "TV yanıt vermiyor", "expired": "QR kodunun süresi doldu. TV'de yenisini aç.", "optional": "isteğe bağlı", "notreq": "İsteğe bağlı", "folder": "ağ klasörü", "guide": "TV rehberi (XMLTV)", "paste": "Sağlayıcı e-postasını yapıştır", "type": "Bilgileri elle gir", "missing": "Zorunlu alanları doldur.", "issues": "TV bilgileri tanımadı. Kontrol edip tekrar dene.", "failed": "Gönderim başarısız. TV'de yeni bir QR kodu aç.", "list": "Liste adresi (M3U)", "portal": "Portal adresi", "mac": "MAC adresi", "share": "Ağ klasörü", "badaddr": "Geçerli bir adres gir.", "badmac": "Geçerli bir MAC adresi gir.", "badshare": "Cihazı ve klasörü gir, örn. \\\\NAS\\Filmler", "host": "Sunucu adresi"},
    sr: {"exlist": "lista.m3u", "exfolder": "Filmovi", "email": "Imejl provajdera", "server": "Server", "user": "Korisničko ime", "pass": "Lozinka", "send": "Pošalji na TV", "compare": "Uporedi ovaj kod sa kodom na TV-u i potvrdi na TV-u.", "sending": "Šaljem…", "nokey": "QR kod nije potpun. Ponovo ga skeniraj.", "connected": "Povezano sa TV-om", "connecting": "Tražim TV…", "offline": "TV se ne javlja", "expired": "QR kod je istekao. Na TV-u otvori novi.", "optional": "opciono", "notreq": "Nije obavezno", "folder": "mrežni folder", "guide": "TV vodič (XMLTV)", "paste": "Nalepi imejl provajdera", "type": "Ručno upiši podatke", "missing": "Popuni obavezna polja.", "issues": "TV nije prepoznao podatke. Proveri ih i pokušaj ponovo.", "failed": "Slanje nije uspelo. Na TV-u otvori novi QR kod.", "list": "Adresa liste (M3U)", "portal": "Adresa portala", "mac": "MAC adresa", "share": "Mrežni folder", "badaddr": "Upiši ispravnu adresu.", "badmac": "Upiši ispravnu MAC adresu.", "badshare": "Upiši uređaj i folder, npr. \\\\NAS\\Filmovi", "host": "Adresa servera"},
    bs: {"exlist": "lista.m3u", "exfolder": "Filmovi", "email": "E-mail provajdera", "server": "Server", "user": "Korisničko ime", "pass": "Lozinka", "send": "Pošalji na TV", "compare": "Uporedi ovaj kod s kodom na TV-u i potvrdi na TV-u.", "sending": "Šaljem…", "nokey": "QR kod nije potpun. Ponovo ga skeniraj.", "connected": "Povezano s TV-om", "connecting": "Tražim TV…", "offline": "TV se ne javlja", "expired": "QR kod je istekao. Na TV-u otvori novi.", "optional": "opcionalno", "notreq": "Nije obavezno", "folder": "mrežni folder", "guide": "TV vodič (XMLTV)", "paste": "Zalijepi e-mail provajdera", "type": "Ručno upiši podatke", "missing": "Popuni obavezna polja.", "issues": "TV nije prepoznao podatke. Provjeri ih i pokušaj ponovo.", "failed": "Slanje nije uspjelo. Na TV-u otvori novi QR kod.", "list": "Adresa liste (M3U)", "portal": "Adresa portala", "mac": "MAC adresa", "share": "Mrežni folder", "badaddr": "Upiši ispravnu adresu.", "badmac": "Upiši ispravnu MAC adresu.", "badshare": "Upiši uređaj i folder, npr. \\\\NAS\\Filmovi", "host": "Adresa servera"},
    sl: {"exlist": "seznam.m3u", "exfolder": "Filmi", "email": "E-pošta ponudnika", "server": "Strežnik", "user": "Uporabniško ime", "pass": "Geslo", "send": "Pošlji na TV", "compare": "Primerjaj to kodo s kodo na TV-ju in potrdi na TV-ju.", "sending": "Pošiljam…", "nokey": "Koda QR ni popolna. Znova jo skeniraj.", "connected": "Povezano s TV-jem", "connecting": "Iščem TV…", "offline": "TV se ne odziva", "expired": "Koda QR je potekla. Na TV-ju odpri novo.", "optional": "neobvezno", "notreq": "Neobvezno", "folder": "omrežna mapa", "guide": "TV-spored (XMLTV)", "paste": "Prilepi e-pošto ponudnika", "type": "Ročno vpiši podatke", "missing": "Izpolni obvezna polja.", "issues": "TV ni prepoznal podatkov. Preveri jih in poskusi znova.", "failed": "Pošiljanje ni uspelo. Na TV-ju odpri novo kodo QR.", "list": "Naslov seznama (M3U)", "portal": "Naslov portala", "mac": "Naslov MAC", "share": "Omrežna mapa", "badaddr": "Vpiši veljaven naslov.", "badmac": "Vpiši veljaven naslov MAC.", "badshare": "Vpiši napravo in mapo, npr. \\\\NAS\\Filmi", "host": "Naslov strežnika"},
    ru: {"exlist": "spisok.m3u", "exfolder": "Фильмы", "email": "Письмо провайдера", "server": "Сервер", "user": "Имя пользователя", "pass": "Пароль", "send": "Отправить на ТВ", "compare": "Сравните этот код с кодом на ТВ и подтвердите на ТВ.", "sending": "Отправка…", "nokey": "QR-код неполный. Отсканируйте его снова.", "connected": "Связь с ТВ есть", "connecting": "Ищу ТВ…", "offline": "ТВ не отвечает", "expired": "Срок QR-кода истёк. Откройте новый на ТВ.", "optional": "необязательно", "notreq": "Необязательно", "folder": "сетевая папка", "guide": "Программа (XMLTV)", "paste": "Вставить письмо провайдера", "type": "Ввести данные вручную", "missing": "Заполните обязательные поля.", "issues": "ТВ не распознал данные. Проверьте их и попробуйте снова.", "failed": "Отправка не удалась. Откройте новый QR-код на ТВ.", "list": "Адрес списка (M3U)", "portal": "Адрес портала", "mac": "MAC-адрес", "share": "Сетевая папка", "badaddr": "Введи правильный адрес.", "badmac": "Введи правильный MAC-адрес.", "badshare": "Введи устройство и папку, напр. \\\\NAS\\Films", "host": "Адрес сервера"}
  };
  const lang = (navigator.language || "en").slice(0, 2).toLowerCase();
  const t = TEXT[lang] || TEXT.en;
  document.documentElement.lang = TEXT[lang] ? lang : "en";
  document.querySelectorAll("[data-t]").forEach((node) => { node.textContent = t[node.dataset.t]; });

  // [name, label, example, required, note], note: "near" = beside the label, "far" = at the right edge
  const KINDS = {
    xtream: { title: "Xtream Codes", fields: [["server", t.server, "http://server.com:8080", true],
      ["login", t.user, "", true], ["secret", t.pass, "", true]] },
    m3u: { title: "M3U + XMLTV", fields: [["url", t.list, "http://server.com/" + t.exlist, true],
      ["epg", t.guide, "http://server.com/epg.xml", false, "far"]] },
    stalker: { title: "Stalker", fields: [["portal", t.portal, "http://server.com/c/", true],
      ["mac", t.mac, "00:1A:79:00:00:00", true], ["login", t.user, "", false, "near"], ["secret", t.pass, "", false, "near"]] },
    smb: { title: "SMB · " + t.folder, fields: [["share", t.share, "\\\\NAS\\" + t.exfolder, true],
      ["login", t.user, "", false, "near"], ["secret", t.pass, "", false, "near"]] },
    jellyfin: { title: "Jellyfin / Emby", fields: [["url", t.host, "http://192.168.1.10:8096", true],
      ["login", t.user, "", true], ["secret", t.pass, "", false]] },
  };

  const $ = (id) => document.getElementById(id);
  const status = (message) => { $("status").textContent = message; };
  const b64url = {
    decode(text) {
      const raw = atob(text.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((text.length + 3) % 4));
      return Uint8Array.from(raw, (char) => char.charCodeAt(0));
    },
    encode(bytes) {
      let text = "";
      bytes.forEach((byte) => { text += String.fromCharCode(byte); });
      return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    },
  };

  // Home network: http://<TV>/q/<session>/#k=<key>&t=<kind>. Internet: https://tdf-studio.github.io/streamlab/continuum/
  // #s=<session>&k=<key>&t=<kind> (the TV fetches the encrypted message from TDF Studio's relay).
  const RELAY = "https://ebknefmiavymroqfjcnj.supabase.co/functions/v1/streamlab-qc";
  // Android often reloads the tab when the user switches apps to copy the password: kept for this tab only.
  const SLOT = "tdf-qc-" + location.pathname;
  let fragment = location.hash;
  try {
    if (fragment) sessionStorage.setItem(SLOT, fragment);
    else fragment = sessionStorage.getItem(SLOT) || "";
  } catch (error) { /* private mode: only the address bar */ }
  const forget = () => { try { sessionStorage.removeItem(SLOT); } catch (error) { /* ignore */ } };
  const match = /^#(?:s=([A-Za-z0-9_-]{22})&)?k=([A-Za-z0-9_-]{43})(?:&t=([a-z0-9]{2,10}))?$/.exec(fragment);
  history.replaceState(null, "", location.pathname);  // the key leaves the address bar and history right away
  const relay = Boolean(match && match[1]);
  const kind = match && Object.hasOwn(KINDS, match[3] || "") ? match[3] : "xtream";
  let key = match ? b64url.decode(match[2]) : null;
  const session = relay ? match[1] : (location.pathname.split("/")[2] || "");

  // ---- the form
  const art = document.querySelector(`[data-art="${kind}"]`);
  art.classList.add("on");
  $("title").textContent = KINDS[kind].title;
  const make = (tag, props = {}, parent = null) => {
    const node = Object.assign(document.createElement(tag), props);
    if (parent) parent.append(node);
    return node;
  };
  const inputs = {};
  for (const [name, caption, example, required, note] of KINDS[kind].fields) {
    const label = make("label", { htmlFor: "f-" + name }, $("fields"));
    make("span", { textContent: caption }, label);
    if (note) make("small", { textContent: note === "far" ? t.notreq : `(${t.optional})`, className: note }, label);
    const box = make("div", { className: "box" + (name === "secret" ? " secret" : "") }, $("fields"));
    const input = make("input", { id: "f-" + name, type: name === "secret" ? "password" : "text", placeholder: example,
      spellcheck: false, autocapitalize: "off", required }, box);
    input.setAttribute("autocorrect", "off");
    if (["server", "url", "epg", "portal"].includes(name)) input.inputMode = "url";
    if (name === "secret") {
      const eye = make("button", { type: "button", className: "eye" }, box);
      eye.setAttribute("aria-label", t.pass);
      const ns = "http://www.w3.org/2000/svg";
      const icon = document.createElementNS(ns, "svg");
      icon.setAttribute("viewBox", "0 0 24 24");
      const line = document.createElementNS(ns, "path");
      line.setAttribute("d", "M2 12S5.6 5.5 12 5.5 22 12 22 12 18.4 18.5 12 18.5 2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6");
      icon.append(line);
      eye.append(icon);
      eye.addEventListener("click", () => {
        input.type = input.type === "password" ? "text" : "password";
        eye.classList.toggle("shown", input.type === "text");
      });
    }
    inputs[name] = input;
  }
  let mail = false;
  if (kind === "xtream") {
    $("swap").hidden = false;
    $("swap").textContent = t.paste;
    $("swap").addEventListener("click", () => {
      mail = !mail;
      $("mail").hidden = !mail;
      $("fields").hidden = mail;
      $("swap").textContent = mail ? t.type : t.paste;
      status("");
    });
  }

  /** What was typed as the text for the TV, or {error}. */
  const collect = () => {
    if (mail) {
      const text = $("email").value.trim();
      return text ? { text } : { error: t.missing };
    }
    const data = {};
    for (const [name, , , required] of KINDS[kind].fields) {
      const value = name === "secret" ? inputs[name].value : inputs[name].value.trim();
      if (!value && required) { inputs[name].focus(); return { error: t.missing }; }
      if (value) data[name] = value;
    }
    const wrong = (name, error) => { inputs[name].focus(); return { error }; };
    for (const name of ["server", "url", "epg", "portal"]) {
      if (data[name] && !/^(https?:\/\/)?[^\s\/:@]+(:\d+)?(\/\S*)?$/i.test(data[name].replace(/\/\/[^\s\/@]+@/, "//"))) return wrong(name, t.badaddr);
    }
    if (data.mac && data.mac.replace(/[^0-9a-f]/gi, "").length !== 12) return wrong("mac", t.badmac);
    if (data.share && data.share.replace(/^smb:/i, "").split(/[\\/]+/).filter(Boolean).length < 2) return wrong("share", t.badshare);
    if (kind !== "xtream") return { text: JSON.stringify(data) };
    return { text: `Server: ${data.server}\nUsername: ${data.login}\nPassword: ${data.secret}` };
  };

  // ---- the TV
  const ask = async (body) => (await fetch(RELAY, { method: "POST", cache: "no-store", credentials: "omit",
    referrerPolicy: "no-referrer", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).json();
  const post = (body) => fetch(relay ? RELAY : `/q/${session}/send`, {
    method: "POST", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(relay ? Object.assign({ op: "send", s: session }, body) : body),
  });
  const line = (text, on) => { $("linktext").textContent = text; $("link").classList.toggle("off", !on); };
  const dead = (message) => { key = null; $("send").disabled = true; status(message); line(t.offline, false); };
  if (!key || key.length !== 32) {
    dead(t.nokey);
  } else if (!relay) {
    line(t.connected, true);  // this page came from the TV itself
  } else {
    // "Connected" is only said once the relay confirms that this TV's session is open
    line(t.connecting, false);
    ask({ op: "status", s: session }).then((answer) => {
      if (answer.ok && (answer.state === "open" || answer.state === "incomplete")) line(t.connected, true);
      else if (key) { forget(); dead(t.expired); }
    }).catch(() => line(t.offline, false));
  }
  // Internet: the TV reads the data a few seconds later and reports whether it was complete.
  const verdict = async () => {
    for (let i = 0; i < 20; i++) {
      await new Promise((done) => setTimeout(done, 1500));
      try {
        const answer = await ask({ op: "status", s: session });
        if (["received", "incomplete", "closed", "expired"].includes(answer.state)) return answer.state;
      } catch (error) { /* keep waiting */ }
    }
    return "unknown";
  };
  const encoder = new TextEncoder();

  $("form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!key) return;
    const typed = collect();
    if (typed.error) { status(typed.error); return; }
    $("send").disabled = true;
    status(t.sending);
    try {
      const nonce = crypto.getRandomValues(new Uint8Array(12));
      const aad = encoder.encode("TDF-QC1|" + session);
      const plain = encoder.encode(JSON.stringify({ v: 1, text: typed.text }));
      const sealed = TDFCrypto.gcm(key, nonce, aad).encrypt(plain);
      const response = await post({ v: 1, n: b64url.encode(nonce), c: b64url.encode(sealed) });
      if (response.status === 422) { status(t.issues); $("send").disabled = false; return; }
      if (!response.ok) throw new Error("rejected");
      if (relay) {
        const state = await verdict();
        if (state === "incomplete") { status(t.issues); $("send").disabled = false; return; }
        if (state !== "received") { forget(); throw new Error(state); }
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
      $("email").value = "";
      Object.values(inputs).forEach((field) => { field.value = ""; });
    } catch (error) {
      status(t.failed);
    }
  });
})();
