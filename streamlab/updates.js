/* StreamLab update log (website). Entries newest first. Versions up to 0.2.9 are written here; newer
   updates are posted on TDF Studio's Discord and appear above these once the Discord feed is connected
   (window.STREAMLAB_UPDATES_FEED, see below). */
window.STREAMLAB_UPDATES = [
  { v: "0.2.9", date: "2026-12-26", title: "New settings screen and 11 themes",
    items: [
      "Settings are now one screen of large tiles with icons, showing the current value of each setting.",
      "11 themes for the whole app: Original, Aurora, Black Gold, Crimson, Forest, Solar, Ocean, Snow (light), Cyber, Galaxy and Crystal, with a preview.",
      "Actor cards with photos and names; tap a card for the actor's details and films.",
      "Free internet speed test in Settings (ping, download, upload).",
      "Clear loading messages: StreamLab tells you whether a delay comes from your internet, the provider or the stream.",
      "Trailers close instantly on Back, and a crash when leaving a title during a trailer is fixed."
    ] },
  { v: "0.2.8", date: "2026-12-26", title: "Multiple IPTV lists, °F and mph",
    items: [
      "Add 2 or more IPTV lists and switch between them in Settings → IPTV lists; each list keeps its own channels, guide and favorites.",
      "Units: °C and km/h or °F and mph for the weather.",
      "Providers that redirect streams (https to http) now play.",
      "When a provider sends no expiry date, StreamLab says so instead of showing nothing."
    ] },
  { v: "0.2.7", date: "2026-12-25", title: "Trailers, “New” and much faster lists",
    items: [
      "Trailers in the movie and series details, shown in the cover window.",
      "New category “New” with this year's titles, newest first.",
      "Much faster lists: a large movie list opens in under 2 seconds instead of 18.",
      "A short device ID in Settings for quick support.",
      "Starting StreamLab again while it is running no longer causes a crash."
    ] },
  { v: "0.2.6", date: "2026-12-24", title: "“Recent” on the home screen",
    items: [
      "The home screen shows your last channel, movie and series: one click to continue.",
      "Choose the card size for movies and series: smaller, medium or larger.",
      "Refreshed icons and logo."
    ] },
  { v: "0.2.5", date: "2026-12-24", title: "Screensaver with many more photos",
    items: [
      "Up to 200 photos on the device, changing more often, and new ones before repeats.",
      "Photos are stored smaller, so they load faster and take less space."
    ] },
  { v: "", date: "2026-12-22", title: "Screensaver with TDF Studio photos",
    items: [
      "The screensaver shows hand-picked photos from TDF Studio's own collection, each with author, licence and place.",
      "One simple setting: start the screensaver after a chosen time (5 minutes by default).",
      "Full photo credits on our website."
    ] },
  { v: "0.2.2", date: "2026-12-22", title: "More variety in the screensaver",
    items: [
      "More motifs and more photos, each shown once per round.",
      "Photos from different authors and places follow each other."
    ] },
  { v: "", date: "2026-12", title: "First version",
    items: [
      "Live TV with channel preview, programme guide (EPG) and channel switching.",
      "Movies and series with covers, details, seasons and episodes, “Continue watching” and watched marks.",
      "Smart categories, filters, favorites, duplicates shown once in the best quality, hide and rename categories.",
      "Player with subtitles, audio language and quality, seeking and the next episode.",
      "Quick Connect: send your login from your phone by scanning a QR code; stored encrypted on the device.",
      "Parental controls, internet radio, weather and a screensaver.",
      "14 languages. 24-hour free trial, then a one-time purchase."
    ] }
];

/* Newer updates come from TDF OpenLab: a StreamLab post released from Discord (status "Released",
   evidence link to this page) shows above these. A version already listed here is not shown twice. */
window.STREAMLAB_UPDATES_FEED = "https://ubuptydounihwhcmtwsa.supabase.co/functions/v1/openlab?status=Released&lang=en";
