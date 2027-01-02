import { useEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { createPortal } from 'react-dom'
import ArrowOut from './ArrowOut'
import '../styling/components/CursorLabel.css'

/* A small label that stands in for the mouse cursor over part of an area (the
   home strips' pictures): "View project". `over` is a selector for the parts
   that get it; the real cursor is hidden only while the label is up, through
   `data-cursor-label` on the area, so the pointer is never lost.

   Mouse only, and decorative: the link under it has its own name. */
function CursorLabel({
  areaRef,
  over,
  children,
}: {
  areaRef: RefObject<HTMLElement>
  over: string
  children: ReactNode
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const area = areaRef.current
    if (!area) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')

    const show = (on: boolean) => {
      area.toggleAttribute('data-cursor-label', on)
      setShown(on)
    }
    // Centred on the pointer, but kept whole at the window's edges.
    const track = (e: PointerEvent) => {
      const el = ref.current
      if (!el) return
      const on =
        e.pointerType === 'mouse' && fine.matches && e.target instanceof Element && !!e.target.closest(over)
      if (on) {
        const halfW = el.offsetWidth / 2 + 4
        const halfH = el.offsetHeight / 2 + 4
        const x = Math.min(Math.max(e.clientX, halfW), document.documentElement.clientWidth - halfW)
        const y = Math.min(Math.max(e.clientY, halfH), window.innerHeight - halfH)
        el.style.translate = `${x}px ${y}px`
      }
      show(on)
    }
    const hide = () => show(false)

    // `over` as well as `move`: the page can scroll a picture under a still
    // pointer, which sends only the first.
    area.addEventListener('pointerover', track)
    area.addEventListener('pointermove', track)
    area.addEventListener('pointerleave', hide)
    return () => {
      area.removeEventListener('pointerover', track)
      area.removeEventListener('pointermove', track)
      area.removeEventListener('pointerleave', hide)
      area.removeAttribute('data-cursor-label')
    }
  }, [areaRef, over])

  return createPortal(
    <span ref={ref} className={`cursor-label${shown ? ' cursor-label-on' : ''}`} aria-hidden="true">
      <span className="cursor-label-body">
        {children} <ArrowOut />
      </span>
    </span>,
    document.body
  )
}

export default CursorLabel
