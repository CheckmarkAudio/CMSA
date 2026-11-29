import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react'
import { lsGet, lsSet } from '../lib/ls'

export interface Tab { key: string; label: string; to: string; kept?: boolean }
export const THEMES = [
  { id: 'workbook', name: 'Workbook', sw: ['#FCF8F3', '#5A6847', '#C87F12'] },
  { id: 'sage', name: 'Soft sage', sw: ['#F3F6F0', '#5F7A58', '#B58A45'] },
  { id: 'paper', name: 'Warm paper', sw: ['#F6EDDC', '#8A5F3A', '#B5701A'] },
  { id: 'night', name: 'Night gold', sw: ['#141517', '#DBBD72', '#E0A458'] },
] as const
export type ThemeId = (typeof THEMES)[number]['id']

interface UI {
  focus: boolean; setFocus: (b: boolean) => void
  navOpen: boolean; setNavOpen: (b: boolean) => void
  tabs: Record<string, Tab[]>
  openTab: (space: string, t: Tab) => void
  closeTab: (space: string, key: string) => Tab[]
  keepTab: (space: string, key: string) => void
  closeOthers: (space: string, key: string) => Tab[]
  closeAll: (space: string) => void
  modal: null | 'inbox' | 'settings' | 'about'; setModal: (m: UI['modal']) => void
  theme: ThemeId; setTheme: (t: ThemeId) => void
}
const C = createContext<UI>(null as unknown as UI)
export const useUI = () => useContext(C)
const TKEY = 'cmsa.tabs.v1'
export const applyTheme = (t: ThemeId) => document.documentElement.setAttribute('data-theme', t)
export const initialTheme = (): ThemeId => { const t = lsGet<string>('cmsa.theme', 'workbook'); return (THEMES.some(x => x.id === t) ? t : 'workbook') as ThemeId }

export function UIProvider({ children }: { children: ReactNode }) {
  const [focus, setFocus] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [tabs, setTabs] = useState<Record<string, Tab[]>>(() => lsGet<Record<string, Tab[]>>(TKEY, {}))
  const [modal, setModal] = useState<UI['modal']>(null)
  const [theme, setThemeS] = useState<ThemeId>(initialTheme)
  useEffect(() => { applyTheme(theme); lsSet('cmsa.theme', theme) }, [theme])
  useEffect(() => { lsSet(TKEY, Object.fromEntries(Object.entries(tabs).map(([k, v]) => [k, v.filter(t => t.kept)]))) }, [tabs])

  const openTab = useCallback((space: string, t: Tab) => setTabs(all => {
    const list = all[space] ?? []
    const i = list.findIndex(x => x.key === t.key)
    if (i >= 0) { if (list[i].to === t.to && list[i].label === t.label) return all; return { ...all, [space]: list.map((x, j) => (j === i ? { ...x, to: t.to, label: t.label } : x)) } }
    return { ...all, [space]: [...list.filter(x => x.kept), { ...t, kept: !!t.kept }].slice(-8) }
  }), [])
  const closeTab = (space: string, key: string) => { const left = (tabs[space] ?? []).filter(x => x.key !== key); setTabs(a => ({ ...a, [space]: left })); return left }
  const keepTab = (space: string, key: string) => setTabs(a => ({ ...a, [space]: (a[space] ?? []).map(x => (x.key === key ? { ...x, kept: !x.kept } : x)) }))
  const closeOthers = (space: string, key: string) => { const left = (tabs[space] ?? []).filter(x => x.key === key); setTabs(a => ({ ...a, [space]: left })); return left }
  const closeAll = (space: string) => setTabs(a => ({ ...a, [space]: [] }))
  return <C.Provider value={{ focus, setFocus, navOpen, setNavOpen, tabs, openTab, closeTab, keepTab, closeOthers, closeAll, modal, setModal, theme, setTheme: setThemeS }}>{children}</C.Provider>
}
