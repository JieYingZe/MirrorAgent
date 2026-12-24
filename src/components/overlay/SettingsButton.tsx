import { SlidersHorizontal } from 'lucide-react'
import { settingsContent } from '../../data/uiContent'

/** 三个页面共用的设置入口；`className` 只用来决定它放在哪里。 */
export function SettingsButton({ className = '', onOpen }: { className?: string; onOpen: () => void }) {
  return (
    <button
      type="button"
      className={`icon-button ${className}`.trim()}
      aria-label={settingsContent.open}
      title={settingsContent.open}
      onClick={onOpen}
    >
      <SlidersHorizontal size={18} strokeWidth={1.5} aria-hidden="true" />
    </button>
  )
}
