import { CSSProperties, ReactNode } from 'react'
import { ART } from '../art'

/* One shared SVG filter: keep the PNG's alpha and fill it with --art-ink. This works from file:// (CSS mask-image does not, because a null origin cannot fetch the file). Mount once near the root. */
export function ArtFilters() {
  return (
    <svg className="art-filters" aria-hidden focusable="false">
      <filter id="art-ink-filter" colorInterpolationFilters="sRGB" x="-2%" y="-2%" width="104%" height="104%">
        <feFlood result="c" />
        <feComposite in="c" in2="SourceGraphic" operator="in" />
      </filter>
    </svg>
  )
}

/* A theme-colored plate: sage/cream wash in light presets, dark+gold at night. The glyph is recolored through #art-ink-filter. */
export function ArtPlate({ src, h = 96, className = '', style, wide }: { src: string; h?: number; className?: string; style?: CSSProperties; wide?: boolean }) {
  return (
    <div className={`art-plate ${className}`} style={style} aria-hidden>
      <img src={src} alt="" draggable={false} className="art-glyph" style={{ maxHeight: h, maxWidth: wide ? '92%' : '78%' }} />
    </div>
  )
}

/* Recolors a transparent ink drawing (the headphones) to the same --art-ink as the plates, with no frame. */
export function ArtInk({ src, h = 104, className = '' }: { src: string; h?: number; className?: string }) {
  return <img src={src} alt="" aria-hidden draggable={false} className={`art-ink ${className}`} style={{ height: h, width: 'auto' }} />
}

/* Empty states: ink headphones when there is simply nothing yet; the "not found" patchbay plate when a search or filter matches nothing. */
export function EmptyArt({ match, children }: { match?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 p-8 text-center text-quiet">
      {match
        ? <ArtPlate src={ART.reconnect} h={86} wide className="is-mini h-[120px] w-[190px]" />
        : <ArtInk src={ART.headphonesInk} h={104} />}
      <span className="text-sm">{children}</span>
    </div>
  )
}
