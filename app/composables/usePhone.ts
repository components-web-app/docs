/** True on a phone-sized window (the marketing pages' phone layout), once the page is in the browser. */
export function usePhone() {
  const phone = ref(false)
  let query: MediaQueryList | undefined
  const update = () => phone.value = !!query?.matches
  onMounted(() => {
    query = matchMedia('(max-width: 700px)')
    update()
    query.addEventListener('change', update)
  })
  onBeforeUnmount(() => query?.removeEventListener('change', update))
  return phone
}
