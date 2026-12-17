import { storageKeys } from '@/config/constants';
import { getCookie } from '@/lib/functions/storage.lib';
import { userLoginData } from '@/typescript/types/common.type';
import { createSlice } from '@reduxjs/toolkit';
import { destroyCookie } from 'nookies';
import { userSliceData } from '../interfaces/interfaces';

const initialState: userSliceData = {
  isLoggedIn: false,
  isSsoLoggedIn: false,
  userData: null,
};

export const userSlice = createSlice({
  name: 'userSlice',

  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    setLoginData: (state, { payload }: { payload: userLoginData }) => {
      state.userData = payload;
      state.isLoggedIn = true;
      state.isSsoLoggedIn = Boolean(payload?.isEnterpriseUser);
    },
    checkLoggedInServer: (
      state,
      { payload }: { payload: { hasToken: boolean; user: userLoginData } }
    ) => {
      state.isLoggedIn = payload?.hasToken;
      state.userData = payload?.user;
      state.isSsoLoggedIn = Boolean(payload?.user?.isEnterpriseUser);
    },
    logout: state => {
      state.isLoggedIn = false;
      state.isSsoLoggedIn = false;
      state.userData = null;
      sessionStorage.clear();
      if (typeof window !== 'undefined') {
        localStorage.removeItem('SpeakWide-enterprise-user');
      }
      const role = getCookie(storageKeys.cookies.userRole);
      destroyCookie(null, storageKeys.cookies.userRole, { path: '/' });
      destroyCookie(null, storageKeys.cookies.jwtToken, { path: '/' });
      destroyCookie(null, storageKeys.cookies.onBoardToken, { path: '/' });
      destroyCookie(null, storageKeys.cookies.refreshToken, { path: '/' });

      window.location.href =
        role === 'user' ? '/auth/login?type=organization' : '/auth/login?type=interpreter';
    },
  },
});

export const { setLoginData, checkLoggedInServer, logout } = userSlice.actions;

export default userSlice.reducer;
