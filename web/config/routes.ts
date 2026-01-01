const LANDING_PAGE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const DOCS_URL = process.env.NEXT_PUBLIC_DOCS_URL || `${LANDING_PAGE}/docs`;

export const Routes = {
  landingPage: LANDING_PAGE,
  login: '/login',
  register: '/register',
  dashboard: '/dashboard',
  useCases: `${LANDING_PAGE}/use-cases`,
  quickstart: `${LANDING_PAGE}/quickstart`,
  apiDocs: DOCS_URL,
  downloadAndroidApp: `${LANDING_PAGE}/download`,
  privacyPolicy: `${LANDING_PAGE}/privacy-policy`,
  refundPolicy: `${LANDING_PAGE}/refund-policy`,
  termsOfService: `${LANDING_PAGE}/terms-of-service`,
  statusPage: process.env.NEXT_PUBLIC_STATUS_PAGE_URL || `${LANDING_PAGE}/status`,
  contribute: '/contribute',
  verifyEmail: '/verify-email',
  resetPassword: '/reset-password',
  logout: '/auth/logout',
};
