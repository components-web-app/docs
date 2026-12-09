<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'

/*
 * What a step's code does, in a browser window drawn in HTML. `json` is the API's answer for a sign;
 * `inline` types into a sign on the page; `add` turns edit mode on and adds a Sign; `style` picks its
 * style; `publish` changes the sign's text and style, publishes, then shows a visitor's window,
 * where the page says it's outdated until they update it. Each window's page is one element, so a
 * recording could go in its place. `t` is the ms since this part of the step began.
 */
const props = defineProps<{
  step: 'json' | 'inline' | 'add' | 'style' | 'publish'
  t: number
  labels: { editor: string, visitor: string, address: string }
  json?: CodeSample
}>()
const at = (ms: number) => props.t >= ms
const OLD_TEXT = 'Cheese, cut to order'
const NEW_TEXT = 'Fresh brie today'
const typed = (text: string, from: number) => text.slice(0, Math.max(0, Math.floor((props.t - from) / 70)))

type Scene = {
  cursor?: string
  clicks: number[]
  editing: boolean
  sign?: 'plain' | 'chalk'
  status?: 'new' | 'Draft' | 'Live'
  dialog?: boolean
  hint?: boolean
  tab?: 'ui'
  list?: boolean
  text: string
  typing?: boolean
  selected?: boolean
  visitor?: boolean
  notice?: boolean
  seen?: { text: string, sign: 'plain' | 'chalk' }
}

const scene = computed<Scene>(() => {
  if (props.step === 'json' || props.step === 'inline') {
    return {
      clicks: [900],
      cursor: props.step === 'inline' && at(400) && !at(1500) ? 'text' : undefined,
      editing: true,
      sign: 'plain',
      status: props.step === 'inline' && at(900) ? 'Live' : undefined,
      text: typed(OLD_TEXT, 1300),
      typing: at(900)
    }
  }
  if (props.step === 'add') {
    const added = at(3600)
    return {
      clicks: [1000, 2300, 3600, 4600],
      cursor: !at(500) ? undefined : !at(1600) ? 'edit' : !at(3000) ? 'plus' : !at(4100) ? 'add' : !at(5000) ? 'draft' : undefined,
      editing: at(1000),
      dialog: at(2450) && !added,
      hint: at(2000) && !at(2300),
      sign: added ? 'plain' : undefined,
      status: !added ? undefined : at(4600) ? 'Draft' : 'new',
      text: OLD_TEXT
    }
  }
  if (props.step === 'style') {
    return {
      clicks: [1000, 2000, 3000],
      cursor: !at(500) ? undefined : !at(1500) ? 'tab-ui' : !at(2500) || at(3000) ? 'select' : 'chalk',
      editing: true,
      sign: at(3000) ? 'chalk' : 'plain',
      status: 'Draft',
      tab: at(1000) ? 'ui' : undefined,
      list: at(2000) && !at(3000),
      text: OLD_TEXT
    }
  }
  // The client changes the live sign's text and style, then publishes; then a visitor's window
  const published = at(5200)
  const visitor = at(6000)
  return {
    clicks: [900, 3000, 3700, 4400, 5200, 8200],
    cursor: !at(400) ? undefined : !at(2600) ? 'text' : !at(3300) ? 'tab-ui' : !at(4000) ? 'select' : !at(4700) ? 'chalk' : !visitor ? 'publish' : !at(7400) ? undefined : 'update',
    editing: true,
    sign: at(4400) ? 'chalk' : 'plain',
    status: at(1300) && !published ? 'Draft' : 'Live',
    tab: at(3000) && !published ? 'ui' : undefined,
    list: at(3700) && !at(4400),
    text: at(1300) ? typed(NEW_TEXT, 1300) : OLD_TEXT,
    typing: at(1300) && !at(1300 + NEW_TEXT.length * 70),
    selected: at(900) && !at(1300),
    visitor,
    notice: at(6900) && !at(8200),
    seen: at(8200) ? { text: NEW_TEXT, sign: 'chalk' } : { text: OLD_TEXT, sign: 'plain' }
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
watch(() => [scene.value.cursor, scene.value.dialog, scene.value.tab, scene.value.list, scene.value.status, scene.value.notice, scene.value.sign], () => nextTick(place), { flush: 'post' })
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
          :class="`ds-who-${who}`"
        >{{ who === 'editor' ? labels.editor : labels.visitor }}</small>
        <div class="ds-laptop">
          <div class="ds-window">
            <div class="ds-browser">
              <i /><i /><i />
              <span class="ds-url">{{ step === 'json' ? `${labels.address}/_api/component/signs/0193b7e2…` : labels.address }}</span>
              <em
                v-if="step !== 'json' && who === 'editor' && scene.editing"
                class="ds-badge"
              >Edit mode</em>
            </div>
            <pre
              v-if="step === 'json'"
              class="ds-json cb"
            ><code><span
              v-for="(line, index) in json?.lines ?? []"
              :key="index"
              :style="{ '--i': line.indent }"
            ><template
              v-for="(part, n) in line.parts"
              :key="n"
            ><i
              v-if="part[1] !== undefined"
              :class="`c${part[1]}`"
            >{{ part[0] }}</i><template v-else>{{ part[0] }}</template></template></span></code></pre>
            <template v-else>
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
                    class="ds-sign"
                    :class="[`ds-${scene.seen?.sign}`, { 'ds-fresh': scene.seen?.text === NEW_TEXT }]"
                  >
                    {{ scene.seen?.text }}
                  </p>
                  <div
                    v-else-if="!scene.sign"
                    class="ds-empty"
                    :class="{ 'ds-off': !scene.editing }"
                  >
                    <i data-c="plus">+</i>
                    <small
                      v-if="scene.hint"
                      class="ds-hint"
                    >Visitors see nothing here until a component is added. Use + to add one.</small>
                  </div>
                  <p
                    v-else
                    class="ds-sign"
                    :class="[`ds-${scene.sign}`, { 'ds-is-live': scene.status === 'Live', 'ds-is-draft': scene.status === 'Draft' || scene.status === 'new', 'ds-blank': !scene.text }]"
                    data-c="text"
                  >
                    <span :class="{ 'ds-sel': scene.selected }">{{ scene.text }}</span><b
                      v-if="scene.typing"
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
                  >{{ scene.sign === 'chalk' ? 'Chalkboard' : 'Default' }}</span>
                  <ul
                    v-if="scene.list"
                    class="ds-options"
                  >
                    <li :class="{ 'ds-on': scene.sign !== 'chalk' }">
                      Default
                    </li>
                    <li data-c="chalk">
                      Chalkboard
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
                  <div class="ds-dialog-foot">
                    <span>Cancel</span>
                    <b
                      class="ds-btn"
                      data-c="add"
                    >Add</b>
                  </div>
                </div>
              </div>
            </template>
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
