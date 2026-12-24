import { useEffect, useRef } from 'react'
import type { StoryChapterMeta } from '../types/story'
import { chapterCardContent } from '../data/uiContent'

type ChapterCardProps = {
  chapter: StoryChapterMeta
  onDone: () => void
}

const CARD_MS = 3200

/**
 * 章节卡（N07）。
 *
 * 进入新一章时短暂停一下：镜中人从侧边走到正中，玩家看得见它比上一章多了什么，
 * 同时知道这一章里会被请求交出哪一种权限。点击或任意键跳过。
 */
export function ChapterCard({ chapter, onDone }: ChapterCardProps) {
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    const finish = () => doneRef.current()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') return
      event.preventDefault()
      finish()
    }
    const timer = window.setTimeout(finish, CARD_MS)

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <main className="screen chapter-card" onClick={() => doneRef.current()}>
      <div className="chapter-card__mirror" data-mirror-slot="card" />
      <div className="chapter-card__text">
        <p className="chapter-card__number">{chapterCardContent.chapterNames[chapter.order]}</p>
        <h1 className="chapter-card__title">{chapter.shortTitle}</h1>
        <p className="chapter-card__permission">
          {chapterCardContent.permissionLabel}
          <span>{chapter.permission}</span>
        </p>
      </div>
      <button type="button" className="text-button chapter-card__skip">
        {chapterCardContent.skipHint}
      </button>
    </main>
  )
}
