import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Info as InfoIcon } from 'lucide-react'

/* Hover reveal. Mouse: hover. Keyboard: focus. Touch: press-and-hold (or tap the (i) dot). Esc closes. */
interface Pos { left: number; top: number; place: 'below' | 'above' | 'right' }

export function Tip({ text, children, block, className = '', place = 'below', clickToggle }: { text: ReactNode; children: ReactNode; block?: boolean; className?: string; place?: 'below' | 'above' | 'right'; clickToggle?: boolean }) {
  const wrap = useRef<HTMLElement | null>(null)
  const [pos, setPos] = useState<Pos | null>(null)
  const timer = useRef<number>(0)
  const hideTimer = useRef<number>(0)
  const press = useRef<{ x: number; y: number } | null>(null)
  const suppress = useRef(false)
  const lastTouch = useRef(false)

  const show = useCallback(() => {
    const el = wrap.current; if (!el) return
    const r = el.getBoundingClientRect()
    const W = window.innerWidth, H = window.innerHeight
    let p: Pos['place'] = place
    if (p === 'right' && r.right + 280 > W) p = 'below'
    if (p === 'below' && r.bottom + 90 > H) p = 'above'
    const left = p === 'right' ? r.right + 8 : Math.max(8, Math.min(r.left + 8, W - 276))
    const top = p === 'right' ? r.top + r.height / 2 : p === 'below' ? r.bottom + 6 : r.top - 6
    setPos({ left, top, place: p })
  }, [place])
  const hide = useCallback(() => { window.clearTimeout(timer.current); window.clearTimeout(hideTimer.current); setPos(null) }, [])

  useEffect(() => {
    if (!pos) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') hide() }
    const d = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) hide() }
    window.addEventListener('keydown', k); window.addEventListener('pointerdown', d, true); window.addEventListener('scroll', hide, true)
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('pointerdown', d, true); window.removeEventListener('scroll', hide, true) }
  }, [pos, hide])
  useEffect(() => hide, [hide])

  const Tag = (block ? 'div' : 'span') as 'span'
  return (
    <Tag ref={wrap as React.RefObject<HTMLSpanElement>} className={`tip-wrap ${block ? 'block' : 'inline-flex'} ${className}`}
      onPointerEnter={e => { if (e.pointerType === 'touch') return; window.clearTimeout(timer.current); timer.current = window.setTimeout(show, 380) }}
      onPointerLeave={e => { if (e.pointerType !== 'touch') hide() }}
      onFocus={e => { if ((e.target as HTMLElement).matches?.(':focus-visible')) show() }}
      onBlur={hide}
      onPointerDown={e => {
        lastTouch.current = e.pointerType === 'touch'
        if (e.pointerType !== 'touch') return
        press.current = { x: e.clientX, y: e.clientY }
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => { show(); suppress.current = true; window.clearTimeout(hideTimer.current); hideTimer.current = window.setTimeout(hide, 3600) }, 480)
      }}
      onPointerMove={e => { const p = press.current; if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) { window.clearTimeout(timer.current); press.current = null } }}
      onPointerUp={() => { window.clearTimeout(timer.current); press.current = null }}
      onPointerCancel={() => { window.clearTimeout(timer.current); press.current = null }}
      onContextMenu={e => { if (lastTouch.current) e.preventDefault() }}
      onClickCapture={e => { if (suppress.current) { e.preventDefault(); e.stopPropagation(); suppress.current = false; return } if (clickToggle) { pos ? hide() : show() } }}
    >
      {children}
      {typeof text === 'string' && <span className="sr-only">{text}</span>}
      {pos && createPortal(
        <div role="tooltip" aria-hidden className={`tip-pop tip-${pos.place}`} style={{ left: pos.left, top: pos.top }}>{text}</div>, document.body)}
    </Tag>
  )
}

export function InfoDot({ text, place = 'below' }: { text: ReactNode; place?: 'below' | 'above' | 'right' }) {
  return <Tip text={text} place={place} clickToggle><button type="button" className="info-dot" aria-label="Details"><InfoIcon size={13} /></button></Tip>
}
