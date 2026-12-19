export type ProfileId = 'chris' | 'juli'
export type ThemeName = 'dark' | 'light'

export type Profile = {
  id: ProfileId
  name: string
  instrument: string
  detail: string
  goal: string
  defaultTheme: ThemeName
  defaultProgression: string
}

export const PROFILES: Record<ProfileId, Profile> = {
  chris: {
    id: 'chris',
    name: 'Chris',
    instrument: 'E-Gitarre',
    detail: 'Yamaha Pacifica',
    goal: 'Ziel: Top Gun Intro, ruhige Metallica-Songs & Dua Lipa',
    defaultTheme: 'dark',
    defaultProgression: 'gdec',
  },
  juli: {
    id: 'juli',
    name: 'Juli',
    instrument: 'Konzertgitarre',
    detail: 'Yamaha CS40 · 3/4',
    goal: 'Ziel: Pop-Songs (Taylor Swift, Dua Lipa, Blackpink)',
    defaultTheme: 'light',
    defaultProgression: 'physical',
  },
}

export function themeColor(profile: ProfileId | null, theme: ThemeName): string {
  if (profile === 'juli') return theme === 'dark' ? '#14121a' : '#f4f0f8'
  if (profile === 'chris') return theme === 'dark' ? '#100e0c' : '#f3eee6'
  return '#121016'
}
