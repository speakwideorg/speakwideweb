import { subscribeFCMApi } from '@/api/functions/other.api';
import { storageKeys } from '@/config/constants';
import { deleteToken, getToken } from 'firebase/messaging';
import { destroyCookie, setCookie } from 'nookies';
import { messaging } from './firebase';
import { getCookie } from './functions/storage.lib';

// The token this page load has already sent to the server (sent once per page load).
let syncedToken: string | null = null;

// Request notification permission and get FCM token
export const requestNotificationPermission = async (forceRefresh: boolean = false) => {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return null;
    }

    const permission = await Notification.requestPermission();

    if (permission !== 'granted') {
      return null;
    }

    const messagingInstance = await messaging();
    if (!messagingInstance) {
      return null;
    }

    if (forceRefresh) {
      clearFCMToken();
    }
    // No early return with the cookie's token: ask Firebase for the current one on every page
    // load (it answers from its own cache), so a rotated token replaces the old one and the
    // server hears from this browser each time it opens (Item 10).

    const swParams = new URLSearchParams({
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
    }).toString();
    const swUrl = `/firebase-messaging-sw.js?${swParams}`;

    let registration = await navigator.serviceWorker.getRegistration('/');
    if (!registration) {
      registration = await navigator.serviceWorker.register(swUrl, { scope: '/' });
    }

    const readyRegistration = await navigator.serviceWorker.ready;

    let token = '';
    try {
      token = await getToken(messagingInstance, {
        vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
        serviceWorkerRegistration: readyRegistration,
      });
    } catch {
      token = await getToken(messagingInstance, {
        vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
      });
    }

    if (token) {
      if (token !== syncedToken) {
        sendTokenToBackend(token);
      }

      const maxAge = 30 * 24 * 60 * 60; // 30 days
      setCookie(null, storageKeys.cookies.fcmToken, token, {
        maxAge,
        path: '/',
        sameSite: 'strict',
      });
    }

    return token;
  } catch (error) {
    console.error('❌ [FCM] Error getting FCM token:', error);
    return null;
  }
};

export const sendTokenToBackend = async (token: string) => {
  const userToken = getCookie(storageKeys.cookies.jwtToken);
  try {
    if (userToken) {
      const data = await subscribeFCMApi({
        token: token,
        deviceType: 'Web',
        notificationsEnabled: true,
      });
      syncedToken = token;
      return { success: true, data };
    }
  } catch (error: any) {
    // Handle axios error
    const errorMessage = error.response?.data || error.message || 'Unknown error';
    console.error('***Failed to subscribe to topics:', errorMessage);
    return { success: false, error: errorMessage };
  }
};

// Send token to backend for unsubscribing from topics
export const unsubscribeFromBackend = async (token: string, topics: string[]) => {
  try {
    const response = await fetch('/api/fcm/unsubscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fcmToken: token,
        topics: topics,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      return { success: true, data };
    } else {
      const error = await response.json();
      return { success: false, error };
    }
  } catch (error) {
    console.error('***Error unsubscribing from backend:', error);
    return { success: false, error };
  }
};

// Stop receiving notifications (delete FCM token)
export const stopNotifications = async () => {
  try {
    const messagingInstance = await messaging();
    if (!messagingInstance) {
      return { success: false, error: 'Messaging not initialized' };
    }

    // Delete the FCM token
    const deleted = await deleteToken(messagingInstance);
    clearFCMToken();

    if (deleted) {
      return { success: true };
    }

    return { success: false, error: 'Failed to delete token' };
  } catch (error) {
    clearFCMToken();
    console.error('***Error stopping notifications:', error);
    return { success: false, error };
  }
};

// Revoke browser notification permission (user must manually allow again)
export const revokeNotificationPermission = async () => {
  try {
    // Note: You cannot programmatically revoke browser permissions
    // User must do this manually in browser settings
    // This function just cleans up your app's state

    await stopNotifications();

    return {
      success: true,
      message:
        'Please revoke notification permission in browser settings to fully disable notifications',
    };
  } catch (error) {
    console.error('***Error revoking notification permission:', error);
    return { success: false, error };
  }
};

// Optional: Call this when user logs out to clear the token
export const clearFCMToken = () => {
  syncedToken = null;
  destroyCookie(null, storageKeys.cookies.fcmToken, { path: '/' });
};

// Optional: Force refresh the token (useful for debugging)
export const refreshFCMToken = async () => {
  clearFCMToken();
  return await requestNotificationPermission();
};
