<template>
  <main class="journal-home">
    <section class="intro-section">
      <div class="intro-copy">
        <p class="eyebrow"><span class="eyebrow-dot" /> Independent journal · No. 01</p>
        <BlokkliProvider
          entity-type="content"
          entity-bundle="blog_home"
          entity-uuid="journal-home"
          :language="language"
          edit-label="Edit journal introduction"
          :permissions="['edit']"
        >
          <BlokkliField name="content_blocks" :list="homeBlocks" />
        </BlokkliProvider>
      </div>
      <div class="intro-note">
        <span class="note-number">01 / 03</span>
        <p>Notes on design, technology, and making things with care.</p>
        <span class="note-line" />
        <span class="note-caption">Read slowly. Keep what helps.</span>
      </div>
    </section>

    <section class="story-section" aria-labelledby="stories-heading">
      <div class="section-heading">
        <div>
          <p class="eyebrow">The reading list</p>
          <h2 id="stories-heading">Stories worth your time.</h2>
        </div>
        <span class="story-count">03 stories <span>↘</span></span>
      </div>

      <div class="story-grid">
        <NuxtLink
          v-for="(post, index) in blogPosts"
          :key="post.slug"
          class="story-card"
          :class="{ 'story-card--featured': index === 0 }"
          :to="`/blog/${post.slug}`"
        >
          <div class="story-artwork" :class="post.artwork" aria-hidden="true">
            <span class="art-sun" />
            <span class="art-horizon" />
            <span class="art-caption">FIELDNOTE / {{ String(index + 1).padStart(2, '0') }}</span>
          </div>
          <div class="story-details">
            <div class="story-meta">
              <span>{{ post.category }}</span>
              <span>{{ post.readTime }}</span>
            </div>
            <h3>{{ post.blocks[0]?.props?.title }}</h3>
            <p>{{ post.excerpt }}</p>
            <span class="story-link">Read story <span>↗</span></span>
          </div>
        </NuxtLink>
      </div>
    </section>

    <section id="about" class="about-section">
      <p class="eyebrow">A small note from us</p>
      <div class="about-copy">
        <h2>Good work begins with paying attention.</h2>
        <p>
          Fieldnote is a quiet corner for practical ideas and generous
          perspectives. We publish stories for people who make digital things
          and want those things to feel a little more human.
        </p>
      </div>
      <NuxtLink class="about-link" to="/blog/designing-for-the-moments-between">
        Start with our latest story <span>↗</span>
      </NuxtLink>
    </section>
  </main>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useRoute } from '#imports'
import { blogPosts, getBlocks } from '../../helpers/blogContent'

const route = useRoute()
const language = computed(() =>
  typeof route.query.language === 'string' && route.query.language
    ? route.query.language
    : 'en',
)
const homeBlocks = getBlocks('journal-home')
</script>

<style scoped>
.journal-home {
  padding-bottom: 48px;
}

.intro-section {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(220px, 0.55fr);
  align-items: end;
  gap: 80px;
  padding: 98px 0 104px;
  border-bottom: 1px solid #e8e7e1;
}

.intro-copy {
  min-width: 0;
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0 0 24px;
  color: #7c887e;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
  line-height: 1.4;
  text-transform: uppercase;
}

.eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #b66143;
}

.intro-copy :deep(h1) {
  width: 100%;
  max-width: 720px;
  margin: 0;
  color: #24362d;
  font-family: 'Manrope', sans-serif;
  font-size: clamp(48px, 7.1vw, 88px);
  font-weight: 600;
  letter-spacing: -0.075em;
  line-height: 1.03;
}

.intro-copy :deep(p) {
  max-width: 560px;
  margin: 32px 0 0;
  color: #68766c;
  font-size: 17px;
  line-height: 1.8;
}

.intro-copy > .eyebrow {
  margin: 0 0 32px;
}

.intro-note {
  max-width: 235px;
  padding-bottom: 7px;
  color: #657269;
}

.note-number,
.note-caption {
  color: #879188;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.intro-note p {
  margin: 18px 0;
  color: #34443a;
  font-family: 'Manrope', sans-serif;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.5;
}

.note-line {
  display: block;
  width: 42px;
  height: 1px;
  margin: 20px 0 15px;
  background: #b66143;
}

.story-section {
  padding: 78px 0 94px;
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 32px;
}

.section-heading .eyebrow {
  margin-bottom: 12px;
}

.section-heading h2,
.about-copy h2 {
  margin: 0;
  color: #24362d;
  font-family: 'Manrope', sans-serif;
  font-size: clamp(30px, 4vw, 48px);
  font-weight: 600;
  letter-spacing: -0.06em;
  line-height: 1.15;
}

.story-count {
  padding-bottom: 7px;
  color: #7c887e;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.story-count span,
.story-link span,
.about-link span {
  margin-left: 5px;
  color: #b66143;
}

.story-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 30px 24px;
}

.story-card {
  color: inherit;
  text-decoration: none;
}

.story-card--featured {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: minmax(0, 1.16fr) minmax(260px, 0.84fr);
  align-items: center;
  gap: 42px;
  padding-bottom: 34px;
  border-bottom: 1px solid #e8e7e1;
}

.story-artwork {
  position: relative;
  display: block;
  min-height: 245px;
  overflow: hidden;
  isolation: isolate;
  background: #dfe7dc;
}

.story-card--featured .story-artwork {
  min-height: 360px;
}

.story-artwork::before,
.story-artwork::after,
.art-horizon {
  position: absolute;
  display: block;
  content: '';
}

.story-artwork::before {
  inset: 11% 12% 0;
  border-radius: 52% 52% 0 0;
  background: linear-gradient(160deg, #e1c79e, #bb8f68 52%, #677f70 53%, #344e45);
  transform: rotate(-6deg) scale(1.12);
}

.story-artwork::after {
  right: -7%;
  bottom: -34%;
  left: -8%;
  height: 64%;
  border-radius: 50% 50% 0 0;
  background: #334e43;
  opacity: 0.82;
  transform: rotate(4deg);
}

.artwork--paper {
  background: #e9dfce;
}

.artwork--paper::before {
  inset: 13% 20%;
  border: 1px solid #b79268;
  border-radius: 2px;
  background: repeating-linear-gradient(0deg, #f5efe4 0 16px, #d8c7af 17px 18px);
  box-shadow: 12px 16px 0 #d3c3ac;
  transform: rotate(8deg);
}

.artwork--paper::after {
  right: 17%;
  bottom: 17%;
  left: auto;
  width: 72px;
  height: 72px;
  border: 1px solid #ad7052;
  border-radius: 50%;
  background: transparent;
}

.artwork--garden {
  background: #e3e9dc;
}

.artwork--garden::before {
  inset: 21% 31% 0;
  border-radius: 50% 50% 5% 5%;
  background: linear-gradient(150deg, #a9b69b, #6d8770 58%, #3d5b4c);
  transform: rotate(11deg);
}

.artwork--garden::after {
  right: 12%;
  bottom: 13%;
  left: 12%;
  height: 1px;
  background: #f5ead8;
  box-shadow: 0 -42px #f5ead8, 0 -84px #f5ead8;
  opacity: 0.8;
}

.art-sun {
  position: absolute;
  z-index: -1;
  top: 16%;
  right: 19%;
  width: 62px;
  height: 62px;
  border-radius: 50%;
  background: #f1d1a7;
}

.art-horizon {
  z-index: 1;
  top: 62%;
  right: 0;
  left: 0;
  height: 1px;
  background: rgb(255 255 255 / 0.55);
  transform: rotate(-7deg);
}

.art-caption {
  position: absolute;
  z-index: 2;
  bottom: 17px;
  left: 18px;
  color: rgb(255 255 255 / 0.9);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.story-details {
  padding-top: 20px;
}

.story-card--featured .story-details {
  padding-top: 0;
}

.story-meta {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  color: #7b887e;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.story-details h3 {
  margin: 14px 0 9px;
  color: #293a30;
  font-family: 'Manrope', sans-serif;
  font-size: clamp(21px, 3vw, 32px);
  font-weight: 600;
  letter-spacing: -0.055em;
  line-height: 1.24;
}

.story-details p {
  max-width: 480px;
  margin: 0;
  color: #6f7b72;
  font-size: 14px;
  line-height: 1.7;
}

.story-link {
  display: inline-block;
  margin-top: 21px;
  color: #34483c;
  font-size: 12px;
  font-weight: 700;
}

.story-card:hover .story-link {
  color: #b66143;
}

.about-section {
  display: grid;
  grid-template-columns: 0.7fr 1.3fr;
  gap: 24px 56px;
  padding: 64px 56px;
  background: #edf0e9;
}

.about-section > .eyebrow {
  margin-top: 5px;
}

.about-copy h2 {
  max-width: 570px;
  font-size: clamp(27px, 3.3vw, 40px);
}

.about-copy p {
  max-width: 565px;
  margin: 18px 0 0;
  color: #68766c;
  font-size: 14px;
  line-height: 1.8;
}

.about-link {
  grid-column: 2;
  color: #34483c;
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
}

@media (max-width: 760px) {
  .intro-section {
    grid-template-columns: 1fr;
    gap: 32px;
    padding: 68px 0 72px;
  }

  .intro-note {
    max-width: none;
    padding-left: 16px;
    border-left: 1px solid #d5ded2;
  }

  .intro-note p {
    max-width: 320px;
  }

  .story-card--featured {
    grid-template-columns: 1fr;
    gap: 4px;
  }

  .story-card--featured .story-artwork {
    min-height: 290px;
  }

  .story-card--featured .story-details {
    padding-top: 20px;
  }

  .about-section {
    grid-template-columns: 1fr;
    gap: 14px;
    padding: 36px 26px;
  }

  .about-link {
    grid-column: 1;
    margin-top: 8px;
  }
}

@media (max-width: 560px) {
  .story-grid {
    grid-template-columns: 1fr;
  }

  .story-card--featured {
    grid-column: auto;
  }

  .section-heading {
    align-items: start;
    flex-direction: column;
  }

  .story-artwork,
  .story-card--featured .story-artwork {
    min-height: 245px;
  }
}
</style>
