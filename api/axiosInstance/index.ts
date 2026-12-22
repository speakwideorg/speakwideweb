import { isCaptchaChallenge } from '@/lib/functions/recaptcha.lib';
import { storageKeys } from '@/config/constants';
import { globalCatchError } from '@/lib/functions/_helpers.lib';
import { BaseApiResponse } from '@/typescript/interface/common.interface';
import axios, { AxiosError, AxiosResponse } from 'axios';
import { parseCookies } from 'nookies';
import { baseUrlApi } from '../endpoints';

// No request may wait forever: with no timeout a stalled request (e.g. a
// multipart upload over a weak connection) leaves its spinner running for good.
export const defaultRequestTimeoutMs = 30_000;
// File uploads (multipart FormData) get longer, so several photos/PDFs over a
// slow connection still finish, but they too fail cleanly in the end.
export const uploadRequestTimeoutMs = 120_000;
export const uploadRequestConfig = { timeout: uploadRequestTimeoutMs };

const axiosInstance = axios.create({
  baseURL: baseUrlApi,
  timeout: defaultRequestTimeoutMs,
});

axiosInstance.interceptors.request.use(config => {
  const cookies = parseCookies();

  const token = cookies[storageKeys.cookies.jwtToken];
  const onboardToken = cookies[storageKeys.cookies.onBoardToken];

  if (config.headers) {
    config.headers['ngrok-skip-browser-warning'] = 'true';
    if (token) {
      config.headers['x-access-token'] = `${token}`;
    } else if (onboardToken) {
      config.headers['x-access-token'] = `${onboardToken}`;
    }
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (res: AxiosResponse<BaseApiResponse>) => {
    // only show success notification on this routes

    return res;
  },
  async (error: AxiosError<BaseApiResponse>) => {
    if (error.response?.status === 401 && !error.config?.headers?.['x-skip-401-redirect']) {
      const isAuthRoute =
        typeof window !== 'undefined' && window.location.pathname.startsWith('/auth');
      const hadTokenHeader = Boolean(error.config?.headers?.['x-access-token']);

      if (hadTokenHeader || !isAuthRoute) {
        if (typeof window !== 'undefined' && window.location.pathname !== '/logout') {
          window.location.href = '/logout';
        }
        return Promise.reject(error);
      }
    }

    if (!isCaptchaChallenge(error) && !error.config?.headers?.['x-suppress-toast']) {
      globalCatchError(error);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
