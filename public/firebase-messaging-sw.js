importScripts('https://www.gstatic.com/firebasejs/10.11.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.11.1/firebase-messaging-compat.js');

const baseURL = self.location.origin;

const params = new URLSearchParams(self.location.search);

const firebaseConfig = {
  apiKey: params.get('apiKey') || 'AIzaSyCaA1idNl3TuK6UYEbg5ZMDdmtzdkSi6Wo',
  authDomain: params.get('authDomain') || 'speakwide-23158.firebaseapp.com',
  projectId: params.get('projectId') || 'speakwide-23158',
  storageBucket: params.get('storageBucket') || 'speakwide-23158.firebasestorage.app',
  messagingSenderId: params.get('messagingSenderId') || '465095096232',
  appId: params.get('appId') || '1:465095096232:web:ae0e3f462df70bb46d0f9d',
};

const firebase = self.firebase;
firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

function urlGen({ type, sessionId }) {
  switch (type) {
    case 'session_requested':
      return `${baseURL}/interpreter/dashboard/?sessionDetail=${sessionId}`;

    case 'session_accepted':
      return `${baseURL}/user/dashboard/?sessionDetail=${sessionId}`;
    default:
      return baseURL;
  }
}

messaging.onBackgroundMessage(async payload => {
  const clientList = await clients.matchAll({ type: 'window', includeUncontrolled: true });

  // Detect if any window is visible/focused
  let appInForeground = false;
  for (const client of clientList) {
    if (client.url.includes(self.location.origin)) {
      try {
        if (client.focused || client.visibilityState === 'visible') {
          appInForeground = true;
          break;
        }
      } catch {
        // Ignore focus/visibility checks when the browser disallows access.
      }
    }
  }

  // Safely extract notification content (supports both data-only & notification payloads + DevTools test push)
  const data = payload?.data || {};
  const notification = payload?.notification || {};

  const title = data.title || notification.title || 'New Notification';
  const body = data.body || notification.body || 'You have a new message';
  const imageUrl = data.imageUrl || notification.image || undefined;
  const type = data.type;
  const sessionId = data.session_id;

  if (appInForeground) {
    return;
  }

  const notificationOptions = {
    body: body,
    icon: `${baseURL}/assets/images/logoOnly.png`,
    image: imageUrl,
    data: { url: urlGen({ type, sessionId }) },
  };

  self.registration.showNotification(title, notificationOptions);
});

// Handle notification clicks
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || baseURL;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      for (const client of clientList) {
        if (client.url === targetUrl && 'focus' in client) {
          return client.focus();
        }
      }
      return clients.openWindow(targetUrl);
    })
  );
});

// Fallback native push listener for raw WebPush testing
self.addEventListener('push', event => {
  let textContent = '';
  if (event.data) {
    try {
      textContent = event.data.text();
      const json = event.data.json();

      // Skip if FCM compat handler is already handling an FCM formatted payload
      if (json && (json.fcmOptions || json.notification || json.isFCM || json.data)) {
        return;
      }
    } catch {
      // Non-JSON payload
    }
  }

  const title = 'Test Push Notification';
  const options = {
    body: textContent || 'Push notification is working!',
    icon: `${baseURL}/assets/images/logoOnly.png`,
    data: { url: baseURL },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});
