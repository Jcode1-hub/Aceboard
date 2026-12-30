importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");


self.addEventListener("notificationclick", event => {
  if (!event.notification.data?.aceboard) return;
  event.stopImmediatePropagation();
  event.notification.close();
  const target = new URL("/?app", self.location.origin).href;
  event.waitUntil(clients.matchAll({ type:"window",includeUncontrolled:true }).then(windows => {
    const open = windows.find(client => client.url === target);
    return open ? open.focus() : clients.openWindow(target);
  }));
});

const options = Object.fromEntries(new URL(self.location.href).searchParams);
if (options.projectId) {
  firebase.initializeApp(options);
  firebase.messaging().onBackgroundMessage(payload => {
    // Notification payloads are displayed automatically by FCM.
    if (payload.notification) return;
    return self.registration.showNotification(payload.data?.title || "AceBoard", {
      body: payload.data?.body || "You have a new AceBoard update.",
      icon: "/icon.png", data: {aceboard:true}
    });
  });
}
