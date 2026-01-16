// styled-engine.d.ts
// Ensures MUI uses styled-components instead of emotion

declare module '@mui/material/styles' {
  interface DefaultTheme extends import('styled-components').DefaultTheme {}
}
