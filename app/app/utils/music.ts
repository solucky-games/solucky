/**
 * The player's playlist (components/AppMusic.vue): casino, Vegas lounge,
 * jazz, blues and Chinese pieces in public/music/ (112 kbps, no tags), all
 * by Kevin MacLeod under CC BY 4.0, which asks
 * for the credit the player shows. Add a piece here only with a license that
 * allows it on the site.
 */
export const MUSIC_ARTIST = 'Kevin MacLeod';
export const MUSIC_ARTIST_URL = 'https://incompetech.com';
export const MUSIC_LICENSE = 'CC BY 4.0';
export const MUSIC_LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

export const MUSIC_TRACKS = [
  { title: 'Vegas Glitz', src: '/music/vegas-glitz.mp3' },
  { title: 'Aces High', src: '/music/aces-high.mp3' },
  { title: 'Ultralounge', src: '/music/ultralounge.mp3' },
  { title: 'Deuces', src: '/music/deuces.mp3' },
  { title: 'Hep Cats', src: '/music/hep-cats.mp3' },
  { title: 'Bass Walker', src: '/music/bass-walker.mp3' },
  { title: 'Lobby Time', src: '/music/lobby-time.mp3' },
  { title: 'Backbay Lounge', src: '/music/backbay-lounge.mp3' },
  { title: 'In Your Arms', src: '/music/in-your-arms.mp3' },
  { title: 'Night on the Docks (Sax)', src: '/music/night-on-the-docks-sax.mp3' },
  { title: 'Whiskey on the Mississippi', src: '/music/whiskey-on-the-mississippi.mp3' },
  { title: 'I Knew a Guy', src: '/music/i-knew-a-guy.mp3' },
  { title: 'Shenyang', src: '/music/shenyang.mp3' },
  { title: 'Guzheng City', src: '/music/guzheng-city.mp3' },
  { title: 'Tea Roots', src: '/music/tea-roots.mp3' },
] as const;
