import { PHONE_SCHEMA, SOCIAL_LINKS } from '../constants/contact.js'

export const SITE_URL = 'https://magulsakwala.lk'
export const SITE_NAME = 'Magul Sakwala'
export const DEFAULT_TITLE = 'Sri Lankan Marriage Proposals | Magul Sakwala'
export const DEFAULT_DESCRIPTION =
  "Sri Lanka's private marriage proposal service. Trusted introductions for Sinhala, Tamil and Muslim families. Register free — your details stay private."
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`
export const DEFAULT_LOCALE = 'en_US'
export const ALTERNATE_LOCALES = ['si_LK', 'ta_LK']
export const CONTACT_PHONE = PHONE_SCHEMA
export const SOCIAL_URLS = [SOCIAL_LINKS.facebook, SOCIAL_LINKS.instagram]

export function absoluteUrl(path = '/') {
  if (!path.startsWith('/')) path = `/${path}`
  return `${SITE_URL}${path === '/' ? '' : path}`
}
