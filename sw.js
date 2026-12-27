// Dino Colossus — offline service worker (Wave 2, Build 31, WO-DC-WAVE2-D).
// Network-first for navigations (./, index.html), version.json, and game *.js so phones never serve stale HTML/JS;
// cache-first for static art/audio (assets-v2/, icons/, sounds/, slimesplash/) with 100% offline fallback.
const VER = "44";
const CACHE = "dinocol-v36";
const OWN_CACHE = /^dinocol-/;

// Every runtime file of the v35 build. Query strings (?v=35, ?v=1) are ignored on lookup, so entries carry no query.
const PRECACHE = [
  "./",
  "./index.html",
  "./game.js",
  "./vis.js",
  "./sprites.js",
  "./intro.js",
  "./manifest.webmanifest",
  "./version.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./assets/stone_hammer.webp",
  "./slimesplash/splash.css",
  "./slimesplash/splash.js",
  "./slimesplash/logo3-neon-chosen-v1.jpg",
  "./slimesplash/logo-sound-3-neon-glow.mp3",
  "./slimesplash/slimetrail-intro-landscape.mp4",
  "./slimesplash/dino-colossus-intro-landscape.mp4",
  "./slimesplash/dino-colossus-story.mp4",
  "./intro-art/bg/sky.webp",
  "./intro-art/bg/sky-erupt.webp",
  "./intro-art/bg/far.webp",
  "./intro-art/bg/mid.webp",
  "./intro-art/bg/ground.webp",
  "./intro-art/bg/near.webp",
  "./intro-art/bg/volcano-cone.webp",
  "./intro-art/chars/dino-body.webp",
  "./intro-art/chars/dino-leg-near.webp",
  "./intro-art/chars/dino-leg-far.webp",
  "./intro-art/chars/dino-flat.webp",
  "./intro-art/chars/boulder.webp",
  "./intro-art/chars/boulder-hot.webp",
  "./intro-art/chars/caveman-stand.webp",
  "./intro-art/chars/caveman-cheer-0.webp",
  "./intro-art/chars/caveman-cheer-1.webp",
  "./intro-art/chars/caveman-cheer-2.webp",
  "./intro-art/chars/caveman-cheer-3.webp",
  "./intro-art/chars/caveman-run-0.webp",
  "./intro-art/chars/caveman-run-1.webp",
  "./intro-art/chars/caveman-run-2.webp",
  "./intro-art/chars/caveman-run-3.webp",
  "./sounds/stomp.mp3",
  "./sounds/land.mp3",
  "./sounds/roar.mp3",
  "./sounds/chime.mp3",
  "./sounds/cheer.mp3",
  "./sounds/sparkle.mp3",
  "./sounds/dino-main-loop.ogg",
  "./sounds/dino-boss-loop.ogg",
  "./sounds/intro-elise-dino-variation.ogg",
  "./sounds/boss-beaten-fanfare.ogg",
  "./sounds/silly-toot.ogg",
  "./sounds/silly-boing.ogg",
  "./sounds/silly-whoosh.ogg",
  "./sounds/silly-pop.ogg",
  "./sounds/silly-warn.ogg",
  "./assets-v2/canonical_ids_v2.json",
  "./assets-v2/env/parallax_biomes_v2.json",
  "./assets-v2/env/fg_silhouettes_v2.webp",
  "./assets-v2/env/biome_beach_far.webp",
  "./assets-v2/env/biome_beach_mid.webp",
  "./assets-v2/env/biome_beach_ground.webp",
  "./assets-v2/env/biome_desert_far.webp",
  "./assets-v2/env/biome_desert_mid.webp",
  "./assets-v2/env/biome_desert_ground.webp",
  "./assets-v2/env/biome_ice_age_far.webp",
  "./assets-v2/env/biome_ice_age_mid.webp",
  "./assets-v2/env/biome_ice_age_ground.webp",
  "./assets-v2/env/biome_jungle_far.webp",
  "./assets-v2/chars/dc_cavemen_anim_v8.webp",
  "./assets-v2/env/biome_jungle_mid.webp",
  "./assets-v2/env/biome_jungle_ground.webp",
  "./assets-v2/env/biome_swamp_far.webp",
  "./assets-v2/env/biome_swamp_mid.webp",
  "./assets-v2/env/biome_swamp_ground.webp",
  "./assets-v2/env/biome_volcanic_far.webp",
  "./assets-v2/env/biome_volcanic_mid.webp",
  "./assets-v2/env/biome_volcanic_ground.webp",
  "./assets-v2/skins/dc_skins_20_sheet.webp",
  "./assets-v2/skins/skins_v2_manifest.json",
  "./assets-v2/chars/silly_human_prehistoric_sheet.webp",
  "./assets-v2/chars/dino_boss_multiframe_sheet.webp",
  "./assets-v2/chars/dino_boss_families_sheet.webp",
  "./assets-v2/chars/dino_boss_species_sheet.webp",
  "./assets-v2/chars/dino_starters_and_props_sheet.webp",
  "./assets-v2/chars/starters_props_manifest.json",
  "./assets-v2/chars/dino_extra_props_sheet.webp",
  "./assets-v2/chars/extra_props_manifest.json",
  "./assets-v2/ui/dc_ui_icons_atlas.webp",
  "./assets-v2/v33-no8bit/entities/dc_v33_entities_sheet.webp",
  "./assets-v2/v33-no8bit/entities/dc_v33_entities_manifest.json",
  "./assets-v2/v33-no8bit/player-anim/dc_v33_player_anim_sheet.webp",
  "./assets-v2/v33-no8bit/player-anim/dc_v33_player_anim_manifest.json",
  "./ui/frames/btn_big_normal.png",
  "./ui/frames/btn_big_pressed.png",
  "./ui/frames/btn_small_normal.png",
  "./ui/frames/btn_small_pressed.png",
  "./ui/frames/btn_square_normal.png",
  "./ui/frames/btn_square_pressed.png",
  "./ui/icons/calm.png",
  "./ui/icons/done_ok.png",
  "./ui/icons/dress_capes.png",
  "./ui/icons/dress_colors.png",
  "./ui/icons/dress_glasses.png",
  "./ui/icons/dress_hats.png",
  "./ui/icons/dress_pets.png",
  "./ui/icons/dress_skins.png",
  "./ui/icons/dress_trails.png",
  "./ui/icons/dress_up.png",
  "./ui/icons/home.png",
  "./ui/icons/how_to_play.png",
  "./ui/icons/install.png",
  "./ui/icons/music.png",
  "./ui/icons/no.png",
  "./ui/icons/pause.png",
  "./ui/icons/play.png",
  "./ui/icons/read_aloud.png",
  "./ui/icons/restart.png",
  "./ui/icons/resume.png",
  "./ui/icons/settings_gear.png",
  "./ui/icons/sound_effects.png",
  "./ui/icons/sound_off.png",
  "./ui/icons/sound_on.png",
  "./ui/icons/stop.png",
  "./ui/icons/top10_trophy.png",
  "./ui/icons/yes.png",
  "./ui/menu-bg-landscape.webp",
];

// All-or-nothing precache on install, then activate immediately via skipWaiting().
self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const files = PRECACHE.filter((u) => u !== "./");
    const res = await Promise.all(files.map((u) =>
      fetch(new Request(u, { cache: "reload" })).then((r) => {
        if (!r.ok || r.status !== 200) throw new Error("precache " + u + " " + r.status);
        return r;
      })));
    await caches.delete(CACHE);
    const c = await caches.open(CACHE);
    for (let i = 0; i < files.length; i++) await c.put(files[i], res[i]);
    await self.skipWaiting();
  })());
});

// Delete all older dinocol-* caches and claim open clients immediately.
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (OWN_CACHE.test(k) && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("message", (e) => {
  const d = e.data;
  if (d === "SKIP_WAITING" || (d && typeof d === "object" && d.type === "SKIP_WAITING")) self.skipWaiting();
});

// Audio elements may request byte ranges; serve 206 Partial Content from the cached full body.
async function rangeResponse(req, full) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
  if (!m || (m[1] === "" && m[2] === "")) return full;
  const buf = await full.clone().arrayBuffer(), size = buf.byteLength;
  let start, end;
  if (m[1] === "") { start = Math.max(0, size - Number(m[2])); end = size - 1; }
  else { start = Number(m[1]); end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
  const h = new Headers(full.headers);
  h.set("Content-Range", "bytes " + start + "-" + end + "/" + size);
  h.set("Content-Length", String(end - start + 1));
  h.set("Accept-Ranges", "bytes");
  return new Response(buf.slice(start, end + 1), { status: 206, statusText: "Partial Content", headers: h });
}

function isNetworkFirst(req, url) {
  if (req.mode === "navigate") return true;
  const scopePath = new URL("./", self.location.href).pathname;
  const rel = url.pathname.startsWith(scopePath) ? url.pathname.slice(scopePath.length) : url.pathname.replace(/^\/+/, "");
  if (rel === "" || rel === "index.html" || rel === "version.json") return true;
  if (!rel.startsWith("slimesplash/") && rel.endsWith(".js")) return true;
  return false;
}

// Network-first for navigations/index.html/version.json/*.js; cache-first for static art/audio.
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (isNetworkFirst(r, u)) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const net = await fetch(r);
        if (net && net.ok && net.status === 200) {
          const cacheKey = r.mode === "navigate" ? "./index.html" : (u.origin + u.pathname);
          await c.put(cacheKey, net.clone());
        }
        return net;
      } catch (err) {
        let hit = await c.match(r, { ignoreSearch: true });
        if (!hit && r.mode === "navigate") hit = await c.match("./index.html");
        if (hit) return hit;
        return new Response("", { status: 504, statusText: "Offline" });
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(r, { ignoreSearch: true });
    if (hit) return r.headers.has("range") && hit.status === 200 ? rangeResponse(r, hit) : hit;
    try {
      return await fetch(r);
    } catch (err) {
      return new Response("", { status: 504, statusText: "Offline" });
    }
  })());
});
