import { defineBlokkliEditAdapter } from '#blokkli/editor/adapter'
import type { UserPermissions } from '#blokkli/editor/types/permissions'
import type { FieldListItem } from '#blokkli/types'
import { getBlocks, getEntityLabel } from './../helpers/blogContent'

type CustomMinimalState = {
  blocks: FieldListItem[]
  label: string
  bundleLabel: string
}

const getPropsForNewBlock = (bundle: string) => {
  if (bundle === 'text') {
    return {
      text: 'Add a paragraph to your story.',
    }
  } else if (bundle === 'title') {
    return {
      title: 'A new section',
    }
  } else if (bundle === 'quote') {
    return {
      quote: 'Add a thoughtful pull quote.',
      author: '',
    }
  }

  return {}
}

export default defineBlokkliEditAdapter<CustomMinimalState>((ctx) => {
  const content = getEntityLabel(ctx.value.entityUuid)
  const minimalState: CustomMinimalState = {
    blocks: getBlocks(ctx.value.entityUuid),
    label: content.label,
    bundleLabel: content.bundleLabel,
  }

  const moveBlock = (uuid: string, afterUuid?: string | null) => {
    const blockIndex = minimalState.blocks.findIndex((v) => v.uuid === uuid)

    // Block does not exist.
    if (blockIndex === -1) {
      return false
    }

    // Remove the block from the array.
    const block = minimalState.blocks.splice(blockIndex, 1)[0]!

    // Determine the index at which we have to insert the block.
    const afterIndex = afterUuid
      ? minimalState.blocks.findIndex((v) => v.uuid === afterUuid)
      : -1
    if (afterIndex === -1) {
      minimalState.blocks.push(block)
    } else {
      minimalState.blocks.splice(afterIndex + 1, 0, block)
    }

    return true
  }

  return {
    loadState() {
      return Promise.resolve(minimalState)
    },
    getUserPermissions() {
      return Promise.resolve(['use_blokkli'] as UserPermissions[])
    },
    getCurrentUser() {
      return Promise.resolve({
        id: 'fieldnote-editor',
        name: 'Fieldnote Editor',
      })
    },
    mapState(state) {
      return {
        currentIndex: -1,
        mutations: [],
        currentUserIsOwner: true,
        ownerName: '',
        publishOptions: {
          canPublish: false,
          isRevisionable: false,
          hasRevisionLogMessage: false,
          lastChanged: null,
          canSchedule: false,
          publishOn: null,
          publishLanguages: [],
          revisionLogMessage: null,
        },
        mutatedState: {
          mutatedOptions: state.blocks.reduce<
            Record<string, Record<string, any>>
          >((acc, block) => {
            acc[block.uuid] = {}
            Object.entries(block.options || {}).forEach(([key, value]) => {
              acc[block.uuid]![key] = value
            })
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
          status: true,
          bundleLabel: state.bundleLabel,
        },
        translationState: {
          isTranslatable: false,
        },
      }
    },

    getAllBundles() {
      return Promise.resolve([
        {
          id: 'text',
          label: 'Text',
          permissions: ['add', 'edit', 'delete'],
        },
        {
          id: 'horizontal_rule',
          label: 'Horizontal Rule',
          permissions: ['add', 'edit', 'delete'],
        },
        {
          id: 'title',
          label: 'Title',
          permissions: ['add', 'edit', 'delete'],
        },
        {
          id: 'quote',
          label: 'Pull quote',
          permissions: ['add', 'edit', 'delete'],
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
          allowedBundles: ['title', 'text', 'quote', 'horizontal_rule'],
        },
      ])
    },

    addNewBlock(e) {
      const newBlock = {
        uuid: Math.round(Date.now() + Math.random() * 100000000).toString(),
        bundle: e.bundle,
        isVisible: true,
        editContext: {
          isPublished: false,
          isNew: true,
        },
        props: getPropsForNewBlock(e.bundle),
      }

      const afterIndex = e.afterUuid
        ? minimalState.blocks.findIndex((v) => v.uuid === e.afterUuid)
        : -1

      if (afterIndex === -1) {
        minimalState.blocks.push(newBlock)
      } else {
        minimalState.blocks.splice(afterIndex + 1, 0, newBlock)
      }

      return Promise.resolve({
        success: true,
        state: minimalState,
      })
    },

    moveBlock(e) {
      const success = moveBlock(e.item.block.uuid, e.afterUuid)
      return Promise.resolve({ success, state: minimalState })
    },

    moveMultipleBlocks(e) {
      e.uuids.forEach((uuid) => moveBlock(uuid, e.afterUuid))
      return Promise.resolve({ success: true, state: minimalState })
    },

    deleteBlocks(uuids) {
      minimalState.blocks = minimalState.blocks.filter(
        (v) => !uuids.includes(v.uuid),
      )
      return Promise.resolve({ success: true, state: minimalState })
    },

    updateOptions(updates) {
      updates.forEach((update) => {
        const block = minimalState.blocks.find((v) => v.uuid === update.uuid)
        if (block) {
          if (!block.options) {
            block.options = {}
          }

          block.options[update.key] = update.value
        }
      })

      return Promise.resolve({ success: true, state: minimalState })
    },

    updateFieldValue(e) {
      const block = minimalState.blocks.find((v) => v.uuid === e.uuid)
      if (block) {
        // @ts-ignore
        block.props[e.fieldName] = e.fieldValue
      }
      return Promise.resolve({ success: true, state: minimalState })
    },
  }
})
