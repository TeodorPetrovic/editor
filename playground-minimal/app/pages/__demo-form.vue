<template>
  <main class="demo-form">
    <p class="demo-form__eyebrow">Fieldnote editor sandbox</p>
    <h1>{{ title }}</h1>
    <form @submit.prevent="save">
      <label v-for="field in fields" :key="field.name">
        <span>{{ field.label }}</span>
        <textarea
          v-if="field.multiline"
          v-model="values[field.name]"
          rows="5"
        />
        <input v-else v-model="values[field.name]" />
      </label>
      <p class="demo-form__hint">
        This local form saves into the demo editor state and reloads the canvas.
      </p>
      <div class="demo-form__actions">
        <button type="button" class="demo-form__cancel" @click="close">
          Cancel
        </button>
        <button type="submit">Save changes</button>
      </div>
    </form>
  </main>
</template>

<script lang="ts" setup>
import { computed, onMounted, reactive } from 'vue'
import { useRoute } from '#imports'
import { getBlocks, getEntityLabel } from '../../helpers/blogContent'
import type { FieldListItem } from '#blokkli/types'

type DemoState = {
  blocks: FieldListItem[]
  label: string
  bundleLabel: string
}

const route = useRoute()
const queryValue = (key: string) => {
  const value = route.query[key]
  return Array.isArray(value) ? value[0] || '' : value || ''
}

const formType = queryValue('form')
const entityUuid = queryValue('entityUuid')
const uuid = queryValue('uuid')
const bundle = queryValue('bundle')
const title = computed(() => {
  if (formType === 'entity:edit') return 'Edit story details'
  if (bundle === 'title') return 'Edit heading'
  if (bundle === 'text') return 'Edit paragraph'
  if (bundle === 'quote') return 'Edit pull quote'
  if (bundle === 'image') return 'Edit image'
  return 'Edit content block'
})

const fields = computed(() => {
  if (formType === 'entity:edit')
    return [{ name: 'label', label: 'Page title', multiline: false }]
  if (bundle === 'title')
    return [{ name: 'title', label: 'Heading', multiline: false }]
  if (bundle === 'text')
    return [{ name: 'text', label: 'Text', multiline: true }]
  if (bundle === 'quote') {
    return [
      { name: 'quote', label: 'Quote', multiline: true },
      { name: 'author', label: 'Author', multiline: false },
    ]
  }
  if (bundle === 'image') {
    return [
      { name: 'alt', label: 'Alt text', multiline: false },
      { name: 'caption', label: 'Caption', multiline: false },
    ]
  }
  return [{ name: 'text', label: 'Text', multiline: true }]
})

const values = reactive<Record<string, string>>({})
const stateKey = computed(() => `fieldnote-demo:${entityUuid}`)

onMounted(() => {
  const label = getEntityLabel(entityUuid)
  const stored = localStorage.getItem(stateKey.value)
  const state: DemoState = stored
    ? (JSON.parse(stored) as DemoState)
    : { blocks: getBlocks(entityUuid), ...label }
  const block = state.blocks.find((item) => item.uuid === uuid)
  for (const field of fields.value) {
    values[field.name] =
      formType === 'entity:edit'
        ? state.label
        : String(block?.props?.[field.name] ?? '')
  }
})

function post(action: 'SAVE' | 'CANCEL') {
  window.parent.postMessage(
    { event: 'BLOKKLI', action },
    window.location.origin,
  )
}

function close() {
  post('CANCEL')
}

function save() {
  const stored = localStorage.getItem(stateKey.value)
  const label = getEntityLabel(entityUuid)
  const state: DemoState = stored
    ? (JSON.parse(stored) as DemoState)
    : { blocks: getBlocks(entityUuid), ...label }

  if (formType === 'entity:edit') {
    state.label = values.label || state.label
  } else {
    let block = state.blocks.find((item) => item.uuid === uuid)
    if (!block && bundle) {
      block = {
        uuid: `demo-${Date.now()}`,
        bundle,
        isVisible: true,
        editContext: { isNew: true, isPublished: false },
        props: {},
      }
      state.blocks.push(block)
    }
    if (block) block.props = { ...(block.props || {}), ...values }
  }

  localStorage.setItem(stateKey.value, JSON.stringify(state))
  post('SAVE')
}
</script>

<style scoped>
.demo-form {
  min-height: 100vh;
  padding: 30px;
  background: #fbfaf7;
  color: #25372e;
  font-family: 'DM Sans', sans-serif;
}

.demo-form__eyebrow {
  margin: 0 0 8px;
  color: #879188;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h1 {
  margin: 0 0 24px;
  font-family: 'Manrope', sans-serif;
  font-size: 28px;
  letter-spacing: -0.05em;
}

form {
  display: grid;
  gap: 18px;
}

label,
label span {
  display: block;
}

label span {
  margin-bottom: 7px;
  color: #58675e;
  font-size: 12px;
  font-weight: 700;
}

input,
textarea {
  width: 100%;
  padding: 11px 12px;
  border: 1px solid #d9dfd8;
  border-radius: 8px;
  background: white;
  color: #25372e;
  font: inherit;
  resize: vertical;
}

.demo-form__hint {
  margin: 0;
  color: #839087;
  font-size: 12px;
}

.demo-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

button {
  padding: 9px 14px;
  border: 1px solid #355a49;
  border-radius: 7px;
  background: #355a49;
  color: white;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.demo-form__cancel {
  border-color: #d5dbd5;
  background: white;
  color: #516258;
}
</style>
