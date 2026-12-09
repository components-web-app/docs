<script setup lang="ts">
/*
 * The admin on a simple page, drawn in HTML: adding a Sign (`add`), picking its second style (`style`)
 * and editing it after it's live (`publish`). `t` is the ms since the step opened; each step starts
 * where the one before it finished.
 */
const props = defineProps<{ step: 'add' | 'style' | 'publish', t: number, labels: { visitor: string } }>()
const at = (ms: number) => props.t >= ms
const NEW_TEXT = 'Christmas cheese'
const OLD_TEXT = 'Cheese, cut to order'

type Scene = {
  cursor?: string
  clicks: number[]
  sign?: 'chalk' | 'ticket'
  status?: 'new' | 'Draft' | 'Live'
  dialog?: boolean
  select?: 'closed' | 'open'
  picked?: string
  tab?: 'ui'
  list?: boolean
  text: string
  selected?: boolean
  inset?: string
}

const scene = computed<Scene>(() => {
  if (props.step === 'add') {
    const clicks = [1300, 2600, 3500, 4400, 5600]
    const added = at(4400)
    return {
      clicks,
      cursor: !at(600) ? undefined : !at(2200) ? 'plus' : !at(3100) ? 'select' : !at(4000) ? 'chalk' : !at(5200) ? 'add' : 'draft',
      dialog: at(1450) && !added,
      select: at(2600) && !at(3500) ? 'open' : 'closed',
      picked: at(3500) ? 'Chalkboard' : 'Default',
      sign: added ? 'chalk' : undefined,
      status: !added ? undefined : at(5600) ? 'Draft' : 'new',
      text: OLD_TEXT
    }
  }
  if (props.step === 'style') {
    return {
      clicks: [2400, 3300, 4200],
      cursor: !at(2000) ? undefined : !at(2900) ? 'tab-ui' : !at(3800) || at(4200) ? 'select' : 'ticket',
      sign: at(4200) ? 'ticket' : 'chalk',
      status: 'Draft',
      tab: at(2400) ? 'ui' : undefined,
      list: at(3300) && !at(4200),
      text: OLD_TEXT
    }
  }
  const typed = Math.max(0, Math.min(NEW_TEXT.length, Math.floor((props.t - 1300) / 75)))
  const published = at(3400)
  return {
    clicks: [900, 3400],
    cursor: !at(500) ? undefined : !at(3000) ? 'text' : 'publish',
    sign: 'ticket',
    status: at(1300) && !published ? 'Draft' : 'Live',
    text: at(1300) ? NEW_TEXT.slice(0, typed) : OLD_TEXT,
    selected: at(900) && !at(1300),
    inset: at(3500) ? NEW_TEXT : OLD_TEXT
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
watch(() => [scene.value.cursor, scene.value.dialog, scene.value.select, scene.value.tab, scene.value.list, scene.value.status], () => nextTick(place), { flush: 'post' })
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
    aria-hidden="true"
  >
    <div class="ds-bar">
      <b class="ds-done">Done</b>
      <span
        v-if="scene.status"
        class="ds-chip"
      >Sign</span>
      <i class="ds-you">You</i>
      <UIcon
        name="i-heroicons-check-20-solid"
        class="ds-tick"
      />
    </div>
    <div class="ds-site">
      <div class="ds-site-head">
        Home
      </div>
      <div class="ds-page">
        <h4>Welcome to CWA</h4>
        <div
          v-if="!scene.sign"
          class="ds-empty"
        >
          <i data-c="plus" />
        </div>
        <p
          v-else
          class="ds-sign"
          :class="[`ds-${scene.sign}`, scene.status === 'Live' ? 'ds-is-live' : 'ds-is-draft']"
          data-c="text"
        >
          <span :class="{ 'ds-sel': scene.selected }">{{ scene.text }}</span><b
            v-if="step === 'publish' && at(1300) && scene.text.length < NEW_TEXT.length"
            class="ds-caret"
          />
        </p>
      </div>
      <div
        v-if="scene.inset"
        class="ds-inset"
      >
        <small>{{ labels.visitor }}</small>
        <div class="ds-page">
          <h4>Welcome to CWA</h4>
          <p
            class="ds-sign ds-ticket"
            :class="{ 'ds-fresh': at(3500) }"
          >
            {{ scene.inset }}
          </p>
        </div>
      </div>
    </div>

    <div
      v-if="scene.status"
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
      v-if="scene.dialog"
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
