import { createSlice } from '@reduxjs/toolkit';

export interface IForgotPassState {
  token: string;
  role: string;
}

const initialState: IForgotPassState = {
  token: '',
  role: '',
};

export const forgotPassTokenSlice = createSlice({
  name: 'forgotPassTokenSlice',
  initialState,
  reducers: {
    setForgotPassToken: (state, { payload }: { payload: { token: string; role: string } }) => {
      state.token = payload.token;
      state.role = payload.role;
    },
  },
});

export const { setForgotPassToken } = forgotPassTokenSlice.actions;

export default forgotPassTokenSlice.reducer;
