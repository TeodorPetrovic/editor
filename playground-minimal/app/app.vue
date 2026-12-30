<script setup lang="ts">
if (import.meta.client) {
  // Keep the diff panel on in this local feature sandbox so the complete
  // editing and history workflow is available from the first visit.
  const key = 'blokkli:feature:settings:settings'
  try {
    const settings = JSON.parse(localStorage.getItem(key) || '{}')
    settings['beta:diff'] = true
    localStorage.setItem(key, JSON.stringify(settings))
  } catch {
    localStorage.setItem(key, JSON.stringify({ 'beta:diff': true }))
  }
}
</script>

<template>
  <div id="nuxt-root" class="bk-main-canvas">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
