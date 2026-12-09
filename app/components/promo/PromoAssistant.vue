<script setup lang="ts">
// A chat with an assistant beside the page it changed: the request, the reply, and the shop's home page with
// the new sign marked as a draft. A still picture; `label` describes it to screen readers.
defineProps<{ ask: string, reply: string, sign: string, draft: string, label: string }>()
</script>

<template>
  <figure
    class="asst"
    role="img"
    :aria-label="label"
  >
    <div
      class="asst-chat"
      aria-hidden="true"
    >
      <p class="asst-you">
        {{ ask }}
      </p>
      <p class="asst-reply">
        <UIcon
          name="i-heroicons-sparkles-20-solid"
          class="asst-mark"
        />
        <span>{{ reply }}</span>
      </p>
    </div>
    <div
      class="asst-page"
      aria-hidden="true"
    >
      <div class="asst-bar">
        <i /><i /><i />
        <span>cheeseandco.example</span>
      </div>
      <div class="asst-site">
        <b class="asst-head">Cheese &amp; Co</b>
        <div class="asst-body">
          <h4>Welcome to Cheese &amp; Co</h4>
          <p class="asst-sign">
            <em>{{ draft }}</em>{{ sign }}
          </p>
          <p class="asst-old">
            Cheese, cut to order
          </p>
        </div>
      </div>
    </div>
  </figure>
</template>
