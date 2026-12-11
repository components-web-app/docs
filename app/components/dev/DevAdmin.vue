<script setup lang="ts">
import type { CodeSample } from '#shared/code-samples'
import { withBase } from 'ufo'

/*
 * What a step's code does, in a browser window. `json` is the API's answer for a sign. `inline` is
 * I Like Cheese's /cheeses page, made by PrimaryPage.vue, with an empty Sign in place showing its
 * placeholder: the client clicks it, types into it and saves it as a draft. `add` and `style` are the
 * Suluguni page, made by ProductPageTemplate.vue from its ProductData: `add` opens the Add dialog, which
 * offers only the Sign, with its icon and description, and ends with the Sign picked in it; `style`
 * starts with the sign added, picks Chalkboard, saves the draft and ends with the Style menu open again
 * on it. Those are drawn in HTML. `publish` is two recordings from the I Like Cheese app on one clock: the
 * client retypes the sign and publishes it, then a visitor's window, where the page says it's outdated
 * until they update it. `t` is the ms since this part of the step began.
 */
const props = defineProps<{
  step: 'json' | 'inline' | 'add' | 'style' | 'publish'
  t: number
  labels: { editor: string, visitor: string, address: string }
  json?: CodeSample
}>()
const at = (ms: number) => props.t >= ms
const { baseURL } = useRuntimeConfig().app
const clip = (name: string) => withBase(`/clips/${name}`, baseURL)
const videos = useTemplateRef<HTMLVideoElement[]>('videos')
const still = computed(() => props.t >= 1e9)
// The scene recorded from the I Like Cheese app, if it is: its window's clip, the visitor's too (same clock), when the visitor's window comes in
const recorded = computed(() => RECORDED[props.step])
/*
 * The hand-off to the visitor's window, 0 to 1 over 0.9s of `t` around the take's `visitor`: the
 * client's window steps back and turns away, and the visitor's slides over it. `t` follows the
 * scroll, so it runs backwards too.
 */
const hand = computed(() => {
  const at = recorded.value?.visitor
  return at === undefined ? 0 : Math.min(1, Math.max(0, (props.t - at + 450) / 900))
})
/*
 * A step shown finished from the start (reduced motion, a page opened past it) never loads its clip:
 * the -end still is its poster. Once a clip has played it stays, and finishing seeks it to its end,
 * so its last frame never gives way to a poster.
 */
const played = ref(false)
const loads = computed(() => !still.value || played.value)
// Each recording shows the step's moment: its time follows `t`, forwards or back
watchEffect(() => {
  const take = recorded.value
  if (!take || !loads.value) {
    return
  }
  played.value = true
  const time = Math.min(take.seconds - 0.05, Math.max(0, props.t / 1000))
  for (const video of videos.value ?? []) {
    if (Math.abs(video.currentTime - time) > 1 / 30) {
      video.currentTime = time
    }
  }
})
// The Sign's starting text (its defaultData), on /cheeses and as it's added to a product's page
const OLD_TEXT = 'Cheese, cut to order'
const typed = (text: string, from: number, per = 70) => text.slice(0, Math.max(0, Math.floor((props.t - from) / per)))

type Scene = {
  cursor?: string
  clicks: number[]
  editing: boolean
  sign?: 'plain' | 'chalk'
  status?: 'new' | 'Draft' | 'Live'
  dialog?: boolean
  picked?: boolean
  hint?: boolean
  tab?: 'ui'
  list?: boolean
  hover?: boolean
  text: string
  typing?: boolean
  visitor?: boolean
  placeholder?: string
}

// One site, I Like Cheese: /cheeses for the first, the Suluguni product page for the rest
// Steps 5 and 6 are on /cheeses (its signs group gives the real Add dialog); 7 and 8 on Suluguni's page
const product = computed(() => !['json', 'inline', 'add'].includes(props.step))
const page = computed(() => product.value
  ? { path: '/products/suluguni', title: 'Suluguni', description: 'Mild, salty and stretchy. The cheese that melts into khachapuri.' }
  : { path: '/cheeses', title: 'Our cheeses' })

const scene = computed<Scene>(() => {
  if (props.step === 'json' || (recorded.value && props.step !== 'publish')) {
    if (recorded.value) {
      return { clicks: [], editing: true, text: '' }
    }
    return { clicks: [], editing: false, text: OLD_TEXT }
  }
  if (props.step === 'inline') {
    // An empty sign shows its placeholder: the client clicks it, types, and saves the draft
    const clicked = at(700)
    const end = 900 + OLD_TEXT.length * 70
    return {
      clicks: [700, 2900],
      cursor: !at(300) ? undefined : !at(900) ? 'text' : !at(end + 100) ? undefined : !at(3100) ? 'draft' : undefined,
      editing: true,
      sign: 'plain',
      status: !clicked ? undefined : at(2900) ? 'Draft' : 'new',
      text: typed(OLD_TEXT, 900),
      typing: clicked && !at(end),
      placeholder: 'Type the sign'
    }
  }
  if (props.step === 'add') {
    // Already in edit mode: the client clicks +, and the Add dialog offers only the Sign; it ends there,
    // the dialog open with the Sign picked and the pointer on it
    return {
      clicks: [900, 1700],
      cursor: !at(300) ? undefined : !at(1000) ? 'plus' : 'sign-row',
      editing: true,
      dialog: at(900),
      picked: at(1700),
      hint: at(300) && !at(900),
      text: OLD_TEXT
    }
  }
  if (props.step === 'style') {
    // The new sign, not saved yet: the client picks Chalkboard and saves the draft, then opens the Style
    // menu again and ends there, the pointer on Chalkboard over the restyled sign
    return {
      clicks: [700, 1400, 2100, 2900, 3700],
      cursor: !at(300) ? undefined : !at(1000) ? 'tab-ui' : !at(1700) || (at(2100) && !at(2300)) ? 'select' : !at(2100) ? 'chalk' : !at(3200) ? 'draft' : !at(4000) ? 'select' : 'chalk',
      editing: true,
      sign: at(2100) ? 'chalk' : 'plain',
      status: at(2900) ? 'Draft' : 'new',
      tab: at(700) ? 'ui' : undefined,
      list: (at(1400) && !at(2100)) || at(3700),
      hover: at(4000),
      text: OLD_TEXT
    }
  }
  // A recorded scene: the clip plays it; from the take's `visitor`, the visitor's window is in view
  const take = recorded.value!
  return { clicks: [], editing: true, visitor: take.visitor !== undefined && at(take.visitor), text: '' }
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
watch(() => [scene.value.cursor, scene.value.dialog, scene.value.picked, scene.value.tab, scene.value.list, scene.value.hover, scene.value.status, scene.value.sign], () => nextTick(place), { flush: 'post' })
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
    :class="{ 'ds-two': !!recorded?.visitorFile, 'ds-at-visitor': scene.visitor }"
    :style="recorded?.visitorFile ? { '--hand': hand } : undefined"
    aria-hidden="true"
  >
    <div class="ds-track">
      <div
        v-for="who in recorded?.visitorFile ? ['editor', 'visitor'] as const : ['editor'] as const"
        :key="who"
        class="ds-device"
      >
        <small
          v-if="recorded?.visitorFile"
          class="ds-who"
          :class="`ds-who-${who}`"
        >{{ who === 'editor' ? labels.editor : labels.visitor }}</small>
        <div class="ds-laptop">
          <div class="ds-window">
            <div class="ds-browser">
              <i /><i /><i />
              <span class="ds-url">{{ step === 'json' ? `${labels.address}/_api/component/signs/0193b7e2…` : `${labels.address}${page.path}` }}</span>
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
            <video
              v-else-if="recorded"
              ref="videos"
              class="ds-clip"
              muted
              playsinline
              preload="auto"
              width="1280"
              height="800"
              :style="recorded.focus ? { '--focus': recorded.focus } : undefined"
              :src="!loads ? undefined : clip(`${who === 'visitor' ? recorded.visitorFile : recorded.file}.mp4`)"
              :poster="clip(`${who === 'visitor' ? recorded.visitorFile : recorded.file}-${loads ? 'start' : 'end'}.webp`)"
            />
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
                <div class="ds-site-head">
                  I Like Cheese
                </div>
                <div class="ds-page">
                  <h4>{{ page.title }}</h4>
                  <p
                    v-if="page.description"
                    class="ds-desc"
                  >
                    {{ page.description }}
                  </p>
                  <div
                    v-if="!scene.sign"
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
                    <span
                      v-if="!scene.text && scene.placeholder"
                      class="ds-ph"
                    >{{ scene.placeholder }}</span><span v-else>{{ scene.text }}</span><b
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
                  >Styles</span><span>Order</span><span :class="{ 'ds-on': !scene.tab }">Publish</span><span>Info</span>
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
                    <li
                      data-c="chalk"
                      :class="{ 'ds-on': scene.sign === 'chalk', 'ds-hover': scene.hover }"
                    >
                      Chalkboard
                    </li>
                  </ul>
                </div>
              </div>
              <Transition name="ds-dlg">
                <div
                  v-if="who === 'editor' && scene.dialog"
                  class="ds-dialog"
                >
                  <div class="ds-dialog-panel">
                    <h5>Add a component</h5>
                    <div
                      class="ds-dialog-name"
                      :class="{ 'ds-picked': scene.picked }"
                      data-c="sign-row"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="26"
                        height="26"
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
                        :class="{ 'ds-off': !scene.picked }"
                        data-c="add"
                      >Add</b>
                    </div>
                  </div>
                </div>
              </Transition>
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

<style scoped>
.ds-ph {
  color: #a8a29e;
}
.ds-desc {
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.4;
  color: #57534e;
}
@media (max-width: 700px) {
  .ds-ph {
  color: #a8a29e;
}
.ds-desc {
    font-size: 11px;
  }
}
</style>
