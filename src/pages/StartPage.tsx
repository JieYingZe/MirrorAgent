import { useState } from 'react'
import type { MirrorArchive } from '../utils/mirrorArchive'
import { countReached } from '../utils/mirrorArchive'
import { endingVariantIds } from '../data/story'
import { MOBILE_SCENE_MEDIA, START_MIRROR_REGIONS } from '../data/visualScenes'
import { archiveContent, startContent } from '../data/uiContent'
import { ArchiveDialog } from '../components/overlay/ArchiveDialog'
import { SettingsButton } from '../components/overlay/SettingsButton'
import { useCoverRegion } from '../hooks/useCoverRegion'
import { useMediaQuery } from '../hooks/useMediaQuery'

type StartPageProps = {
  /** 存在有效的未完成存档：显示“继续实验”和“重新初始化”，不再显示“开始初始化”。 */
  canContinue: boolean
  archive: MirrorArchive
  /** 「开始初始化」与「重新初始化」是同一个处理流程。 */
  onStart: () => void
  onContinue: () => void
  onOpenSettings: () => void
}

/**
 * 开始页（V04）。
 *
 * 左边是标题与操作，右边是房间里那面镜子，镜中人站在镜子里 ——
 * 第一次来时它没有脸；有存档时，是上次离开时的样子。
 * 标题的倒影是同一段文字的装饰性副本，对读屏软件隐藏。
 */
export default function StartPage({
  canContinue,
  archive,
  onStart,
  onContinue,
  onOpenSettings,
}: StartPageProps) {
  const [archiveOpen, setArchiveOpen] = useState(false)
  const isMobile = useMediaQuery(MOBILE_SCENE_MEDIA)
  const mirrorStyle = useCoverRegion(START_MIRROR_REGIONS[isMobile ? 'mobile' : 'desktop'])
  const reached = countReached(archive)

  return (
    <main className="screen start">
      <div className="start__mirror" data-mirror-slot="start" style={mirrorStyle} />

      <SettingsButton className="settings-corner" onOpen={onOpenSettings} />

      <div className="start__inner">
        <h1 className="start__title">
          <span className="start__title-en">{startContent.titleEn}</span>
          <span className="start__title-zh" data-reflection={startContent.titleZh}>
            {startContent.titleZh}
          </span>
        </h1>

        <p className="start__subtitle">{startContent.subtitle}</p>

        <div className="start__actions">
          {canContinue ? (
            <>
              <button type="button" className="button button--primary" onClick={onContinue}>
                {startContent.continueAction}
              </button>
              <button type="button" className="button" onClick={onStart}>
                {startContent.restartAction}
              </button>
            </>
          ) : (
            <button type="button" className="button button--primary" onClick={onStart}>
              {startContent.primaryAction}
            </button>
          )}
        </div>

        <div className="start__foot">
          <p className="start__description">{startContent.description.join('')}</p>

          {reached > 0 && (
            <button type="button" className="text-button" onClick={() => setArchiveOpen(true)}>
              {archiveContent.open}　{reached} / {endingVariantIds.length}
            </button>
          )}
        </div>
      </div>

      {archiveOpen && <ArchiveDialog archive={archive} onClose={() => setArchiveOpen(false)} />}
    </main>
  )
}
