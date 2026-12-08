/**
 * The site's themes, each with a day and a night (main.css): Classic, the
 * original graphite, and four more; Neon is the house look. The one in use is kept in the browser
 * (`THEME_KEY`); a visitor with none sees `DEFAULT_THEME`.
 */
export const THEMES = ['classic', 'neon', 'jade', 'sakura', 'aurora'] as const;
export type Theme = (typeof THEMES)[number];
export const DEFAULT_THEME: Theme = 'neon';
export const THEME_KEY = 'solucky:theme';

/** Each theme's page color (main.css's `--ui-bg`) by day and by night, for a phone's browser bar. */
export const THEME_PAGE: Record<Theme, { light: string; dark: string }> = {
  classic: { light: '#e7eaef', dark: '#1c1e23' },
  neon: { light: '#f0ecf9', dark: '#150f26' },
  jade: { light: '#e1f1e9', dark: '#061d14' },
  sakura: { light: '#fcecec', dark: '#221118' },
  aurora: { light: '#eaf1f8', dark: '#0a121f' },
};

/** Puts the stored theme on the page before it paints (nuxt.config's head), so it never flashes the default. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem('${THEME_KEY}');document.documentElement.setAttribute('data-theme',${JSON.stringify(THEMES)}.indexOf(t)<0?'${DEFAULT_THEME}':t)}catch(e){}`;
