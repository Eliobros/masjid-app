// public/sw.js
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  event.waitUntil(clients.claim());
});

// Notificações periódicas
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'check-salat-time') {
    event.waitUntil(checkAndNotifySalat());
  }
});

async function checkAndNotifySalat() {
  try {
    const response = await fetch('/api/salat-times/current');
    const data = await response.json();
    
    if (data.timeRemaining <= 5 && data.timeRemaining > 0) {
      self.registration.showNotification(`${data.nextSalat} em ${data.timeRemaining} minutos`, {
        body: 'Prepare-se para a oração',
        icon: '/icon-192x192.png',
        badge: '/badge-72x72.png',
        tag: 'salat-reminder',
        requireInteraction: false,
        vibrate: [200, 100, 200]
      });
    }
  } catch (error) {
    console.error('Error checking salat time:', error);
  }
}