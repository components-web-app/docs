/**
 * The contact form on /support (NightContact) exists only when the site can send email
 * (`public.contact.enabled`, decided at build time). A link in a page's YAML can carry a `form` label:
 * with the form, it goes to /support#contact under that label; without it, it stays as written
 * (usually a mailto link).
 */
export type ContactLink = { label: string, to: string, form?: string }

export function useContactLinks() {
  const enabled = useRuntimeConfig().public.contact.enabled
  const toForm = (links: ContactLink[]) => links.map(link => enabled && link.form ? { label: link.form, to: '/support#contact' } : link)
  return { enabled, toForm }
}
