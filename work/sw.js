/* 정채 워크 웹판(/work/)의 서비스 워커 (2026-12-05): 휴대폰 푸시 알림을 받아 띄운다. 화면을 저장해 두지는 않는다 (늘 서버의 최신 화면).
   보내는 쪽: 고객앱/supabase/functions/push-send (웹 푸시). 본문은 JSON { title, body, view, ref, kind, id }.
   받는 쪽 화면 코드: 고객앱/app/src/push.js (webInit 이 아래의 postMessage 와 ?pv= 를 읽는다). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const title = String(d.title || '정채 알림').slice(0, 100);
  const data = { view: String(d.view || ''), ref: d.ref == null ? '' : String(d.ref), title, body: String(d.body || '').slice(0, 300) };
  e.waitUntil((async () => {
    /* 아이폰은 푸시를 받을 때마다 알림을 띄워야 한다 (안 띄우면 구독을 끊는다). 그래서 화면이 켜져 있어도 띄운다 */
    const opt = { body: data.body, icon: 'icon-192.png', data };
    if (d.id != null) opt.tag = 'jc-' + d.id;
    await self.registration.showNotification(title, opt);
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of cs) if (c.visibilityState === 'visible') c.postMessage({ jcPush: 'fg', data });
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const data = e.notification.data || {};
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const c = cs.find((x) => x.url.startsWith(self.registration.scope));
    if (c) {
      c.postMessage({ jcPush: 'tap', data });
      try { await c.focus(); } catch (x) { /* 앞으로 못 가져와도 화면은 바뀐다 */ }
      return;
    }
    const u = new URL(self.registration.scope);
    if (data.view) { u.searchParams.set('pv', data.view); if (data.ref) u.searchParams.set('pr', data.ref); }
    await self.clients.openWindow(u.href);
  })());
});
