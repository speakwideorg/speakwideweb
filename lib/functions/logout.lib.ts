import { logoutApi } from '@/api/functions/auth.api';
import { storageKeys } from '@/config/constants';
import { clearFCMToken, stopNotifications } from '@/lib/fcm-helpers';
import { getCookie } from '@/lib/functions/storage.lib';
import { logout } from '@/redux-toolkit/slices/userSlice';
import { AppDispatch } from '@/redux-toolkit/store/store';

/**
 * Shared logout helper: notifies the backend so this device's FCM token and session
 * row are removed from `user_devices`, clears browser FCM state, and resets Redux/cookies.
 */
export const performAppLogout = async (dispatch: AppDispatch) => {
  const fcmToken = getCookie(storageKeys.cookies.fcmToken);
  const jwtToken = getCookie(storageKeys.cookies.jwtToken);
  const role = getCookie(storageKeys.cookies.userRole);

  if (jwtToken) {
    try {
      await logoutApi(role || undefined, fcmToken || undefined);
    } catch {
      // Proceed with local logout even if backend token already expired
    }
  }

  if (fcmToken) {
    await stopNotifications().catch(() => {});
  }
  clearFCMToken();
  dispatch(logout());
};
