/* 漱星阁开局指南 · 离线缓存 Service Worker
 * 首次在线打开网页时预缓存首页、棋谱 lib、批注、结论清单与全部分片；
 * 再次联网访问时优先取线上最新内容（同时刷新缓存），断网时回退到本地缓存。
 * 版本号由 tools/conc_parts.py 在发布构建时按站点内容哈希写入。
 */
const VERSION = "0b44ae0d0f3d";
const PREFIX = "shuxingge-offline-";
const CACHE = PREFIX + VERSION;

function cacheRequest(url) {
  return new Request(url, { cache: "no-store" });
}

async function precache() {
  const cache = await caches.open(CACHE);
  const core = ["./", "lib.bin", "comments.json", "revisions.json", "conc/manifest.json"];
  await Promise.all(core.map(async (u) => {
    try {
      const res = await fetch(cacheRequest(u));
      if (res && res.ok) await cache.put(u, res.clone());
    } catch (e) {}
  }));
  // 依据清单把全部结论分片一并缓存，首次访问后即可完全离线使用
  try {
    const manRes = await cache.match("conc/manifest.json");
    if (manRes) {
      const man = await manRes.json();
      const parts = (man && man.parts) || [];
      await Promise.all(parts.map(async (h) => {
        const u = "conc/p_" + h + ".json";
        try {
          const res = await fetch(cacheRequest(u));
          if (res && res.ok) await cache.put(u, res.clone());
        } catch (e) {}
      }));
    }
  } catch (e) {}
}

self.addEventListener("install", (ev) => {
  ev.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (ev) => {
  ev.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => {
      if (k.startsWith(PREFIX) && k !== CACHE) return caches.delete(k);
      return Promise.resolve();
    }));
    await self.clients.claim();
  })());
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res && res.ok) {
      const copy = res.clone();
      try {
        await cache.put(req.url, copy.clone());
        // 额外存一份去掉查询串的键（sharecode 等），断网时更容易命中
        const u = new URL(req.url);
        await cache.put(u.origin + u.pathname, copy.clone()).catch(() => {});
      } catch (e) {}
    }
    return res;
  } catch (e) {
    const hit = (await cache.match(req.url, { ignoreSearch: true })) ||
                (await cache.match(req, { ignoreSearch: true }));
    if (hit) return hit;
    throw e;
  }
}

self.addEventListener("fetch", (ev) => {
  const req = ev.request;
  if (req.method !== "GET") return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  // 页面导航：联网优先拿最新 HTML 并刷新缓存；断网时回退缓存
  if (req.mode === "navigate") {
    ev.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(req);
        if (res && res.ok) {
          try {
            const copy = res.clone();
            await cache.put(req.url, copy.clone());
            await cache.put("index.html", copy.clone());
            const u = new URL(req.url);
            if (u.pathname !== "/") await cache.put(u.origin + u.pathname, copy.clone());
          } catch (e) {}
        }
        return res;
      } catch (e) {
        const hit = (await cache.match(req, { ignoreSearch: true })) ||
                    (await cache.match("index.html")) ||
                    (await cache.match("./"));
        if (hit) return hit;
        return Response.error();
      }
    })());
    return;
  }

  // 内容寻址的分片文件名带哈希，可直接走缓存优先
  if (/\/conc\/p_[0-9a-f]+\.json$/.test(url.pathname)) {
    ev.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = (await cache.match(req.url, { ignoreSearch: true })) ||
                  (await cache.match(req, { ignoreSearch: true }));
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && res.ok) {
          try { await cache.put(req.url, res.clone()); } catch (e) {}
        }
        return res;
      } catch (e) {
        return Response.error();
      }
    })());
    return;
  }

  // 其余同源资源（lib.bin、comments.json、manifest.json 等）：联网优先，断网回退缓存
  ev.respondWith(networkFirst(req));
});
