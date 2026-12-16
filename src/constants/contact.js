// Single source of truth for Magul Sakwala's public contact details.
// Change a number or link here and the footer, pages, SEO schema and
// index.html (via the Vite plugin in vite.config.js) all pick it up.
// Plain JS with no imports, so vite.config.js can import it too.
// The PHP backend (e.g. the registration confirmation email) reads the same
// details from api/contact.php — keep the two files in sync.

// Phone: +94 77 277 4022 (calls only; also used for WhatsApp)
const PHONE_COUNTRY_CODE = '94'
const PHONE_NUMBER = '772774022' // without the leading 0

/** "+94 77 277 4022" — what people see */
export const PHONE_DISPLAY = `+${PHONE_COUNTRY_CODE} ${PHONE_NUMBER.slice(0, 2)} ${PHONE_NUMBER.slice(2, 5)} ${PHONE_NUMBER.slice(5)}`

/** "+94772774022" — international format */
export const PHONE_E164 = `+${PHONE_COUNTRY_CODE}${PHONE_NUMBER}`

/** "tel:+94772774022" — for <a href> */
export const PHONE_HREF = `tel:${PHONE_E164}`

/** "+94-77-277-4022" — schema.org ContactPoint.telephone */
export const PHONE_SCHEMA = PHONE_DISPLAY.replace(/ /g, '-')

/** "94772774022" — wa.me format (no +, no spaces) */
export const WHATSAPP_NUMBER = `${PHONE_COUNTRY_CODE}${PHONE_NUMBER}`

export const SOCIAL_LINKS = {
  facebook: 'https://facebook.com/magulsakwala',
  instagram: 'https://instagram.com/magulsakwala',
  youtube: 'https://youtube.com/@magulsakwala',
  tiktok: 'https://tiktok.com/@magulsakwala',
}

/**
 * wa.me link that opens WhatsApp (app on phones, WhatsApp Web on desktop)
 * with `message` already typed in — the person only has to press Send.
 */
export function whatsappHref(message = '') {
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${WHATSAPP_NUMBER}${text}`
}

/** Website built and maintained by — shown as the credit line in the footer. */
export const DEVELOPER = {
  name: 'Ones N Zeros',
  url: 'https://onesnzeros.net',
}
