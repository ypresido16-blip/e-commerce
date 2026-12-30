import { useEffect, useRef, useState } from "react"
import { MessageCircle } from "lucide-react"

const STORAGE_KEY = "hoa-whatsapp-pos"
const EDGE_MARGIN = 12
const DRAG_THRESHOLD = 6

const clampPosition = (x, y, el) => {
  const width = el?.offsetWidth || 48
  const height = el?.offsetHeight || 48
  const maxX = Math.max(EDGE_MARGIN, window.innerWidth - width - EDGE_MARGIN)
  const maxY = Math.max(EDGE_MARGIN, window.innerHeight - height - EDGE_MARGIN)
  return {
    x: Math.min(Math.max(EDGE_MARGIN, x), maxX),
    y: Math.min(Math.max(EDGE_MARGIN, y), maxY),
  }
}

const loadSavedPosition = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (typeof parsed?.x === "number" && typeof parsed?.y === "number") {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

const DraggableWhatsApp = ({ href }) => {
  const btnRef = useRef(null)
  const dragStateRef = useRef({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  })
  const [pos, setPos] = useState(loadSavedPosition)
  const [isDragging, setIsDragging] = useState(false)

  // Keep saved position inside viewport on mount & resize
  useEffect(() => {
    const keepInBounds = () => {
      setPos((prev) => {
        if (!prev) return prev
        const clamped = clampPosition(prev.x, prev.y, btnRef.current)
        if (clamped.x === prev.x && clamped.y === prev.y) return prev
        return clamped
      })
    }

    keepInBounds()
    window.addEventListener("resize", keepInBounds)
    return () => window.removeEventListener("resize", keepInBounds)
  }, [])

  const handlePointerDown = (e) => {
    // Only drag with primary mouse button or touch/pen
    if (e.pointerType === "mouse" && e.button !== 0) return

    const el = btnRef.current
    if (!el) return

    const rect = el.getBoundingClientRect()
    dragStateRef.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
    }
    el.setPointerCapture?.(e.pointerId)
  }

  const handlePointerMove = (e) => {
    const state = dragStateRef.current
    if (!state.dragging) return

    const dx = e.clientX - state.startX
    const dy = e.clientY - state.startY

    if (!state.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return

    if (!state.moved) {
      state.moved = true
      setIsDragging(true)
    }

    const next = clampPosition(
      state.originX + dx,
      state.originY + dy,
      btnRef.current
    )
    setPos(next)
  }

  const finishDrag = (e) => {
    const state = dragStateRef.current
    if (!state.dragging) return

    state.dragging = false
    btnRef.current?.releasePointerCapture?.(e.pointerId)

    if (state.moved) {
      setIsDragging(false)
      setPos((current) => {
        if (current) {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
          } catch {
            // ignore storage errors
          }
        }
        return current
      })
    }
  }

  const handleClick = (e) => {
    if (dragStateRef.current.moved) {
      e.preventDefault()
      dragStateRef.current.moved = false
    }
  }

  const positionStyle = pos
    ? { left: `${pos.x}px`, top: `${pos.y}px`, right: "auto", bottom: "auto" }
    : undefined

  return (
    <a
      ref={btnRef}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onClick={handleClick}
      style={positionStyle}
      aria-label="Chat with House of Althea on WhatsApp"
      title="Drag to move · Click to chat on WhatsApp"
      className={`fixed bottom-20 right-4 z-40 flex h-12 w-12 touch-none select-none items-center justify-center rounded-full border border-white/20 bg-emerald-600 text-white shadow-[0_8px_24px_rgba(0,0,0,0.28)] md:bottom-6 md:right-6 md:h-auto md:w-auto md:gap-2 md:px-4 md:py-2.5 ${
        isDragging
          ? "cursor-grabbing scale-105 bg-emerald-500 shadow-[0_14px_30px_rgba(0,0,0,0.35)]"
          : "cursor-grab transition-colors hover:bg-emerald-500 active:scale-95"
      }`}
    >
      <MessageCircle size={20} strokeWidth={2} className="pointer-events-none" />
      <span className="pointer-events-none hidden text-xs font-semibold tracking-wide md:inline">
        Chat with us
      </span>
    </a>
  )
}

export default DraggableWhatsApp
