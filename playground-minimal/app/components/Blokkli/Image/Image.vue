<template>
  <figure
    class="demo-image-block"
    :class="{ 'demo-image-block--rounded': options.rounded }"
  >
    <img :src="src" :alt="alt" loading="lazy" />
    <figcaption v-if="caption" v-blokkli-editable:caption>
      {{ caption }}
    </figcaption>
    <p v-blokkli-editable:alt class="demo-image-block__alt">
      Alt text: {{ alt }}
    </p>
  </figure>
</template>

<script lang="ts" setup>
import { defineBlokkli } from '#imports'

const { options } = defineBlokkli({
  bundle: 'image',
  editor: {
    icon: 'bk_mdi_image',
  },
  options: {
    rounded: {
      type: 'checkbox',
      label: 'Rounded corners',
      default: true,
    },
  },
})

defineProps<{
  src: string
  alt: string
  caption?: string
}>()
</script>

<style scoped>
.demo-image-block {
  margin: 22px 0 30px;
}

.demo-image-block img {
  display: block;
  width: 100%;
  max-height: 520px;
  object-fit: cover;
  background: #e0e7df;
}

.demo-image-block--rounded img {
  border-radius: 12px;
}

.demo-image-block figcaption {
  margin-top: 10px;
  color: #516258;
  font-size: 13px;
}

.demo-image-block__alt {
  margin: 4px 0 0;
  color: #89938b;
  font-size: 11px;
}
</style>
