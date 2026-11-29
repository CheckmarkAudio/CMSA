/* Phone layout: the sidebar, library and reader are three side-by-side panes you swipe between. */
export type PaneName = 'sidebar' | 'library' | 'reader' | 'auto'
export const dispatchPane = (p: PaneName) => window.dispatchEvent(new CustomEvent('cmsa-pane', { detail: p }))
