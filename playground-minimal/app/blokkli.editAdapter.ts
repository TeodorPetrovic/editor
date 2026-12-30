import { defineBlokkliEditAdapter } from '#blokkli/editor/adapter'
import type { UserPermissions } from '#blokkli/editor/types/permissions'
import type { FieldListItem } from '#blokkli/types'
import { blogPosts, getBlocks, getEntityLabel } from './../helpers/blogContent'

type CustomMinimalState = {
  blocks: FieldListItem[]
  label: string
  bundleLabel: string
}

type DemoHistoryItem = {
  timestamp: string
  plugin: { label: string }
  enabled: boolean
}

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

const demoImage = (background: string, foreground: string, label: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 760"><rect width="1200" height="760" fill="${background}"/><circle cx="810" cy="280" r="210" fill="${foreground}" opacity=".8"/><path d="M0 540 Q300 390 600 540T1200 500V760H0Z" fill="#243d34" opacity=".82"/><text x="68" y="680" fill="white" font-family="sans-serif" font-size="34" letter-spacing="8">${label}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const mediaItems = [
  {
    mediaId: 'fieldnote-tide',
    label: 'Tide study',
    context: 'Fieldnote editorial artwork',
    targetBundles: ['image'],
    thumbnail: demoImage('#dfe7dc', '#d4b187', 'TIDE STUDY'),
    mediaBundle: 'image',
  },
  {
    mediaId: 'fieldnote-paper',
    label: 'Paper study',
    context: 'Fieldnote editorial artwork',
    targetBundles: ['image'],
    thumbnail: demoImage('#e9dfce', '#f6efe4', 'PAPER STUDY'),
    mediaBundle: 'image',
  },
  {
    mediaId: 'fieldnote-garden',
    label: 'Garden study',
    context: 'Fieldnote editorial artwork',
    targetBundles: ['image'],
    thumbnail: demoImage('#dce5dc', '#93a98e', 'GARDEN STUDY'),
    mediaBundle: 'image',
  },
]

const imageForMedia = (mediaId: string) =>
  mediaItems.find((item) => item.mediaId === mediaId) ?? mediaItems[0]!

const getPropsForNewBlock = (bundle: string) => {
  if (bundle === 'text') {
    return { text: 'Add a paragraph to your story.' }
  }
  if (bundle === 'title') {
    return { title: 'A new section' }
  }
  if (bundle === 'quote') {
    return { quote: 'Add a thoughtful pull quote.', author: '' }
  }
  if (bundle === 'image') {
    const media = mediaItems[0]!
    return { src: media.thumbnail, alt: media.label, caption: media.label }
  }
  return {}
}

export default defineBlokkliEditAdapter<CustomMinimalState>((ctx) => {
  const content = getEntityLabel(ctx.value.entityUuid)
  const stateKey = `fieldnote-demo:${ctx.value.entityUuid}`
  const baseState: CustomMinimalState = {
    blocks: getBlocks(ctx.value.entityUuid),
    label: content.label,
    bundleLabel: content.bundleLabel,
  }

  const readStoredState = (): CustomMinimalState | undefined => {
    if (typeof localStorage === 'undefined') return
    try {
      const raw = localStorage.getItem(stateKey)
      return raw ? (JSON.parse(raw) as CustomMinimalState) : undefined
    } catch {
      return
    }
  }

  const minimalState = readStoredState() ?? clone(baseState)
  const initialState = clone(baseState)
  const historySnapshots: CustomMinimalState[] = [clone(minimalState)]
  const historyItems: DemoHistoryItem[] = []
  let currentHistoryIndex = -1
  let isPublished = false
  let scheduledPublish: string | null = null
  let ownerName = 'Fieldnote Editor'
  let notificationRead = false

  const comments: any[] = [
    {
      uuid: 'fieldnote-demo-comment',
      blockUuids: minimalState.blocks.slice(0, 1).map((block) => block.uuid),
      resolved: false,
      body: 'Try selecting a block and adding a comment here.',
      created: '2026-05-18T09:30:00.000Z',
      user: { id: 'fieldnote-reviewer', name: 'Mira Chen' },
    },
  ]

  const templates: any[] = [
    {
      uuid: 'fieldnote-template-intro',
      label: 'Editorial introduction',
      description: 'A heading followed by a short introduction.',
      itemBundles: ['title', 'text'],
      isDefault: true,
      translationLanguages: ['en'],
      permissions: ['add', 'edit', 'delete'],
      metadata: null,
      items: [
        {
          uuid: 'template-intro-title',
          bundle: 'title',
          isVisible: true,
          options: { level: 'h2' },
          props: { title: 'A considered point of view' },
        },
        {
          uuid: 'template-intro-text',
          bundle: 'text',
          isVisible: true,
          props: {
            text: 'Use this space to introduce an idea and give readers a clear place to begin.',
          },
        },
      ],
    },
  ]

  const libraryItems: any[] = []
  const translationLanguages = [
    { id: 'en', name: 'English' },
    { id: 'sr', name: 'Serbian' },
  ]

  const persistState = () => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(stateKey, JSON.stringify(minimalState))
    }
  }

  const addBlock = (bundle: string, afterUuid?: string | null) => {
    const media = bundle === 'image' ? mediaItems[0]! : undefined
    const newBlock: any = {
      uuid: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      bundle,
      isVisible: true,
      isTranslatable: true,
      hasPublishOn: true,
      hasUnpublishOn: true,
      editContext: { isPublished: false, isNew: true },
      props: media
        ? { src: media.thumbnail, alt: media.label, caption: media.label }
        : getPropsForNewBlock(bundle),
    }
    const afterIndex = afterUuid
      ? minimalState.blocks.findIndex((block) => block.uuid === afterUuid)
      : -1
    minimalState.blocks.splice(afterIndex + 1, 0, newBlock)
    return newBlock
  }

  const moveBlock = (uuid: string, afterUuid?: string | null) => {
    const blockIndex = minimalState.blocks.findIndex(
      (item) => item.uuid === uuid,
    )
    if (blockIndex === -1) return false
    const block = minimalState.blocks.splice(blockIndex, 1)[0]!
    const afterIndex = afterUuid
      ? minimalState.blocks.findIndex((item) => item.uuid === afterUuid)
      : -1
    minimalState.blocks.splice(afterIndex + 1, 0, block)
    return true
  }

  const recordMutation = (label: string) => {
    historyItems.splice(currentHistoryIndex + 1)
    historySnapshots.splice(currentHistoryIndex + 2)
    historyItems.push({
      timestamp: new Date().toISOString(),
      plugin: { label },
      enabled: true,
    })
    historySnapshots.push(clone(minimalState))
    currentHistoryIndex = historyItems.length - 1
    persistState()
  }

  const response = (success = true) => ({ success, state: minimalState })

  const restoreHistoryIndex = (index: number) => {
    const snapshot = historySnapshots[index + 1]
    if (!snapshot) return false
    minimalState.blocks = clone(snapshot.blocks)
    minimalState.label = snapshot.label
    minimalState.bundleLabel = snapshot.bundleLabel
    currentHistoryIndex = index
    persistState()
    return true
  }

  const translationUrl = (language: string) => {
    if (typeof window === 'undefined')
      return `/?blokkliEditing=${ctx.value.entityUuid}&language=${language}`
    const url = new URL(window.location.href)
    url.searchParams.set('blokkliEditing', ctx.value.entityUuid)
    url.searchParams.set('language', language)
    return url.toString()
  }

  return {
    async loadState() {
      const stored = readStoredState()
      if (stored) {
        minimalState.blocks = stored.blocks
        minimalState.label = stored.label
        minimalState.bundleLabel = stored.bundleLabel
      } else {
        persistState()
      }
      return minimalState
    },

    getUserPermissions() {
      return Promise.resolve([
        'use_blokkli',
        'list_entities',
        'view_comments',
        'create_comments',
        'administer_comments',
        'create_library_item',
        'edit_library_item',
        'take_ownership',
        'manage_default_templates',
      ] as UserPermissions[])
    },

    getCurrentUser() {
      return Promise.resolve({
        id: 'fieldnote-editor',
        name: 'Fieldnote Editor',
      })
    },

    mapState(state) {
      const language = ctx.value.language || 'en'
      return {
        currentIndex: currentHistoryIndex,
        mutations: historyItems.map((item, index) => ({
          ...item,
          enabled: index <= currentHistoryIndex,
        })),
        currentUserIsOwner: ownerName === 'Fieldnote Editor',
        ownerName,
        lastChanged: new Date().toISOString(),
        publishOptions: {
          canPublish: true,
          isRevisionable: true,
          hasRevisionLogMessage: true,
          lastChanged: null,
          canSchedule: true,
          publishOn: scheduledPublish,
          publishLanguages: translationLanguages.map((item) => item.id),
          revisionLogMessage: null,
        },
        mutatedState: {
          mutatedOptions: state.blocks.reduce<
            Record<string, Record<string, any>>
          >((acc, block) => {
            acc[block.uuid] = { ...(block.options || {}) }
            return acc
          }, {}),
          fields: [
            {
              name: 'content_blocks',
              entityType: 'content',
              entityUuid: ctx.value.entityUuid,
              list: state.blocks,
            },
          ],
        },
        entity: {
          label: state.label,
          status: isPublished,
          bundleLabel: state.bundleLabel,
        },
        translationState: {
          isTranslatable: true,
          isStatusTranslatable: true,
          sourceLanguage: 'en',
          availableLanguages: translationLanguages,
          translations: translationLanguages.map((item) => ({
            id: item.id,
            name: item.name,
            url: translationUrl(item.id),
            exists: true,
            status: true,
            canChangeStatus: true,
          })),
        },
      }
    },

    getAllBundles() {
      return Promise.resolve([
        {
          id: 'text',
          label: 'Text',
          permissions: ['add', 'edit', 'delete'],
          isTranslatable: true,
        },
        {
          id: 'horizontal_rule',
          label: 'Horizontal Rule',
          permissions: ['add', 'edit', 'delete'],
          isTranslatable: false,
        },
        {
          id: 'title',
          label: 'Title',
          permissions: ['add', 'edit', 'delete'],
          isTranslatable: true,
          allowReusable: true,
        },
        {
          id: 'quote',
          label: 'Pull quote',
          permissions: ['add', 'edit', 'delete'],
          isTranslatable: true,
          allowReusable: true,
        },
        {
          id: 'image',
          label: 'Image',
          permissions: ['add', 'edit', 'delete'],
          isTranslatable: true,
          allowReusable: true,
        },
      ])
    },

    getFieldConfig() {
      return Promise.resolve([
        {
          name: 'content_blocks',
          entityType: 'content',
          entityBundle: ctx.value.entityBundle,
          label: 'Blocks',
          cardinality: -1,
          canEdit: true,
          allowedBundles: [
            'title',
            'text',
            'quote',
            'horizontal_rule',
            'image',
          ],
        },
      ])
    },

    getEditableFieldConfig() {
      const fields: Array<[string, string, string]> = [
        ['title', 'title', 'Title'],
        ['text', 'text', 'Text'],
        ['quote', 'quote', 'Quote'],
        ['quote', 'author', 'Quote author'],
        ['image', 'alt', 'Image alt text'],
        ['image', 'caption', 'Image caption'],
      ]
      return Promise.resolve(
        fields.map(([entityBundle, name, label]) => ({
          entityType: 'paragraph',
          entityBundle,
          name,
          label,
          type: 'plain',
          required: false,
          maxLength: 500,
        })),
      )
    },

    addNewBlock(e) {
      const block = addBlock(e.bundle, e.afterUuid)
      recordMutation(`Added ${e.bundle}`)
      return Promise.resolve({
        success: true,
        state: minimalState,
        data: block,
      })
    },

    moveBlock(e) {
      const success = moveBlock(e.item.block.uuid, e.afterUuid)
      if (success) recordMutation('Moved block')
      return Promise.resolve(response(success))
    },

    moveMultipleBlocks(e) {
      e.uuids.forEach((uuid) => moveBlock(uuid, e.afterUuid))
      recordMutation('Moved blocks')
      return Promise.resolve(response())
    },

    deleteBlocks(uuids) {
      const before = minimalState.blocks.length
      minimalState.blocks = minimalState.blocks.filter(
        (item) => !uuids.includes(item.uuid),
      )
      if (minimalState.blocks.length !== before) recordMutation('Deleted block')
      return Promise.resolve(response())
    },

    updateOptions(updates) {
      updates.forEach((update) => {
        const block = minimalState.blocks.find(
          (item) => item.uuid === update.uuid,
        )
        if (block)
          block.options = {
            ...(block.options || {}),
            [update.key]: update.value,
          }
      })
      recordMutation('Changed block options')
      return Promise.resolve(response())
    },

    updateFieldValue(e) {
      const block = minimalState.blocks.find((item) => item.uuid === e.uuid)
      if (block) {
        block.props = { ...(block.props || {}), [e.fieldName]: e.fieldValue }
        recordMutation(`Edited ${e.fieldName}`)
      }
      return Promise.resolve(response(!!block))
    },

    updateFieldValueBatched(e) {
      e.items.forEach((item) => {
        const block = minimalState.blocks.find(
          (candidate) => candidate.uuid === item.uuid,
        )
        if (block)
          block.props = {
            ...(block.props || {}),
            [item.fieldName]: item.fieldValue,
          }
      })
      recordMutation('Edited text fields')
      return Promise.resolve(response())
    },

    duplicateBlocks(uuids) {
      const selected = minimalState.blocks.filter((item) =>
        uuids.includes(item.uuid),
      )
      const copies = selected.map((item) => ({
        ...clone(item),
        uuid: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        isVisible: true,
        editContext: { isNew: true, isPublished: false },
      }))
      const lastIndex = Math.max(
        ...selected.map((item) =>
          minimalState.blocks.findIndex((v) => v.uuid === item.uuid),
        ),
      )
      minimalState.blocks.splice(lastIndex + 1, 0, ...copies)
      recordMutation('Duplicated blocks')
      return Promise.resolve(response())
    },

    swapBlocks(first, second) {
      const firstIndex = minimalState.blocks.findIndex(
        (item) => item.uuid === first,
      )
      const secondIndex = minimalState.blocks.findIndex(
        (item) => item.uuid === second,
      )
      if (firstIndex < 0 || secondIndex < 0)
        return Promise.resolve(response(false))
      ;[minimalState.blocks[firstIndex], minimalState.blocks[secondIndex]] = [
        minimalState.blocks[secondIndex]!,
        minimalState.blocks[firstIndex]!,
      ]
      recordMutation('Swapped blocks')
      return Promise.resolve(response())
    },

    async setHistoryIndex(index) {
      return response(restoreHistoryIndex(index))
    },

    async loadStateAtIndex(index) {
      const snapshot = historySnapshots[index + 1]
      return snapshot ? clone(snapshot) : undefined
    },

    async revertAllChanges() {
      minimalState.blocks = clone(initialState.blocks)
      historyItems.splice(0)
      historySnapshots.splice(0, historySnapshots.length, clone(initialState))
      currentHistoryIndex = -1
      isPublished = false
      scheduledPublish = null
      persistState()
      return response()
    },

    getConversions() {
      return Promise.resolve([
        { sourceBundle: 'title', targetBundle: 'text' },
        { sourceBundle: 'text', targetBundle: 'title' },
        { sourceBundle: 'text', targetBundle: 'quote' },
        { sourceBundle: 'quote', targetBundle: 'text' },
      ])
    },

    convertBlocks(uuids, targetBundle) {
      minimalState.blocks.forEach((block) => {
        if (!uuids.includes(block.uuid)) return
        const oldProps = block.props || {}
        const text = String(
          oldProps.title || oldProps.text || oldProps.quote || '',
        )
        block.bundle = targetBundle
        block.props =
          targetBundle === 'title'
            ? { title: text || 'A new section' }
            : targetBundle === 'quote'
              ? { quote: text || 'A thoughtful quote.', author: '' }
              : { text }
      })
      recordMutation(`Converted blocks to ${targetBundle}`)
      return Promise.resolve(response())
    },

    getTransformPlugins() {
      return Promise.resolve([
        {
          id: 'uppercase-text',
          label: 'Uppercase text',
          description: 'Uppercase the editable text in selected blocks.',
          bundles: ['title', 'text', 'quote'],
          min: 1,
          max: -1,
          preview: true,
        },
      ])
    },

    applyTransformPlugin(e) {
      if (e.pluginId === 'uppercase-text') {
        minimalState.blocks.forEach((block) => {
          if (!e.uuids.includes(block.uuid)) return
          block.props = Object.fromEntries(
            Object.entries(block.props || {}).map(([key, value]) => [
              key,
              typeof value === 'string' ? value.toUpperCase() : value,
            ]),
          )
        })
        recordMutation('Uppercased selected text')
      }
      return Promise.resolve(response())
    },

    async getHostEntities() {
      const items = [
        {
          uuid: 'journal-home',
          label: 'Fieldnote Journal',
          bundle: 'blog_home',
          url: '/',
        },
        ...blogPosts.map((post) => ({
          uuid: `story:${post.slug}`,
          label: String(post.blocks[0]?.props?.title || post.slug),
          bundle: 'blog_post',
          url: `/blog/${post.slug}`,
        })),
      ]
      return {
        items: items.map((item, index) => ({
          id: item.uuid,
          uuid: item.uuid,
          entityType: 'content',
          bundle: item.bundle,
          label: item.label,
          url: `${item.url}?blokkliEditing=${encodeURIComponent(item.uuid)}&language=en`,
          lastChanged: index === 0 ? new Date().toISOString() : null,
          uid: index === 0 ? 'fieldnote-editor' : null,
        })),
        labelMap: {
          bundles: {
            content: { blog_home: 'Journal home', blog_post: 'Story' },
          },
        },
      }
    },

    importFromExisting(e) {
      const imported = getBlocks(e.sourceUuid)
      if (!imported.length) return Promise.resolve(response(false))
      minimalState.blocks.push(...clone(imported))
      recordMutation('Imported blocks from another story')
      return Promise.resolve(response())
    },

    async changeLanguage(translation) {
      persistState()
      if (typeof window !== 'undefined')
        window.location.assign(translationUrl(translation.id))
    },

    getPreviewGrantUrl() {
      if (typeof window === 'undefined') return '/?preview=fieldnote'
      const url = new URL(window.location.href)
      url.searchParams.delete('blokkliEditing')
      return url.toString()
    },

    takeOwnership() {
      ownerName = 'Fieldnote Editor'
      return Promise.resolve(response())
    },

    getPublishOptions() {
      return Promise.resolve({
        canPublish: true,
        isRevisionable: true,
        hasRevisionLogMessage: true,
        lastChanged: null,
        canSchedule: true,
        publishOn: scheduledPublish,
        publishLanguages: translationLanguages.map((item) => item.id),
        revisionLogMessage: null,
      })
    },

    publish() {
      isPublished = true
      minimalState.blocks.forEach((block) => {
        block.editContext = {
          ...(block.editContext || {}),
          isPublished: true,
          isNew: false,
        }
      })
      recordMutation('Published demo content')
      return Promise.resolve(response())
    },

    scheduleEditState(options) {
      scheduledPublish = options.date
      recordMutation('Scheduled publishing')
      return Promise.resolve(response())
    },

    unscheduleEditState() {
      scheduledPublish = null
      recordMutation('Removed publishing schedule')
      return Promise.resolve(response())
    },

    loadComments() {
      return Promise.resolve(clone(comments))
    },

    addComment(blockUuids, body) {
      comments.push({
        uuid: `comment-${Date.now()}`,
        blockUuids,
        resolved: false,
        body,
        created: new Date().toISOString(),
        user: { id: 'fieldnote-editor', name: 'Fieldnote Editor' },
      })
      return Promise.resolve(clone(comments))
    },

    replyToComment(parentUuid, body) {
      comments.push({
        uuid: `comment-${Date.now()}`,
        parentUuid,
        resolved: false,
        body,
        created: new Date().toISOString(),
        user: { id: 'fieldnote-editor', name: 'Fieldnote Editor' },
      })
      return Promise.resolve(clone(comments))
    },

    editComment(uuid, body) {
      const comment = comments.find((item) => item.uuid === uuid)
      if (comment) {
        comment.body = body
        comment.updated = new Date().toISOString()
      }
      return Promise.resolve(clone(comments))
    },

    deleteComment(uuid) {
      const childIds = comments
        .filter((item) => item.parentUuid === uuid)
        .map((item) => item.uuid)
      const deleted = new Set([uuid, ...childIds])
      comments.splice(
        0,
        comments.length,
        ...comments.filter((item) => !deleted.has(item.uuid)),
      )
      return Promise.resolve(clone(comments))
    },

    resolveComment(uuid) {
      const comment = comments.find((item) => item.uuid === uuid)
      if (comment) comment.resolved = true
      return Promise.resolve(clone(comments))
    },

    unresolveComment(uuid) {
      const comment = comments.find((item) => item.uuid === uuid)
      if (comment) comment.resolved = false
      return Promise.resolve(clone(comments))
    },

    async loadNotifications(options) {
      const item = {
        uuid: 'fieldnote-demo-notification',
        read: notificationRead,
        created: new Date().toISOString(),
        type: 'generic' as const,
        title: 'Welcome to the Fieldnote editor demo',
        message:
          'Local comments, history, publishing, and block tools are ready to try.',
        host: {
          uuid: ctx.value.entityUuid,
          entityType: ctx.value.entityType,
          entityBundle: ctx.value.entityBundle,
          label: minimalState.label,
          url: typeof window === 'undefined' ? '/' : window.location.pathname,
        },
      }
      if (options.markAsRead) notificationRead = true
      return {
        items: notificationRead ? [] : [item],
        nextCursor: null,
        unreadCount: notificationRead ? 0 : 1,
      }
    },

    loadUnreadNotificationsCount() {
      return Promise.resolve(notificationRead ? 0 : 1)
    },

    markAllNotificationsAsRead() {
      notificationRead = true
      return Promise.resolve(0)
    },

    mediaLibraryGetResults() {
      return Promise.resolve({
        items: mediaItems,
        total: mediaItems.length,
        perPage: mediaItems.length,
        filters: [],
      })
    },

    mediaLibraryAddBlock(e) {
      const media = imageForMedia(e.item.mediaId)
      const block = addBlock(e.targetBundle || 'image', e.preceedingUuid)
      block.props = {
        src: media.thumbnail,
        alt: media.label,
        caption: media.label,
      }
      recordMutation(`Added ${media.label}`)
      return Promise.resolve(response())
    },

    mediaLibraryReplaceMedia(e) {
      const block = minimalState.blocks.find(
        (item) => item.uuid === e.host.uuid,
      )
      if (block) {
        const media = imageForMedia(e.mediaId)
        block.props = {
          ...(block.props || {}),
          src: media.thumbnail,
          alt: media.label,
        }
        recordMutation(`Replaced media with ${media.label}`)
      }
      return Promise.resolve(response(!!block))
    },

    async templatesSearch(e) {
      const matching = templates.filter(
        (template) =>
          !e.filters?.search ||
          template.label
            .toLowerCase()
            .includes(String(e.filters.search).toLowerCase()),
      )
      return {
        items: matching,
        total: matching.length,
        perPage: matching.length,
        filters: [],
      }
    },

    templatesAdd(e) {
      const template = templates.find((item) => item.uuid === e.templateUuid)
      if (!template) return Promise.resolve(response(false))
      const copied = clone(template.items || []) as FieldListItem[]
      const afterIndex = e.afterUuid
        ? minimalState.blocks.findIndex((item) => item.uuid === e.afterUuid)
        : minimalState.blocks.length - 1
      minimalState.blocks.splice(
        afterIndex + 1,
        0,
        ...copied.map((item) => ({
          ...item,
          uuid: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          editContext: { isNew: true, isPublished: false },
        })),
      )
      recordMutation(`Added template ${template.label}`)
      return Promise.resolve(response())
    },

    templatesCreate(e) {
      const items = minimalState.blocks.filter((item) =>
        e.uuids.includes(item.uuid),
      )
      const template = {
        uuid: `template-${Date.now()}`,
        label: e.label,
        description: e.description,
        itemBundles: [...new Set(items.map((item) => item.bundle))],
        isDefault: !!e.isDefault,
        translationLanguages: ['en'],
        permissions: ['add', 'edit', 'delete'],
        metadata: null,
        items: clone(items),
      }
      templates.push(template)
      return Promise.resolve(response())
    },

    templatesDelete(e) {
      const index = templates.findIndex((item) => item.uuid === e.templateUuid)
      if (index >= 0) templates.splice(index, 1)
      return Promise.resolve(response(index >= 0))
    },

    getLibraryItems(e) {
      const items = libraryItems.filter(
        (item) => !e.bundles?.length || e.bundles.includes(item.bundle),
      )
      return Promise.resolve({
        items,
        total: items.length,
        perPage: items.length,
        filters: [],
      })
    },

    makeBlockReusable(e) {
      const block = minimalState.blocks.find((item) => item.uuid === e.uuid)
      if (!block) return Promise.resolve(response(false))
      const libraryUuid = `library-${Date.now()}`
      libraryItems.push({
        uuid: libraryUuid,
        label: e.label,
        bundle: block.bundle,
        item: clone(block),
      })
      ;(block as any).library = {
        libraryItemUuid: libraryUuid,
        libraryItemId: libraryUuid,
      }
      recordMutation(`Saved ${e.label} to the library`)
      return Promise.resolve(response())
    },

    detachReusableBlock(e) {
      e.uuids.forEach((uuid) => {
        const block = minimalState.blocks.find(
          (item) => item.uuid === uuid,
        ) as any
        if (block) delete block.library
      })
      recordMutation('Detached reusable block')
      return Promise.resolve(response())
    },

    addLibraryItem(e) {
      const item = libraryItems.find(
        (candidate) => candidate.uuid === e.libraryItemUuid,
      )
      if (!item) return Promise.resolve(response(false))
      const block = {
        ...clone(item.item),
        uuid: `demo-${Date.now()}`,
        editContext: { isNew: true, isPublished: false },
      }
      const afterIndex = e.afterUuid
        ? minimalState.blocks.findIndex((v) => v.uuid === e.afterUuid)
        : minimalState.blocks.length - 1
      minimalState.blocks.splice(afterIndex + 1, 0, block)
      recordMutation(`Added ${item.label} from the library`)
      return Promise.resolve(response())
    },

    getLibraryItemEditUrl(e) {
      return e.libraryItemId
        ? `/__demo-form?libraryItem=${encodeURIComponent(e.libraryItemUuid)}`
        : null
    },

    fragmentsAddBlock(e) {
      const block = addBlock('quote', e.preceedingUuid)
      block.props = {
        quote: `${e.name} — a reusable editorial fragment`,
        author: 'Fieldnote',
      }
      recordMutation(`Added fragment ${e.name}`)
      return Promise.resolve(response())
    },

    getReferencedEntities(uuids) {
      return Promise.resolve(
        uuids.map((uuid) => ({
          entityBundle: 'blog_post',
          entityType: 'content',
          entityUuid: uuid,
          label: minimalState.label,
          uuids: [uuid],
        })),
      )
    },

    getDroppableFieldItems() {
      return Promise.resolve([])
    },

    updateDroppableField() {
      return Promise.resolve(response())
    },

    getGridMarkup() {
      return '<div style="position:fixed;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0,transparent calc(8.333% - 1px),rgba(55,119,255,.2) calc(8.333% - 1px),rgba(55,119,255,.2) 8.333%)"></div>'
    },

    formFrameBuilder(e) {
      const params = new URLSearchParams({
        form: e.id,
        entityUuid: ctx.value.entityUuid,
      })
      if (e.id === 'block:add') {
        params.set('bundle', e.data.bundle)
        params.set('afterUuid', e.data.afterUuid || '')
      } else if (e.id === 'block:edit' || e.id === 'block:translate') {
        params.set('uuid', e.data.uuid)
        params.set('bundle', e.data.bundle)
      }
      if ('langcode' in e) params.set('language', e.langcode)
      const origin =
        typeof window === 'undefined'
          ? 'http://localhost:3000'
          : window.location.origin
      return { url: `${origin}/__demo-form?${params.toString()}` }
    },

    buildEditableFrameUrl() {
      return '/__demo-form?form=editable-field'
    },

    setBlockScheduleDate(updates) {
      updates.forEach((update) => {
        const block = minimalState.blocks.find(
          (item) => item.uuid === update.uuid,
        )
        if (block) {
          ;(block.editContext as any) = {
            ...(block.editContext || {}),
            [update.type === 'publish' ? 'publishOn' : 'unpublishOn']:
              update.date || null,
          }
        }
      })
      recordMutation('Updated block schedule')
      return Promise.resolve(response())
    },
  }
})
