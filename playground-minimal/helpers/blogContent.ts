import type { FieldListItem } from '#blokkli/types'

export type BlogPost = {
  slug: string
  category: string
  date: string
  author: string
  readTime: string
  excerpt: string
  artwork: string
  blocks: FieldListItem[]
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'designing-for-the-moments-between',
    category: 'Design practice',
    date: 'May 18, 2026',
    author: 'Mira Chen',
    readTime: '6 min read',
    excerpt:
      'The best interfaces make room for people to think, pause, and find their own pace.',
    artwork: 'artwork--tide',
    blocks: [
      {
        uuid: 'story-tide-title',
        bundle: 'title',
        isVisible: true,
        options: { level: 'h1' },
        props: { title: 'Designing for the moments between' },
      },
      {
        uuid: 'story-tide-intro',
        bundle: 'text',
        isVisible: true,
        props: {
          text: 'The best interfaces make room for people to think, pause, and find their own pace.',
        },
      },
      {
        uuid: 'story-tide-body-one',
        bundle: 'text',
        isVisible: true,
        props: {
          text: 'We spend a lot of time designing the moment a person clicks. We spend less time on the seconds around it: the quiet scan before a choice, the pause after a message, the small relief of knowing where to go next.',
        },
      },
      {
        uuid: 'story-tide-quote',
        bundle: 'quote',
        isVisible: true,
        props: {
          quote: 'Good design gives attention somewhere comfortable to land.',
          author: 'Mira Chen',
        },
      },
      {
        uuid: 'story-tide-body-two',
        bundle: 'text',
        isVisible: true,
        props: {
          text: 'A calmer product is not a quieter color palette. It is a product that explains itself, keeps its promises, and does not ask for more attention than the task deserves.',
        },
      },
    ],
  },
  {
    slug: 'the-quiet-craft-of-good-content',
    category: 'Editorial',
    date: 'May 12, 2026',
    author: 'Jonah Reed',
    readTime: '4 min read',
    excerpt:
      'A useful story is shaped as much by what it leaves out as by the words on the page.',
    artwork: 'artwork--paper',
    blocks: [
      {
        uuid: 'story-paper-title',
        bundle: 'title',
        isVisible: true,
        options: { level: 'h1' },
        props: { title: 'The quiet craft of good content' },
      },
      {
        uuid: 'story-paper-intro',
        bundle: 'text',
        isVisible: true,
        props: {
          text: 'A useful story is shaped as much by what it leaves out as by the words on the page.',
        },
      },
      {
        uuid: 'story-paper-body-one',
        bundle: 'text',
        isVisible: true,
        props: {
          text: 'Good content starts with a reader and a real question. Before the outline, before the headline, ask what someone needs to understand or do when they reach the end.',
        },
      },
      {
        uuid: 'story-paper-quote',
        bundle: 'quote',
        isVisible: true,
        props: {
          quote: 'Clarity is a form of hospitality.',
          author: 'Jonah Reed',
        },
      },
      {
        uuid: 'story-paper-body-two',
        bundle: 'text',
        isVisible: true,
        props: {
          text: 'Then edit toward that purpose. Keep the detail that helps. Move the rest out of the way. A little structure lets a reader spend more energy on the idea and less on finding it.',
        },
      },
    ],
  },
  {
    slug: 'what-a-component-library-makes-possible',
    category: 'Engineering',
    date: 'May 4, 2026',
    author: 'Asha Patel',
    readTime: '8 min read',
    excerpt:
      'Shared building blocks work best when they make the right thing easier to do.',
    artwork: 'artwork--garden',
    blocks: [
      {
        uuid: 'story-garden-title',
        bundle: 'title',
        isVisible: true,
        options: { level: 'h1' },
        props: { title: 'What a component library makes possible' },
      },
      {
        uuid: 'story-garden-intro',
        bundle: 'text',
        isVisible: true,
        props: {
          text: 'Shared building blocks work best when they make the right thing easier to do.',
        },
      },
      {
        uuid: 'story-garden-body-one',
        bundle: 'text',
        isVisible: true,
        props: {
          text: 'A component library is not a catalog to complete. It is a set of agreements that helps a team spend less time rebuilding common patterns and more time solving the problem in front of them.',
        },
      },
      {
        uuid: 'story-garden-quote',
        bundle: 'quote',
        isVisible: true,
        props: {
          quote: 'Consistency should give a team momentum, not a smaller imagination.',
          author: 'Asha Patel',
        },
      },
      {
        uuid: 'story-garden-body-two',
        bundle: 'text',
        isVisible: true,
        props: {
          text: 'Start with a few dependable pieces, learn where they help, and let the system grow from real work. The useful library is the one people reach for because it makes good work feel natural.',
        },
      },
    ],
  },
]

const homeBlocks: FieldListItem[] = [
  {
    uuid: 'journal-home-title',
    bundle: 'title',
    isVisible: true,
    options: { level: 'h1' },
    props: { title: 'A journal for making things better.' },
  },
  {
    uuid: 'journal-home-intro',
    bundle: 'text',
    isVisible: true,
    props: {
      text: 'Fieldnote is an independent journal about thoughtful design, useful technology, and the people who bring the two together.',
    },
  },
]

export const getBlogPost = (slug: string) =>
  blogPosts.find((post) => post.slug === slug)

export const getBlocks = (entityUuid: string): FieldListItem[] => {
  const story = entityUuid.startsWith('story:')
    ? getBlogPost(entityUuid.slice('story:'.length))
    : undefined
  const blocks = entityUuid === 'journal-home' ? homeBlocks : story?.blocks || []

  return (JSON.parse(JSON.stringify(blocks)) as FieldListItem[]).map(
    (block) => ({
      ...block,
      editContext: block.editContext ?? {
        isPublished: true,
        isNew: false,
      },
    }),
  )
}

export const getEntityLabel = (entityUuid: string) => {
  if (entityUuid === 'journal-home') {
    return { label: 'Fieldnote Journal', bundleLabel: 'Journal home' }
  }

  const story = entityUuid.startsWith('story:')
    ? getBlogPost(entityUuid.slice('story:'.length))
    : undefined

  return {
    label: story?.blocks[0]?.props?.title || 'Blog story',
    bundleLabel: 'Story',
  }
}
