<script setup lang="ts">
/*
 * The site in edit mode, drawn in HTML, in a browser window. `inline` clicks into a Sign and types,
 * as its template allows; `add` turns edit mode on and adds a Sign; `style` picks its second style;
 * `publish` happens on two laptops, the client's and a visitor's, so the client's draft and the
 * visitor's notice can be told apart. Each laptop's screen is one element, so a recording could go
 * in its place. `t` is the ms since this part of the step began.
 */
const props = defineProps<{ step: 'inline' | 'add' | 'style' | 'publish', t: number, labels: { editor: string, visitor: string, address: string } }>()
const at = (ms: number) => props.t >= ms
const NEW_TEXT = 'Christmas cheese'
const OLD_TEXT = 'Cheese, cut to order'
const INLINE = ' daily'

type Scene = {
  cursor?: string
  clicks: number[]
  editing: boolean
  sign?: 'chalk' | 'ticket'
  status?: 'new' | 'Draft' | 'Live'
  dialog?: boolean
  select?: 'closed' | 'open'
  picked?: string
  tab?: 'ui'
  list?: boolean
  text: string
  selected?: boolean
  visitor?: boolean
  notice?: boolean
  seen?: string
  typing?: boolean
}

const scene = computed<Scene>(() => {
  if (props.step === 'inline') {
    const typed = Math.max(0, Math.min(INLINE.length, Math.floor((props.t - 1500) / 75)))
    return {
      clicks: [1000],
      cursor: at(500) ? 'text' : undefined,
      editing: true,
      sign: 'chalk',
      status: at(1000) ? 'Draft' : undefined,
      text: OLD_TEXT + INLINE.slice(0, typed),
      typing: at(1000)
    }
  }
  if (props.step === 'add') {
    const added = at(5300)
    return {
      clicks: [1000, 2300, 3500, 4300, 5300, 6300],
      cursor: !at(500) ? undefined : !at(1600) ? 'edit' : !at(3000) ? 'plus' : !at(3900) ? 'select' : !at(4800) ? 'chalk' : !at(5800) ? 'add' : 'draft',
      editing: at(1000),
      dialog: at(2450) && !added,
      select: at(3500) && !at(4300) ? 'open' : 'closed',
      picked: at(4300) ? 'Chalkboard' : 'Default',
      sign: added ? 'chalk' : undefined,
      status: !added ? undefined : at(6300) ? 'Draft' : 'new',
      text: OLD_TEXT
    }
  }
  if (props.step === 'style') {
    return {
      clicks: [1400, 2300, 3200],
      cursor: !at(1000) ? undefined : !at(1900) ? 'tab-ui' : !at(2800) || at(3200) ? 'select' : 'ticket',
      editing: true,
      sign: at(3200) ? 'ticket' : 'chalk',
      status: 'Draft',
      tab: at(1400) ? 'ui' : undefined,
      list: at(2300) && !at(3200),
      text: OLD_TEXT
    }
  }
  // The client edits the live sign and publishes; then the visitor's laptop
  const typed = Math.max(0, Math.min(NEW_TEXT.length, Math.floor((props.t - 1500) / 75)))
  const published = at(4200)
  const visitor = at(5000)
  return {
    clicks: [1100, 4200, 7200],
    cursor: !at(600) ? undefined : !at(3600) ? 'text' : !visitor ? 'publish' : !at(6400) ? undefined : 'update',
    editing: true,
    sign: 'ticket',
    status: at(1500) && !published ? 'Draft' : 'Live',
    text: at(1500) ? NEW_TEXT.slice(0, typed) : OLD_TEXT,
    selected: at(1100) && !at(1500),
    visitor,
    notice: at(5900) && !at(7200),
    seen: at(7200) ? NEW_TEXT : OLD_TEXT
  }
})

const clicking = computed(() => scene.value.clicks.some(ms => props.t >= ms && props.t < ms + 260))

// The pointer goes to the middle of the element it's after
const root = useTemplateRef<HTMLElement>('root')
const point = ref<{ x: number, y: number }>()
function place() {
  const target = scene.value.cursor && root.value?.querySelector<HTMLElement>(`[data-c="${scene.value.cursor}"]`)
  if (!root.value || !target) {
    return
  }
  const box = root.value.getBoundingClientRect()
  const rect = target.getBoundingClientRect()
  point.value = { x: rect.left - box.left + Math.min(rect.width / 2, 60), y: rect.top - box.top + rect.height / 2 }
}
watch(() => [scene.value.cursor, scene.value.dialog, scene.value.select, scene.value.tab, scene.value.list, scene.value.status, scene.value.notice], () => nextTick(place), { flush: 'post' })
let observer: ResizeObserver | undefined
onMounted(() => {
  place()
  observer = new ResizeObserver(() => place())
  observer.observe(root.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div
    ref="root"
    class="ds-admin"
    :class="{ 'ds-two': step === 'publish', 'ds-at-visitor': scene.visitor }"
    aria-hidden="true"
  >
    <div class="ds-track">
      <div
        v-for="who in step === 'publish' ? ['editor', 'visitor'] as const : ['editor'] as const"
        :key="who"
        class="ds-device"
      >
        <small
          v-if="step === 'publish'"
          class="ds-who"
        >{{ who === 'editor' ? labels.editor : labels.visitor }}</small>
        <div class="ds-laptop">
          <div class="ds-window">
            <div class="ds-browser">
              <i /><i /><i />
              <span class="ds-url">{{ labels.address }}</span>
              <em
                v-if="who === 'editor' && scene.editing"
                class="ds-badge"
              >Edit mode</em>
            </div>
            <div
              v-if="who === 'editor'"
              class="ds-bar"
            >
              <b
                class="ds-done"
                data-c="edit"
              >{{ scene.editing ? 'Done' : 'Edit' }}</b>
            </div>
            <div class="ds-site">
              <div
                v-if="who === 'visitor' && scene.notice"
                class="ds-notice"
              >
                <span>The content on this page is outdated</span>
                <b data-c="update">Update</b>
              </div>
              <div class="ds-site-head">
                Home
              </div>
              <div class="ds-page">
                <h4>Welcome to CWA</h4>
                <p
                  v-if="who === 'visitor'"
                  class="ds-sign ds-ticket"
                  :class="{ 'ds-fresh': scene.seen === NEW_TEXT }"
                >
                  {{ scene.seen }}
                </p>
                <div
                  v-else-if="!scene.sign"
                  class="ds-empty"
                  :class="{ 'ds-off': !scene.editing }"
                >
                  <i data-c="plus" />
                </div>
                <p
                  v-else
                  class="ds-sign"
                  :class="[`ds-${scene.sign}`, { 'ds-is-live': scene.status === 'Live', 'ds-is-draft': scene.status === 'Draft' || scene.status === 'new' }]"
                  data-c="text"
                >
                  <span :class="{ 'ds-sel': scene.selected }">{{ scene.text }}</span><b
                    v-if="scene.typing || (step === 'publish' && at(1500) && scene.text.length < NEW_TEXT.length)"
                    class="ds-caret"
                  />
                </p>
              </div>
            </div>
            <div
              v-if="who === 'editor' && scene.status"
              class="ds-manager"
            >
              <div class="ds-tabs">
                <span
                  data-c="tab-ui"
                  :class="{ 'ds-on': scene.tab === 'ui' }"
                >UI</span><span>Order</span><span :class="{ 'ds-on': !scene.tab }">Publish</span><span>Info</span>
                <em
                  class="ds-status"
                  :class="`ds-${scene.status}`"
                >{{ scene.status === 'new' ? 'Not saved' : scene.status }}</em>
                <b
                  v-if="scene.status === 'new'"
                  class="ds-btn"
                  data-c="draft"
                >+ Draft</b>
                <b
                  v-else-if="scene.status === 'Draft'"
                  class="ds-btn"
                  data-c="publish"
                >Publish now</b>
              </div>
              <div
                v-if="scene.tab === 'ui'"
                class="ds-field"
              >
                <label>Style</label>
                <span
                  class="ds-select"
                  data-c="select"
                >{{ scene.sign === 'ticket' ? 'Price ticket' : 'Chalkboard' }}</span>
                <ul
                  v-if="scene.list"
                  class="ds-options"
                >
                  <li>Default</li>
                  <li class="ds-on">
                    Chalkboard
                  </li>
                  <li data-c="ticket">
                    Price ticket
                  </li>
                </ul>
              </div>
            </div>
            <div
              v-if="who === 'editor' && scene.dialog"
              class="ds-dialog"
            >
              <div class="ds-dialog-panel">
                <h5>Add a component</h5>
                <div class="ds-dialog-name">
                  <svg
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  ><path d="M12 13v8M12 3v3M18 6a2 2 0 0 1 1.4.6l2.3 2.4-2.3 2.4A2 2 0 0 1 18 12H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" /></svg>
                  <div>
                    <b>Sign</b>
                    <small>One line on a shop sign</small>
                  </div>
                </div>
                <div class="ds-field">
                  <label>Style</label>
                  <span
                    class="ds-select"
                    :class="{ 'ds-open': scene.select === 'open' }"
                    data-c="select"
                  >{{ scene.picked }}</span>
                  <ul
                    v-if="scene.select === 'open'"
                    class="ds-options"
                  >
                    <li class="ds-on">
                      Default
                    </li>
                    <li data-c="chalk">
                      Chalkboard
                    </li>
                  </ul>
                </div>
                <div class="ds-dialog-foot">
                  <span>Cancel</span>
                  <b
                    class="ds-btn"
                    data-c="add"
                  >Add</b>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <svg
      v-if="point && scene.cursor"
      class="ds-pointer"
      :class="{ 'ds-clicking': clicking }"
      :style="{ translate: `${point.x}px ${point.y}px` }"
      viewBox="0 0 16 22"
      width="16"
      height="22"
    ><path
      d="M1 1v17l4.5-4.2 3 6.7 2.8-1.2-3-6.6H14z"
      fill="#fff"
      stroke="#111"
      stroke-width="1.3"
      stroke-linejoin="round"
    /></svg>
  </div>
</template>
