<script setup lang="ts">
import { isLevel, LEVELS, WHATS_NEW, type AreaFilter, type Level, type QuizSet } from '~~/quiz/core'
import { newSeed } from '~~/quiz/lib/select'

const { data: manifest } = await useQuizManifest()
if (!manifest.value) {
  throw createError({ statusCode: 500, statusMessage: 'The quiz could not be loaded', fatal: true })
}

const title = 'Quiz'
const description = 'How well do you know CWA? Pick a level and answer up to ten short questions about layouts, components, the Nuxt module, the API and deploying. Every answer explains itself and links to the docs.'

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

defineOgImage('Docs.satori', {
  title: 'How well do you know CWA?',
  description
})

const { progress, rememberChoice } = useQuizProgress()

const level = ref<Level>('beginner')
const topic = ref<AreaFilter>('all')

onMounted(() => {
  const last = progress.value.last
  if (last && isLevel(last.level)) {
    level.value = last.level
    topic.value = last.topic
  } else {
    // First visit: the first level that has questions yet.
    level.value = LEVELS.find(l => manifest.value?.counts[l]?.all) ?? 'beginner'
  }
})

const levels = computed(() => manifest.value?.config.levels ?? [])
const counts = computed(() => manifest.value?.counts[level.value])
const poolSize = computed(() => counts.value?.[topic.value] ?? 0)
const minTopicFamilies = computed(() => manifest.value?.config.minTopicFamilies ?? 8)
const someTopicsClosed = computed(() => manifest.value?.config.areas.some(a => (counts.value?.[a.id] ?? 0) < minTopicFamilies.value))

// A topic that isn't offered at the chosen level falls back to Everything.
watch(counts, (c) => {
  if (c && topic.value !== 'all' && (c[topic.value] ?? 0) < minTopicFamilies.value) {
    topic.value = 'all'
  }
})

// The level cards are one radiogroup with a roving tabindex.
const group = useTemplateRef<HTMLElement>('group')

function onCardKeydown(event: KeyboardEvent, id: Level) {
  const ids = levels.value.map(l => l.id)
  const at = ids.indexOf(id)
  let target: Level | undefined
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    target = ids[(at + 1) % ids.length]
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    target = ids[(at - 1 + ids.length) % ids.length]
  } else if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault()
    level.value = id
    return
  }
  if (target) {
    event.preventDefault()
    level.value = target
    group.value?.querySelector<HTMLElement>(`[data-level="${target}"]`)?.focus()
  }
}

function start() {
  rememberChoice(level.value, topic.value)
  return navigateTo({ path: '/quiz/play', query: { level: level.value, topic: topic.value, seed: newSeed() } })
}

// What's new and the tracks: questions from every level, on the latest releases or on one job or
// background. Each is offered once it has enough families that two quizzes don't repeat each other;
// in dev a closed one shows too, with its count.
const isDev = import.meta.dev
const tracks = computed(() => {
  const config = manifest.value?.config
  if (!config) return []
  const familiesIn = (set: QuizSet) => manifest.value?.counts[set]?.all ?? 0
  const all = [
    { id: WHATS_NEW as QuizSet, title: config.whatsNew.title, blurb: config.whatsNew.blurb, icon: 'i-heroicons-sparkles', badge: 'For existing projects', minFamilies: config.whatsNew.minFamilies, families: familiesIn(WHATS_NEW) },
    ...(config.tracks ?? []).map(t => ({ id: t.id as QuizSet, title: t.title, blurb: t.blurb, icon: t.icon ?? 'i-heroicons-academic-cap', badge: undefined, minFamilies: t.minFamilies, families: familiesIn(t.id) }))
  ]
  return all.filter(t => isDev || t.families >= t.minFamilies)
})

function startSet(set: QuizSet) {
  return navigateTo({ path: '/quiz/play', query: { level: set, topic: 'all', seed: newSeed() } })
}

const QUESTION_TYPES = [
  { icon: 'i-heroicons-list-bullet', title: 'Multiple choice', text: 'One right answer, and wrong ones that sound right.' },
  { icon: 'i-heroicons-check-badge', title: 'Choose every right answer', text: 'More than one is right. Tick all of them, and only them.' },
  { icon: 'i-heroicons-cursor-arrow-rays', title: 'Pick the line', text: 'Real code from the docs. Click the line that does the job.' },
  { icon: 'i-heroicons-bug-ant', title: 'Spot the mistake', text: 'One line is wrong in a way the docs warn about. Find it.' }
]
</script>

<template>
  <UContainer class="*:max-w-[90rem]">
    <div class="pt-6">
      <UButton
        to="/getting-started"
        label="Back to docs"
        icon="i-heroicons-arrow-left"
        color="neutral"
        variant="link"
        size="sm"
        class="px-0"
      />
    </div>
    <UPageHero
      title="How well do you know CWA?"
      description="Up to ten short questions, drawn at random from a bank, so each quiz is different. Every answer explains itself and links to the docs. Expert questions come straight from the source code."
      :ui="{ container: 'px-0 sm:px-0 lg:px-0 py-12 sm:py-16 lg:py-20', wrapper: 'text-left', headline: 'justify-start', description: 'justify-start max-w-3xl' }"
    >
      <template #headline>
        <UBadge
          label="Quiz"
          variant="subtle"
          icon="i-heroicons-academic-cap"
        />
      </template>
    </UPageHero>

    <div class="grid gap-3 pb-10 sm:grid-cols-2 lg:grid-cols-4">
      <div
        v-for="type in QUESTION_TYPES"
        :key="type.title"
        class="flex gap-3 rounded-lg border border-default p-4"
      >
        <UIcon
          :name="type.icon"
          class="mt-0.5 size-5 shrink-0 text-primary"
          aria-hidden="true"
        />
        <div>
          <p class="font-semibold text-highlighted">
            {{ type.title }}
          </p>
          <p class="text-sm text-muted">
            {{ type.text }}
          </p>
        </div>
      </div>
    </div>

    <section
      aria-labelledby="quiz-level-heading"
      class="flex flex-col gap-4 pb-8"
    >
      <h2
        id="quiz-level-heading"
        class="text-xl font-semibold text-highlighted"
      >
        Pick a level
      </h2>
      <div
        ref="group"
        role="radiogroup"
        aria-labelledby="quiz-level-heading"
        class="grid gap-4 sm:grid-cols-2"
      >
        <QuizLevelCard
          v-for="item in levels"
          :key="item.id"
          :data-level="item.id"
          role="radio"
          :aria-checked="level === item.id"
          :tabindex="level === item.id ? 0 : -1"
          :level="item"
          :count="manifest?.counts[item.id]?.all ?? 0"
          :selected="level === item.id"
          :passed="progress.passed.includes(item.id)"
          :best="progress.best[item.id]"
          @click="level = item.id"
          @keydown="onCardKeydown($event, item.id)"
        />
      </div>
    </section>

    <section class="flex flex-col gap-6 pb-20">
      <QuizTopicFilter
        v-if="manifest"
        v-model="topic"
        :areas="manifest.config.areas"
        :counts="counts"
        :min="minTopicFamilies"
      />
      <p
        v-if="someTopicsClosed"
        class="-mt-4 text-sm text-muted"
      >
        A topic opens once it has {{ minTopicFamilies }} questions at the level, so its quiz doesn't repeat itself.
      </p>
      <div class="flex flex-wrap items-center gap-4">
        <UButton
          label="Start the quiz"
          size="xl"
          trailing-icon="i-heroicons-arrow-right"
          :disabled="!poolSize"
          @click="start"
        />
        <p
          v-if="!poolSize"
          class="text-sm text-muted"
        >
          No questions for this level and topic yet.
        </p>
      </div>
    </section>

    <section
      v-if="tracks.length"
      aria-labelledby="quiz-tracks-heading"
      class="-mt-8 flex flex-col gap-4 pb-20"
    >
      <div>
        <h2
          id="quiz-tracks-heading"
          class="text-xl font-semibold text-highlighted"
        >
          Or pick a theme
        </h2>
        <p class="mt-1 text-sm text-muted">
          Questions from every level, for one job, one background or the latest releases.
        </p>
      </div>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <QuizTrackCard
          v-for="track in tracks"
          :key="track.id"
          :title="track.title"
          :blurb="track.blurb"
          :icon="track.icon"
          :badge="track.badge"
          :families="track.families"
          :min-families="track.minFamilies"
          :passed="progress.passed.includes(track.id)"
          :best="progress.best[track.id]"
          @start="startSet(track.id)"
        />
      </div>
    </section>
  </UContainer>
</template>
