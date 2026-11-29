import { ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/* A small anchored popover (menus, facet pickers). Closes on outside press and Esc. */
export function PopMenu({ button, children, width = 260, align = 'left', label }: {
  button: (p: { ref: (el: HTMLElement | null) => void; onClick: () => void; open: boolean }) => ReactNode
  children: (close: () => void) => ReactNode; width?: number; align?: 'left' | 'right'; label: string
}) {
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const pop = useRef<HTMLDivElement>(null)
  const [style, setStyle] = useState<React.CSSProperties>({ visibility: 'hidden' })
  const close = useCallback(() => { setOpen(false); anchor?.focus({ preventScroll: true }) }, [anchor])
  useLayoutEffect(() => {
    if (!open || !anchor) return
    const place = () => {
      const r = anchor.getBoundingClientRect(); const W = window.innerWidth, H = window.innerHeight
      const w = Math.min(width, W - 16)
      const left = Math.max(8, Math.min(align === 'right' ? r.right - w : r.left, W - w - 8))
      const below = H - r.bottom - 12, above = r.top - 12
      const useBelow = below >= 240 || below >= above
      const maxH = Math.min(520, (useBelow ? below : above))
      setStyle({ left, width: w, maxHeight: maxH, ...(useBelow ? { top: r.bottom + 6 } : { bottom: H - r.top + 6 }), visibility: 'visible' })
    }
    place(); window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [open, anchor, width, align])
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close() } }
    const d = (e: PointerEvent) => { const t = e.target as Node; if (!pop.current?.contains(t) && !anchor?.contains(t)) setOpen(false) }
    window.addEventListener('keydown', k, true); window.addEventListener('pointerdown', d, true)
    return () => { window.removeEventListener('keydown', k, true); window.removeEventListener('pointerdown', d, true) }
  }, [open, anchor, close])
  return (
    <>
      {button({ ref: setAnchor, onClick: () => setOpen(o => !o), open })}
      {open && createPortal(<div ref={pop} role="dialog" aria-label={label} className="pop" style={style}>{children(() => setOpen(false))}</div>, document.body)}
    </>
  )
}
