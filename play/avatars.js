// PartyLab avatars: 12 original illustrated characters (tools/make_avatars.py), served next to the page as av/<n>.png.
"use strict";
function plAvatarSVG(i, size) {
  const n = ((i % 12) + 12) % 12;
  return `<img class="avimg" src="av/${n}.png" width="${size}" height="${size}" alt="" decoding="async">`;
}
