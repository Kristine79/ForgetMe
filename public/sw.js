self.addEventListener('message', (event) => {
  if (event.data.type === 'SCHEDULE_LETTER_DELIVERY') {
    const { letterId, deliveryDate, title } = event.data.payload;
    const now = Date.now();
    const delay = deliveryDate - now;
    
    if (delay > 0) {
      setTimeout(() => {
        // Only show notification if permission is granted
        if (Notification.permission === 'granted') {
          self.registration.showNotification('💌 Письмо из прошлого', {
            body: `Твоё письмо "${title}" ждёт тебя`,
            icon: '/icons/icon-192x192.png',
            badge: '/icons/badge-72x72.png',
            data: { letterId, type: 'LETTER_DELIVERY' },
            actions: [
              { action: 'read', title: 'Прочитать' },
              { action: 'later', title: 'Позже' },
            ],
            tag: `letter-${letterId}`,
            renotify: true,
          });
        }
      }, delay);
    }
  }
});

self.addEventListener('notificationclick', (event) => {
  if (event.notification.data?.type === 'LETTER_DELIVERY') {
    event.notification.close();
    if (event.action === 'read') {
      clients.openWindow(`/?openLetter=${event.notification.data.letterId}`);
    }
  }
});
