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
      title: 'blökkli Nuxt 5 alpha playground',
      meta: [
        {
          name: 'description',
          content: 'A local example of the blökkli editor running on Nuxt 5 alpha.',
        },
      ],
      viewport: 'width=device-width, initial-scale=1.0',
    },
  },

  blokkli: {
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
