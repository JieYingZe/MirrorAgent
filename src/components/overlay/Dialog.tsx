import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

type DialogProps = {
  title: string
  closeLabel: string
  /** 决定出现的位置：popover 贴在右上角，drawer 从右侧滑出，center 居中。 */
  variant: 'popover' | 'drawer' | 'center'
  onClose: () => void
  children: ReactNode
}

const FOCUSABLE = 'button:not(:disabled), a[href], input:not(:disabled), [tabindex="0"]'

/**
 * 模态层：设置、回看、档案与肖像卡共用。
 *
 * 打开时接管焦点，Tab 只在层内循环，Esc 与点遮罩关闭，关闭后焦点回到原处。
 * `data-no-story-advance` 保证层里的点击不会顺带推进正文。
 */
export function Dialog({ title, closeLabel, variant, onClose, children }: DialogProps) {
  const panelRef = useRef<HTMLDivElement | null>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const previous = document.activeElement
    panelRef.current?.focus({ preventScroll: true })

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab') return

      const items = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE)
      if (!items?.length) return

      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement

      if (event.shiftKey && (active === first || active === panelRef.current)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown, true)

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true)
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
    }
  }, [])

  return (
    <div
      className={`dialog dialog--${variant}`}
      data-no-story-advance="true"
      onClick={(event) => {
        event.stopPropagation()
        if (event.target === event.currentTarget) onClose()
      }}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <div
        ref={panelRef}
        className="dialog__panel"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <header className="dialog__head">
          <h2 className="dialog__title">{title}</h2>
          <button type="button" className="icon-button" aria-label={closeLabel} onClick={onClose}>
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </header>
        <div className="dialog__body">{children}</div>
      </div>
    </div>
  )
}
