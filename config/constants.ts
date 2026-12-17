import { getCookie } from '@/lib/functions/storage.lib';

export const maxFileSize = 2000000;

// ─── Brand Colors & Tokens ───────────────────────────────────────────────────
export const navy = '#14124E';
export const navyMid = '#1e1a6e';
export const blue = '#007BFF';
export const blueLight = '#60aaff';
export const bluePale = '#E8F3FF';
export const lavender = '#C3A3FF';
export const lavenderPale = '#F3EEFF';
export const offWhite = '#F8F9FE';
export const textBody = '#3D3B6E';
export const textMuted = '#8885B0';
export const border = 'rgba(20,18,78,0.10)';
export const shadowMd = '0 6px 28px rgba(20,18,78,0.12)';
export const shadowLg = '0 16px 48px rgba(20,18,78,0.16)';

export const siteUrl = 'https://speakwide.com';

export const sitemapStaticPages = [
  { url: '/', priority: '1.0', changefreq: 'weekly' },
  { url: '/about/', priority: '0.8', changefreq: 'monthly' },
  { url: '/insights/', priority: '0.9', changefreq: 'daily' },
  { url: '/privacy/', priority: '0.4', changefreq: 'yearly' },
  { url: '/terms/', priority: '0.4', changefreq: 'yearly' },
  { url: '/auth/sign-up/', priority: '0.7', changefreq: 'monthly' },
];

export const supportPhone = '+13053308071';
export const supportEmail = 'customerservice@speakwide.com';
export const supportEmailSubject = 'Speakwide Support Request';

export const storageKeys = {
  cookies: {
    jwtToken: process.env.NEXT_APP_TOKEN_NAME as string,
    refreshToken: `${process.env.NEXT_APP_TOKEN_NAME}-refresh`,
    userRole: `${process.env.NEXT_APP_PROJECT_NAME}-role`,
    onBoardToken: `${process.env.NEXT_APP_TOKEN_NAME}-onboard`,
    fcmToken: `${process.env.NEXT_APP_TOKEN_NAME}-fcm`,
  },
  localStorage: {},
  sessionStorage: {
    onBoardData: `${process.env.NEXT_APP_PROJECT_NAME}-onboard`,
    otpEmail: `${process.env.NEXT_APP_PROJECT_NAME}-email`,
    otpPhone: `${process.env.NEXT_APP_PROJECT_NAME}-phone`,
    forgotOtp: `${process.env.NEXT_APP_PROJECT_NAME}-forgot`,
    redirectUrl: `${process.env.NEXT_APP_PROJECT_NAME}-redirecturl`,
    hasSmsConsent: `${process.env.NEXT_APP_PROJECT_NAME}-sms-consent`,
  },
};
const token =
  getCookie(storageKeys.cookies.jwtToken) || getCookie(storageKeys.cookies.onBoardToken) || '';
export const queryKeys = {
  langList: ['language-list', token],
  areaOfExpertise: ['Area-of-expertise', token],
  businessList: ['business-list', token],
  interpreterProfileData: ['interpreter-profile-data', token],
  userProfoleData: ['user-profile-data', token],
  interpreterSubscriptionList: ['interpreter-subscription-data'],
  interpreterSessionList: (status: string) => ['interpreter-session-list', status, token],
  clientSessionList: (status: string) => ['user-session-list', status, token],
  interpreterSessionDetail: (id: string) => ['interpreter-session-details', id, token],
  interpreterPublicProfile: (id: string) => ['interpreter-public-profile', id, token],
  sessionAdjustment: (id: string) => ['session-adjustment', id, token],
  pendingAdjustments: ['pending-session-adjustments', token],
  chatThreads: ['session-chat-threads', token],
  chatMessages: (sessionId: string) => ['session-chat-messages', sessionId, token],
  chatState: (sessionId: string) => ['session-chat-state', sessionId, token],
  chatUnreadCount: ['session-chat-unread-count', token],
  userSessionList: (status: string) => ['user-session-list', status, token],
  userSubscriptionList: ['subscription-user-list', token],
  userPriceList: ['subscription-price-user-list', token],
  listCard: ['userCardsList', token],
  listBank: ['list-bank', token],
  listBankAccount: ['list-bank-account', token],
  addBankLink: ['add-bank-account', token],
  createSetupIntent: ['create-setup-intent', token],
  sessionFormat: ['session-format', token],
  pricingPlanList: (type: string) => ['pricing-plan-list', type, token],
  notificationListAll: ['notifications-list-all', token],
  unreadNotificationCount: ['unread-count', token],
  listFavourite: ['list-all-favourites', token],
  userDisputeList: (status: string) => ['list-dispute-user-all', token, status],
  invitationList: ['list-invited-users', token],
};

// const token = getCookie(storageKeys.cookies.jwtToken);
