import type { MirrorArchive } from '../../utils/mirrorArchive'
import { endingManifest, endingVariantIndex } from '../../data/story'
import { archiveContent } from '../../data/uiContent'
import { Dialog } from './Dialog'

/** 镜像档案（N04）：抵达过的写出名字，没抵达过的只说「未映出」。 */
export function ArchiveDialog({
  archive,
  onClose,
}: {
  archive: MirrorArchive
  onClose: () => void
}) {
  return (
    <Dialog
      title={archiveContent.title}
      closeLabel={archiveContent.close}
      variant="center"
      onClose={onClose}
    >
      <ol className="archive">
        {endingManifest.order.map((id) => {
          const reached = archive.reached[id] !== undefined
          const variant = endingVariantIndex.get(id)?.variant

          return (
            <li key={id} className="archive__item" data-reached={reached}>
              <span className="archive__title">
                {reached ? variant?.title : archiveContent.unreached}
              </span>
              {reached && <span className="archive__subtitle">{variant?.subtitle}</span>}
            </li>
          )
        })}
      </ol>
      <p className="archive__hint">{archiveContent.hint}</p>
    </Dialog>
  )
}
