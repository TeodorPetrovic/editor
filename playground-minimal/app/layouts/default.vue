<template>
  <div class="site-shell">
    <header class="site-header">
      <NuxtLink class="wordmark" to="/" aria-label="Fieldnote Journal home">
        <span class="wordmark-mark">F</span>
        <span>FIELDNOTE <small>JOURNAL</small></span>
      </NuxtLink>
      <nav class="site-nav" aria-label="Main navigation">
        <NuxtLink to="/">Journal</NuxtLink>
        <a href="/#about">About</a>
        <NuxtLink class="nav-cta" to="/#about">About the journal <span>↘</span></NuxtLink>
      </nav>
    </header>
    <slot />
    <footer class="site-footer">
      <NuxtLink class="footer-mark" to="/">F.</NuxtLink>
      <span>Independent stories for curious people.</span>
      <span>© 2026 Fieldnote Journal</span>
    </footer>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: #fbfaf7;
  color: #1d2824;
  font-family: 'DM Sans', sans-serif;
  line-height: 1.6;
}

.site-shell {
  max-width: 1280px;
  min-height: 100vh;
  margin: 0 auto;
  padding: 0 56px;
}

.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 92px;
  border-bottom: 1px solid #e8e7e1;
}

.wordmark {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: inherit;
  font-family: 'Manrope', sans-serif;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-decoration: none;
}

.wordmark-mark,
.footer-mark {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 50%;
  background: #d7e3d5;
  color: #294237;
  font-family: 'Manrope', sans-serif;
  font-size: 18px;
  letter-spacing: 0;
}

.wordmark small {
  display: block;
  margin-top: 1px;
  color: #7e8981;
  font-size: 8px;
  letter-spacing: 0.24em;
}

.site-nav {
  display: flex;
  align-items: center;
  gap: 34px;
  color: #4d5b53;
  font-size: 13px;
  font-weight: 600;
}

.site-nav a,
.site-footer a {
  color: inherit;
  text-decoration: none;
}

.site-nav a:hover,
.site-footer a:hover {
  color: #b66143;
}

.nav-cta {
  padding: 10px 14px;
  border: 1px solid #d8ded8;
  border-radius: 999px;
}

.nav-cta span {
  margin-left: 6px;
  color: #b66143;
}

.site-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 32px 0 40px;
  border-top: 1px solid #e8e7e1;
  color: #788179;
  font-size: 12px;
}

.footer-mark {
  width: 31px;
  height: 31px;
  color: #294237;
  font-weight: 800;
  text-decoration: none;
}

@media (max-width: 680px) {
  .site-shell {
    padding: 0 22px;
  }

  .site-header {
    min-height: 76px;
  }

  .site-nav {
    gap: 14px;
    font-size: 12px;
  }

  .nav-cta {
    display: none;
  }

  .site-footer {
    flex-wrap: wrap;
  }
}
</style>
