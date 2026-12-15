// Route-level pages, code-split per route. Shared by App.jsx (routing) and
// main.jsx (preloads the current page before the first render — avoids the
// spinner → page swap that shifted the layout).
import { lazyWithPreload } from './utils/lazyWithPreload.jsx'

export const Home = lazyWithPreload(() => import('./pages/Home'))
export const HowItWorks = lazyWithPreload(() => import('./pages/HowItWorks'))
export const Register = lazyWithPreload(() => import('./pages/Register'))
export const ThankYou = lazyWithPreload(() => import('./pages/ThankYou'))
export const PrivacyTrust = lazyWithPreload(() => import('./pages/PrivacyTrust'))
export const ContactFaq = lazyWithPreload(() => import('./pages/ContactFaq'))
export const SignUp = lazyWithPreload(() => import('./pages/SignUp'))
export const SignIn = lazyWithPreload(() => import('./pages/SignIn'))
export const ForgotPassword = lazyWithPreload(() => import('./pages/ForgotPassword'))
export const VerifyEmail = lazyWithPreload(() => import('./pages/VerifyEmail'))
export const NotFound = lazyWithPreload(() => import('./pages/NotFound'))
export const Dashboard = lazyWithPreload(() => import('./pages/Dashboard'))
export const Blog = lazyWithPreload(() => import('./pages/Blog/Blog'))
export const BlogPost = lazyWithPreload(() => import('./pages/Blog/BlogPost'))

const STATIC_ROUTES = {
  '/': Home,
  '/how-it-works': HowItWorks,
  '/register': Register,
  '/thank-you': ThankYou,
  '/privacy-trust': PrivacyTrust,
  '/contact-faq': ContactFaq,
  '/sign-up': SignUp,
  '/sign-in': SignIn,
  '/forgot-password': ForgotPassword,
  '/verify-email': VerifyEmail,
  '/dashboard': Dashboard,
  '/blog': Blog,
}

/** Loads the page chunk for `pathname`; resolves even if loading fails. */
export function preloadRoute(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  const page = STATIC_ROUTES[path] ?? (/^\/blog\/[^/]+$/.test(path) ? BlogPost : NotFound)
  return page.preload().catch(() => {})
}
