# Fieldnote editor sandbox

This Nuxt 5 alpha playground exposes all 57 editor features included by the
current build. Open the home editor at
`http://localhost:3000/?blokkliEditing=journal-home&language=en` or open a story
and use its edit button.

Run it from the repository root with:

```sh
bun run dev:nuxt5-alpha
```

The home page and three sample stories support inline title and text editing,
block options, images, add/reorder/duplicate/convert actions, undo and history,
comments, English/Serbian language switching, templates, media, reusable
library items, publish/preview, scheduling, and the other built-in editor
panels. Diff is enabled by default.

This is a local feature sandbox. Block content changes persist in browser local
storage. Publishing, comments, media, notifications, and other CMS-backed
operations use demo data in the adapter and do not write to Drupal or another
remote content system.
