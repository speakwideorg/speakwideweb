import { IExtensionRes } from '@/typescript/interface/extension.interface';
import axiosInstance from '../axiosInstance';
import { endpoints } from '../endpoints';

// Item 8 Stage 2 (Flow A). Every call suppresses the global error toast: the
// call screen shows its own messages, and a backend without this feature
// answers 404, which simply leaves the call working as before.
const quiet = { headers: { 'x-suppress-toast': 'true' } };
const ep = endpoints.session.user;

export const extensionHeartbeatApi = async (sessionId: string) => {
  const res = await axiosInstance.post<IExtensionRes>(
    ep.extensionHeartbeat(sessionId),
    { capable: true },
    quiet
  );
  return res.data.data;
};

export const extensionAskApi = async (sessionId: string) => {
  const res = await axiosInstance.post<IExtensionRes>(ep.extensionAsk(sessionId), {}, quiet);
  return res.data.data;
};

export const extensionConsentApi = async (sessionId: string, decision: 'yes' | 'no') => {
  const res = await axiosInstance.post<IExtensionRes>(
    ep.extensionConsent(sessionId),
    { decision },
    quiet
  );
  return res.data.data;
};

export const extensionReconfirmApi = async (sessionId: string) => {
  const res = await axiosInstance.post<IExtensionRes>(ep.extensionReconfirm(sessionId), {}, quiet);
  return res.data.data;
};

export const extensionEndApi = async (sessionId: string) => {
  const res = await axiosInstance.post<IExtensionRes>(ep.extensionEnd(sessionId), {}, quiet);
  return res.data.data;
};
