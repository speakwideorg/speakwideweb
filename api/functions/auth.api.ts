import { IgetSignUpQuery } from '@/typescript/interface/apiresp.interfaces';
import {
  IInterSignupRes,
  ILoginnterpreterRes,
  ILoginRes,
  IOtpVerifyRes,
  IPersonaVerify,
  IVerifyOtpForgot,
} from '@/typescript/interface/auth.interface';
import axiosInstance, { uploadRequestConfig } from '../axiosInstance';
import { endpoints } from '../endpoints';

type TVerifyPayload =
  | {
      email: string;
      phone?: never;
      otp: string;
      role: 'user' | 'interpreter';
      type: 'email';
    }
  | {
      phone: string;
      email?: never;
      otp: string;
      role: 'user' | 'interpreter';
      type: 'phone';
    };

interface ILoginPayload {
  user_name: string;
  password: string;
  deviceToken?: string;
}

interface ISsoCheckDomainPayload {
  email: string;
}

interface ISsoCheckDomainRes {
  ssoEnabled: boolean;
  orgName?: string;
}

interface IForgotPayload {
  email?: string;
  phone?: string;
  role: string;
  type: string;
}

interface IForgotOtpPayload {
  type: string;
  role: string;
  email: string;
  phone: string;
  otp: string;
}

interface ISetNewPass {
  resetToken: string;
  new_password: string;
  confirm_password: string;
}

export interface ITimeSlot {
  from: string;
  to: string;
}

export interface IWeeklySchedule {
  day: string; // you can restrict to specific days if you want
  offDay: boolean;
  slots: ITimeSlot[];
}

export interface IAddAvailability {
  weeklySchedule?: IWeeklySchedule[];
  offDates?: string[];
  isSkipped?: boolean;
}

interface IInterpreterSignUpV2 {
  full_name: string;
  email: string;
  phone: string;
  password: string;
  confirm_password: string;
  timeZone: string;
  deviceToken?: string;
  recaptchaToken: string;
  recaptchaVersion?: 'v3' | 'v2';
  has_sms_consent?: string;
}

export const signUpMutation = async (body: FormData) => {
  const res = await axiosInstance.post<IgetSignUpQuery>(
    endpoints.auth.user.signUp,
    body,
    uploadRequestConfig
  );

  return res;
};

export const verifyOtpApi = async (body: TVerifyPayload) => {
  const res = await axiosInstance.post<IOtpVerifyRes>(endpoints.auth.user.verifyOtp, body);
  return res.data;
};

export const resendEmailOtpApi = async (body: { email: string; role: string; type: string }) => {
  const res = await axiosInstance.post(endpoints.auth.user.resendOtpEmail, body);
  return res.data;
};

export const resendPhoneOtpApi = async (body: { phone: string; role: string; type: string }) => {
  const res = await axiosInstance.post(endpoints.auth.user.resendOtpEmail, body);
  return res.data;
};

export const createBusinessApi = async (formData: FormData) => {
  const res = await axiosInstance.post(
    endpoints.onBoard.user.businessCreate,
    formData,
    uploadRequestConfig
  );
  return res.data;
};

export const loginUserApi = async (body: ILoginPayload) => {
  const res = await axiosInstance.post<ILoginRes>(endpoints.auth.user.login, {
    ...body,
    deviceType: 'Web',
  });
  return res.data;
};

export const checkSsoDomainApi = async (body: ISsoCheckDomainPayload) => {
  const res = await axiosInstance.post<ISsoCheckDomainRes>(endpoints.sso.checkDomain, body);
  return res.data;
};

interface ISsoInitiatePayload {
  domain: string;
  platform: 'web';
}

interface ISsoInitiateRes {
  authorizationURL: string;
}

export const initiateSsoApi = async (params: ISsoInitiatePayload) => {
  const res = await axiosInstance.get<ISsoInitiateRes>(endpoints.sso.initiate, {
    // exchange=code: the server sends /sso/callback a one-time code, never a login token
    params: { ...params, exchange: 'code' },
  });
  return res.data;
};

interface ISsoExchangeRes {
  status: number;
  message: string;
  data: { token: string; userId: string; name: string; email: string };
}

/** Swaps the one-time code from /sso/callback for the login token (once, within 2 minutes). */
export const exchangeSsoCodeApi = async (code: string) => {
  const res = await axiosInstance.post<ISsoExchangeRes>(
    endpoints.sso.exchange,
    { code },
    { headers: { 'x-suppress-toast': 'true' } }
  );
  return res.data;
};

export const forgotpassApi = async (body: IForgotPayload) => {
  const res = await axiosInstance.post(endpoints.auth.forgotPass, body);
  return res.data;
};

export const forgotOtpVerifyApi = async (body: IForgotOtpPayload) => {
  const res = await axiosInstance.post<IVerifyOtpForgot>(endpoints.auth.verifyForgotOtp, body);
  return res.data;
};

export const setNewPassForgotApi = async (body: ISetNewPass) => {
  const res = await axiosInstance.post(endpoints.auth.setNewPassForgot, body, {
    headers: {
      'x-access-token': body.resetToken,
    },
  });
  return res.data;
};

export const signupInterpreterApi = async (body: FormData) => {
  const res = await axiosInstance.post<IInterSignupRes>(
    endpoints.auth.interpreter.signUp,
    body,
    uploadRequestConfig
  );
  return res.data;
};

export const signupInterpreterApiV2 = async (body: IInterpreterSignUpV2) => {
  const res = await axiosInstance.post<IInterSignupRes>(endpoints.auth.interpreter.signUpV2, {
    ...body,
    deviceType: 'Web',
  });
  return res.data;
};

export const verifyPersonaStatusApi = async (id: string) => {
  const res = await axiosInstance.post<IPersonaVerify>(
    endpoints.onBoard.interpreter.verifyPersonaStatus,
    {
      reference_id: id,
    }
  );
  return res.data;
};

export const addAvailabilityInterpreterApi = async (body: IAddAvailability) => {
  const res = await axiosInstance.post(endpoints.onBoard.interpreter.setAvailability, body);
  return res.data;
};

export const loginInterpreterApi = async (body: ILoginPayload) => {
  const res = await axiosInstance.post<ILoginnterpreterRes>(endpoints.auth.interpreter.login, {
    ...body,
    deviceType: 'Web',
  });
  return res.data;
};

export const logoutApi = async (role?: string, deviceToken?: string) => {
  const url = role === 'user' ? endpoints.auth.user.logout : endpoints.auth.interpreter.logout;
  const res = await axiosInstance.get(url, {
    params: deviceToken ? { deviceToken } : undefined,
    headers: {
      'x-suppress-toast': 'true',
      'x-skip-401-redirect': 'true',
    },
  });
  return res.data;
};
