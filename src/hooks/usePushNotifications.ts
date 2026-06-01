import { useEffect, useCallback } from 'react';
import { useAuthStore } from '../store/auth';
import { api } from '../utils/api';

const isPushSupported = 'serviceWorker' in navigator && 'PushManager' in window;

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function usePushNotifications() {
  const { token } = useAuthStore();

  const subscribe = useCallback(async () => {
    if (!isPushSupported || !token) return;

    try {
      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager.getSubscription();
      if (existing) return;

      const { data } = await api.get('/notifications/vapid-public-key');
      const publicKey = data.publicKey;
      if (!publicKey) return;

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey) as any,
      });

      await api.post('/notifications/subscribe', subscription);
    } catch (err) {
      console.error('Push subscription failed:', err);
    }
  }, [token]);

  const unsubscribe = useCallback(async () => {
    if (!isPushSupported || !token) return;

    try {
      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager.getSubscription();
      if (existing) {
        await api.post('/notifications/unsubscribe', { endpoint: existing.endpoint });
        await existing.unsubscribe();
      }
    } catch (err) {
      console.error('Push unsubscribe failed:', err);
    }
  }, [token]);

  useEffect(() => {
    if (!isPushSupported || !token) return;

    // Request permission on mount
    if (Notification.permission === 'default') {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          subscribe();
        }
      });
    } else if (Notification.permission === 'granted') {
      subscribe();
    }
  }, [token, subscribe]);

  return { isPushSupported, subscribe, unsubscribe };
}
