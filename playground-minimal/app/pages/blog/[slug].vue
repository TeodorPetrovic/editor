<template>
  <main class="article-page">
    <div class="article-topline">
      <NuxtLink class="back-link" to="/">← Back to the journal</NuxtLink>
      <span class="article-index">FIELDNOTE / STORY</span>
    </div>

    <header class="article-header">
      <p class="article-category">{{ post.category }} <span>·</span> {{ post.date }}</p>
      <p class="article-deck">{{ post.excerpt }}</p>
      <div class="article-byline">
        <span class="author-avatar">{{ authorInitials }}</span>
        <span><strong>{{ post.author }}</strong><small>Writer at Fieldnote</small></span>
        <span class="read-time">{{ post.readTime }}</span>
      </div>
    </header>

    <div class="article-artwork" :class="post.artwork" aria-hidden="true">
      <span class="art-sun" />
      <span class="art-horizon" />
      <span class="art-caption">FIELDNOTE JOURNAL · {{ post.category.toUpperCase() }}</span>
    </div>

    <div class="article-layout">
      <aside class="article-aside">
        <span class="aside-label">In this story</span>
        <span class="aside-line" />
        <span class="aside-note">A few ideas to take with you.</span>
      </aside>

      <BlokkliProvider
        :key="`story:${post.slug}`"
        entity-type="content"
        entity-bundle="blog_post"
        :entity-uuid="`story:${post.slug}`"
        :language="language"
        edit-label="Edit this story"
        :permissions="['edit']"
      >
        <BlokkliField name="content_blocks" :list="blocks" />
      </BlokkliProvider>
    </div>

    <section class="article-end">
      <p class="eyebrow">More from Fieldnote</p>
      <div class="related-stories">
        <NuxtLink
          v-for="related in relatedPosts"
          :key="related.slug"
          :to="`/blog/${related.slug}`"
        >
          <span>{{ related.category }} · {{ related.readTime }}</span>
          <strong>{{ related.blocks[0]?.props?.title }}</strong>
          <span class="related-arrow">Read next ↗</span>
        </NuxtLink>
      </div>
    </section>
  </main>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useRoute, createError } from '#imports'
import { blogPosts, getBlocks, getBlogPost } from '../../../helpers/blogContent'

const route = useRoute()
const language = computed(() =>
  typeof route.query.language === 'string' && route.query.language
    ? route.query.language
    : 'en',
)
const post = computed(() => {
  const slug = Array.isArray(route.params.slug)
    ? route.params.slug[0] || ''
    : route.params.slug || ''
  const item = getBlogPost(slug)
  if (!item) {
    throw createError({ statusCode: 404, statusMessage: 'Story not found' })
  }
  return item
})

const blocks = computed(() => getBlocks(`story:${post.value.slug}`))
const relatedPosts = computed(() =>
  blogPosts.filter((item) => item.slug !== post.value.slug),
)
const authorInitials = computed(() =>
  post.value.author
    .split(' ')
    .map((part) => part[0])
    .join(''),
)
</script>

<style scoped>
.article-page {
  padding: 32px 0 74px;
}

.article-topline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #879188;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.back-link {
  color: #68766c;
  font-size: 12px;
  letter-spacing: 0;
  text-decoration: none;
  text-transform: none;
}

.back-link:hover {
  color: #b66143;
}

.article-header {
  max-width: 760px;
  margin: 76px auto 48px;
}

.article-category {
  margin: 0 0 18px;
  color: #a45e43;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.article-category span {
  margin: 0 6px;
  color: #b8bdb5;
}

.article-deck {
  margin: 0;
  color: #59685e;
  font-family: 'Manrope', sans-serif;
  font-size: clamp(24px, 3.8vw, 39px);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1.4;
}

.article-byline {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 30px;
  color: #34443a;
  font-size: 12px;
}

.author-avatar {
  display: grid;
  width: 40px;
  height: 40px;
  place-items: center;
  border-radius: 50%;
  background: #d7e3d5;
  color: #405c4a;
  font-size: 11px;
  font-weight: 700;
}

.article-byline strong,
.article-byline small {
  display: block;
}

.article-byline small {
  margin-top: 2px;
  color: #879188;
  font-size: 10px;
}

.read-time {
  margin-left: auto;
  color: #879188;
  font-size: 11px;
}

.article-artwork {
  position: relative;
  min-height: 410px;
  overflow: hidden;
  isolation: isolate;
  background: #dfe7dc;
}

.article-artwork::before,
.article-artwork::after,
.art-horizon {
  position: absolute;
  display: block;
  content: '';
}

.article-artwork::before {
  inset: 9% 20% 0;
  border-radius: 53% 53% 0 0;
  background: linear-gradient(160deg, #e1c79e, #bb8f68 52%, #677f70 53%, #344e45);
  transform: rotate(-6deg) scale(1.1);
}

.article-artwork::after {
  right: -4%;
  bottom: -40%;
  left: -4%;
  height: 68%;
  border-radius: 50% 50% 0 0;
  background: #334e43;
  opacity: 0.82;
}

.article-artwork.artwork--paper {
  background: #e9dfce;
}

.article-artwork.artwork--paper::before {
  inset: 12% 33%;
  border: 1px solid #b79268;
  border-radius: 2px;
  background: repeating-linear-gradient(0deg, #f5efe4 0 18px, #d8c7af 19px 20px);
  box-shadow: 14px 18px 0 #d3c3ac;
  transform: rotate(8deg);
}

.article-artwork.artwork--paper::after {
  right: 22%;
  bottom: 15%;
  left: auto;
  width: 92px;
  height: 92px;
  border: 1px solid #ad7052;
  border-radius: 50%;
  background: transparent;
}

.article-artwork.artwork--garden {
  background: #e3e9dc;
}

.article-artwork.artwork--garden::before {
  inset: 18% 37% 0;
  border-radius: 50% 50% 5% 5%;
  background: linear-gradient(150deg, #a9b69b, #6d8770 58%, #3d5b4c);
  transform: rotate(11deg);
}

.article-artwork.artwork--garden::after {
  right: 18%;
  bottom: 17%;
  left: 18%;
  height: 1px;
  background: #f5ead8;
  box-shadow: 0 -48px #f5ead8, 0 -96px #f5ead8;
  opacity: 0.8;
}

.art-sun {
  position: absolute;
  z-index: -1;
  top: 14%;
  right: 24%;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: #f1d1a7;
}

.art-horizon {
  z-index: 1;
  top: 62%;
  right: 0;
  left: 0;
  height: 1px;
  background: rgb(255 255 255 / 0.6);
  transform: rotate(-7deg);
}

.art-caption {
  position: absolute;
  z-index: 2;
  bottom: 22px;
  left: 25px;
  color: rgb(255 255 255 / 0.92);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.article-layout {
  display: grid;
  grid-template-columns: minmax(130px, 0.38fr) minmax(0, 1fr);
  gap: 50px;
  max-width: 850px;
  margin: 72px auto 0;
}

.article-aside {
  padding-top: 8px;
  color: #89938a;
  font-size: 10px;
}

.aside-label {
  color: #43584a;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.aside-line {
  display: block;
  width: 34px;
  height: 1px;
  margin: 16px 0 12px;
  background: #b66143;
}

.aside-note {
  display: block;
  max-width: 130px;
  line-height: 1.6;
}

.article-layout :deep(.bk-field) {
  width: 100%;
}

.article-layout :deep(.bk-block-title h1) {
  margin: 0 0 28px;
  color: #24362d;
  font-family: 'Manrope', sans-serif;
  font-size: clamp(35px, 5.2vw, 62px);
  font-weight: 600;
  letter-spacing: -0.07em;
  line-height: 1.12;
}

.article-layout :deep(.bk-block-text p) {
  margin: 0 0 24px;
  color: #4e5d53;
  font-size: 16px;
  line-height: 1.9;
}

.article-end {
  margin: 92px 0 0;
  padding-top: 36px;
  border-top: 1px solid #e8e7e1;
}

.eyebrow {
  margin: 0 0 21px;
  color: #7c887e;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.related-stories {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.related-stories a {
  display: flex;
  min-height: 160px;
  flex-direction: column;
  padding: 22px;
  border: 1px solid #e8e7e1;
  color: inherit;
  text-decoration: none;
}

.related-stories a:hover {
  background: #f4f3ee;
}

.related-stories a > span:first-child {
  color: #879188;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}

.related-stories strong {
  margin: 12px 0 auto;
  color: #2f4036;
  font-family: 'Manrope', sans-serif;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 1.3;
}

.related-arrow {
  margin-top: 14px;
  color: #a45e43;
  font-size: 11px;
  font-weight: 700;
}

@media (max-width: 700px) {
  .article-header {
    margin: 56px 0 36px;
  }

  .article-artwork {
    min-height: 280px;
  }

  .article-layout {
    grid-template-columns: 1fr;
    gap: 12px;
    margin-top: 50px;
  }

  .aside-line,
  .aside-note {
    display: none;
  }

  .related-stories {
    grid-template-columns: 1fr;
  }
}
</style>
