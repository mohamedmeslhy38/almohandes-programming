/* ctl-sw.js — RETIRED.
   This worker used to be registered by ctl.js for the admin PWA, but it
   shared the root scope with the main sw.js, so the two workers fought
   over control of the page (and whichever won could force reloads /
   serve stale code). There must be exactly ONE service worker per scope:
   sw.js.
   This replacement is a no-op that unregisters itself on activation,
   which cleanly ends the conflict on devices that already have the old
   ctl-sw.js installed. It does not intercept fetches and does not touch
   any caches. Once it has rolled out, ctl.js should also stop calling
   navigator.serviceWorker.register('ctl-sw.js') and this file can be
   deleted. */
self.addEventListener('install', function () {
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(
    self.registration.unregister()
      .then(function () { return self.clients.claim(); })
      .catch(function () {})
  );
});
/* Deliberately no fetch handler: requests pass straight through. */
