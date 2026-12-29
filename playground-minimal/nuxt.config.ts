import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const exampleRoot = fileURLToPath(new URL('.', import.meta.url))

export default defineNuxtConfig({
  future: {
    compatibilityVersion: 5,
  },
  ssr: false,
  modules: ['../src/module'],

  imports: {
    autoImport: false,
  },

  app: {
    head: {
      title: 'Fieldnote Journal — Notes on thoughtful work',
      meta: [
        {
          name: 'description',
          content: 'Stories about design, technology, and making things with care, built with blökkli on Nuxt 5 alpha.',
        },
      ],
      viewport: 'width=device-width, initial-scale=1.0',
    },
  },

  blokkli: {
    pattern: [
      join(exampleRoot, 'app/components/Blokkli/**/*.vue'),
      join(exampleRoot, 'app/pages/**/*.vue'),
    ],
    itemEntityType: 'paragraph',
  },
  typescript: {
    shim: true,
    strict: true,
    tsConfig: {
      compilerOptions: {
        noUncheckedIndexedAccess: true,
      },
    },
  },
})
