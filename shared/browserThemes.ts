// Shared by native windows, the Tailwind build, and the Appearance picker.
// IDE adaptations include light counterparts and contrast-adjusted accents.
// Catppuccin, Graphite and Cyberpunk are inspired by https://tweakcn.com/editor/theme.
export const BROWSER_THEMES = [
  {
    id: 'ide-christmas',
    name: 'Christmas',
    lightPrimary: '#a21135',
    darkPrimary: '#ff8696',
    light: { background: '#fffaf0', chrome: '#d5eddf', foreground: '#123c30' },
    dark: { background: '#0c2b24', chrome: '#061e19', foreground: '#fff6db' }
  },
  {
    id: 'ide-new-year',
    name: 'New Year',
    lightPrimary: '#805000',
    darkPrimary: '#ffda75',
    light: { background: '#fffbf3', chrome: '#e2e5fc', foreground: '#26204a' },
    dark: { background: '#151638', chrome: '#090d25', foreground: '#f4edff' }
  },
  {
    id: 'ide-spring',
    name: 'Spring',
    lightPrimary: '#32651a',
    darkPrimary: '#b5e682',
    light: { background: '#fafdf4', chrome: '#e2efce', foreground: '#203b24' },
    dark: { background: '#17291e', chrome: '#101f19', foreground: '#f2f9df' }
  },
  {
    id: 'ide-summer',
    name: 'Summer',
    lightPrimary: '#005e8d',
    darkPrimary: '#55daf9',
    light: { background: '#fffdf3', chrome: '#cdeffb', foreground: '#113853' },
    dark: { background: '#082d42', chrome: '#062237', foreground: '#e5faff' }
  },
  {
    id: 'ide-autumn',
    name: 'Autumn',
    lightPrimary: '#973314',
    darkPrimary: '#ffb34f',
    light: { background: '#fffaef', chrome: '#f8e3be', foreground: '#48240e' },
    dark: { background: '#321f1c', chrome: '#271615', foreground: '#fff1d6' }
  },
  {
    id: 'ide-winter',
    name: 'Winter',
    lightPrimary: '#354f95',
    darkPrimary: '#acd6ff',
    light: { background: '#f6fbff', chrome: '#dce8fc', foreground: '#192c4d' },
    dark: { background: '#19243c', chrome: '#10182d', foreground: '#eef6ff' }
  },
  {
    id: 'ide-claude-code',
    name: 'Claude Code',
    lightPrimary: '#a33e20',
    darkPrimary: '#f09572',
    light: { background: '#faf9f5', chrome: '#efece3', foreground: '#36342b' },
    dark: { background: '#262624', chrome: '#1e1e1c', foreground: '#f1eee5' }
  },
  {
    id: 'ide-chatgpt',
    name: 'ChatGPT',
    lightPrimary: '#006c52',
    darkPrimary: '#42d6a9',
    light: { background: '#fafdfc', chrome: '#e4f2ed', foreground: '#202523' },
    dark: { background: '#212121', chrome: '#171717', foreground: '#ececec' }
  },
  {
    id: 'ide-gemini',
    name: 'Gemini',
    lightPrimary: '#254cc0',
    darkPrimary: '#a4c4ff',
    light: { background: '#f8faff', chrome: '#e4ebff', foreground: '#19223c' },
    dark: { background: '#14171f', chrome: '#101425', foreground: '#e5eaff' }
  },
  {
    id: 'ide-one-dark',
    name: 'One Dark Pro',
    lightPrimary: '#15558e',
    darkPrimary: '#61afef',
    light: { background: '#f9fafb', chrome: '#e5e8ed', foreground: '#383a42' },
    dark: { background: '#282c34', chrome: '#21252b', foreground: '#abb2bf' }
  },
  {
    id: 'ide-dracula',
    name: 'Dracula',
    lightPrimary: '#7340a5',
    darkPrimary: '#bd93f9',
    light: { background: '#fffbeb', chrome: '#f4eddb', foreground: '#292a36' },
    dark: { background: '#282a36', chrome: '#21222c', foreground: '#f8f8f2' }
  },
  {
    id: 'ide-tokyo-night',
    name: 'Tokyo Night',
    lightPrimary: '#334c90',
    darkPrimary: '#7aa2f7',
    light: { background: '#f1f3fc', chrome: '#dce2f7', foreground: '#283351' },
    dark: { background: '#1a1b26', chrome: '#16161e', foreground: '#c0caf5' }
  },
  {
    id: 'ide-github',
    name: 'GitHub',
    lightPrimary: '#075bbc',
    darkPrimary: '#58a6ff',
    light: { background: '#ffffff', chrome: '#eaeff5', foreground: '#1f2328' },
    dark: { background: '#0d1117', chrome: '#010409', foreground: '#e6edf3' }
  },
  {
    id: 'ide-nord',
    name: 'Nord',
    lightPrimary: '#375779',
    darkPrimary: '#88c0d0',
    light: { background: '#eceff4', chrome: '#e5e9f0', foreground: '#2e3440' },
    dark: { background: '#2e3440', chrome: '#272c36', foreground: '#eceff4' }
  },
  {
    id: 'ide-monokai-pro',
    name: 'Monokai Pro',
    lightPrimary: '#8c354b',
    darkPrimary: '#ffd866',
    light: { background: '#faf7ef', chrome: '#eeeade', foreground: '#2d2a2e' },
    dark: { background: '#2d2a2e', chrome: '#221f22', foreground: '#fcfcfa' }
  },
  {
    id: 'ide-catppuccin',
    name: 'Catppuccin',
    lightPrimary: '#7730d4',
    darkPrimary: '#cba6f7',
    light: { background: '#f5f4fc', chrome: '#e8e5f4', foreground: '#393b55' },
    dark: { background: '#181825', chrome: '#11111b', foreground: '#cdd6f4' }
  },
  {
    id: 'ide-graphite',
    name: 'Graphite',
    lightPrimary: '#606060',
    darkPrimary: '#aeaeae',
    light: { background: '#f0f0f0', chrome: '#eaeaea', foreground: '#333333' },
    dark: { background: '#1a1a1a', chrome: '#1f1f1f', foreground: '#d9d9d9' }
  },
  {
    id: 'ide-cyberpunk',
    name: 'Cyberpunk',
    lightPrimary: '#ad007f',
    darkPrimary: '#ff42d6',
    light: { background: '#f8f9fa', chrome: '#f0f0ff', foreground: '#0c0c1d' },
    dark: { background: '#0c0c1d', chrome: '#10102a', foreground: '#eceff4' }
  },
  {
    id: 'ide-midnight',
    name: 'Midnight',
    lightPrimary: '#2156ae',
    darkPrimary: '#84baff',
    light: { background: '#f7f9fc', chrome: '#d7dfef', foreground: '#152337' },
    dark: { background: '#151c28', chrome: '#0f141f', foreground: '#ebeff7' }
  },
  {
    id: 'ide-orchid',
    name: 'Orchid',
    lightPrimary: '#7136b5',
    darkPrimary: '#c7a1ff',
    light: { background: '#faf7fc', chrome: '#e2d7ef', foreground: '#231537' },
    dark: { background: '#1e1528', chrome: '#160f1f', foreground: '#f0ebf7' }
  },
  {
    id: 'ide-lagoon',
    name: 'Lagoon',
    lightPrimary: '#006875',
    darkPrimary: '#51d6de',
    light: { background: '#f7fcfc', chrome: '#d7ecef', foreground: '#153337' },
    dark: { background: '#152628', chrome: '#0f1d1f', foreground: '#ebf6f7' }
  },
  {
    id: 'ide-forest',
    name: 'Forest',
    lightPrimary: '#176742',
    darkPrimary: '#70dca2',
    light: { background: '#f7fcfa', chrome: '#d7efe3', foreground: '#153727' },
    dark: { background: '#15281f', chrome: '#0f1f17', foreground: '#ebf7f1' }
  },
  {
    id: 'ide-copper',
    name: 'Copper',
    lightPrimary: '#944314',
    darkPrimary: '#ffad70',
    light: { background: '#fcfaf7', chrome: '#efe1d7', foreground: '#372415' },
    dark: { background: '#281d15', chrome: '#1f160f', foreground: '#f7f0eb' }
  },
  {
    id: 'ide-sakura',
    name: 'Sakura',
    lightPrimary: '#a42355',
    darkPrimary: '#ff94bf',
    light: { background: '#fcf7f9', chrome: '#efd7e0', foreground: '#371521' },
    dark: { background: '#28151c', chrome: '#1f0f15', foreground: '#f7ebef' }
  }
].map((theme) => ({ ...theme, hex: theme.darkPrimary }))
