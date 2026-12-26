'use strict';
/* Aplica o tema antes da primeira pintura, para não piscar. */
const Theme = {
  media: matchMedia('(prefers-color-scheme: dark)'),
  pref: 'auto',
  apply(pref) {
    if (pref) this.pref = pref;
    const dark = this.pref === 'dark' || (this.pref !== 'light' && this.media.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#0f151e' : '#f3f6f8';
  }
};
try { Theme.pref = JSON.parse(localStorage.getItem('treino-em-casa:v1')).settings.theme || 'auto'; } catch { /* primeira visita */ }
Theme.apply();
Theme.media.addEventListener('change', () => Theme.apply());
