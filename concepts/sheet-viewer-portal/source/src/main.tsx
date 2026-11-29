import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource/source-serif-pro/400.css'
import '@fontsource/source-serif-pro/600.css'
import '@fontsource/source-serif-pro/700.css'
import './index.css'
import App from './App'
import { AppProvider } from './store'
import { UIProvider, applyTheme, initialTheme } from './shell/ui-state'
import { SavedProvider } from './lib/saved'

applyTheme(initialTheme())
if (location.hostname.endsWith('deed.page')) document.documentElement.classList.add('has-host-badge')

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><HashRouter><AppProvider><UIProvider><SavedProvider><App /></SavedProvider></UIProvider></AppProvider></HashRouter></React.StrictMode>
)
