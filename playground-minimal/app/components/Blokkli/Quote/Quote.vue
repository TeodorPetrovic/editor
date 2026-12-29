<template>
  <figure class="story-quote">
    <blockquote>
      <span aria-hidden="true">“</span>
      <p v-blokkli-editable:quote>{{ quote }}</p>
    </blockquote>
    <figcaption v-if="author">— {{ author }}</figcaption>
  </figure>
</template>

<script lang="ts" setup>
import { defineBlokkli } from '#imports'

defineBlokkli({
  bundle: 'quote',
})

defineProps<{
  quote: string
  author?: string
}>()
</script>

<style scoped>
.story-quote {
  margin: 34px 0 38px;
  padding: 24px 0 22px 27px;
  border-left: 2px solid #bb7755;
}

blockquote {
  margin: 0;
}

blockquote > span {
  color: #b66143;
  font-family: Georgia, serif;
  font-size: 44px;
  line-height: 0.65;
}

blockquote p {
  margin: 5px 0 0;
  color: #385344;
  font-family: 'Manrope', sans-serif;
  font-size: clamp(20px, 2.7vw, 28px);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1.5;
}

figcaption {
  margin-top: 15px;
  color: #839087;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
</style>
