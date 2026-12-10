/**
 * The contact form on /support (NightContact) exists only when the site can send email
 * (`public.contact.enabled`, decided at build time). A link in /support's YAML can carry a `form`
 * label: with the form, it goes to the form on that page (/support#contact) under that label;
 * without it, it stays as written (/contact).
 */
export type ContactLink = { label: string, to: string, form?: string }

export function useContactLinks() {
  const enabled = useRuntimeConfig().public.contact.enabled
  const toForm = (links: ContactLink[]) => links.map(link => enabled && link.form ? { label: link.form, to: '/support#contact' } : link)
  return { enabled, toForm }
}
