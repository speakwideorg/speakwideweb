import { IFavouriteLostRes } from '@/typescript/interface/dispute.interface';
import axiosInstance from '../axiosInstance';
import { endpoints } from '../endpoints';

export const subscribeFCMApi = async (body: {
  token: string;
  deviceType?: 'Web';
  notificationsEnabled?: boolean;
}) => {
  // Background sync on page load: a stale sign-in must not bounce the page to /logout or toast.
  const res = await axiosInstance.post(endpoints.other.fcmSubscribe, body, {
    headers: { 'x-skip-401-redirect': 'true', 'x-suppress-toast': 'true' },
  });
  return res.data;
};

export const addRemoveFavouriteApi = async (id: string) => {
  const res = await axiosInstance.post(endpoints.favourite.user.addInterpreter, {
    interpreter_id: id,
  });

  return res.data;
};

export const listFavouriteApi = async () => {
  const res = await axiosInstance<IFavouriteLostRes>(endpoints.favourite.user.getAll);
  return res.data;
};
