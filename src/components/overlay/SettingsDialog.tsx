import type { UserPreferences, UserPreferencesPatch } from '../../utils/userPreferences'
import { TEXT_SIZES, TEXT_SPEEDS } from '../../utils/userPreferences'
import { audioContent, settingsContent } from '../../data/uiContent'
import { Dialog } from './Dialog'

type SettingsDialogProps = {
  preferences: UserPreferences
  onBgmEnabledChange: (next: boolean) => void
  onSfxEnabledChange: (next: boolean) => void
  onChange: (patch: UserPreferencesPatch) => void
  onClose: () => void
}

function Switch({
  label,
  enabled,
  onChange,
}: {
  label: string
  enabled: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <button
      type="button"
      className="switch"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
    >
      <span>{label}</span>
      <span className="switch__state">{enabled ? audioContent.stateOn : audioContent.stateOff}</span>
      <span className="switch__track" aria-hidden="true" />
    </button>
  )
}

function Segmented<T extends string>({
  label,
  options,
  labels,
  value,
  onChange,
}: {
  label: string
  options: readonly T[]
  labels: Record<T, string>
  value: T
  onChange: (next: T) => void
}) {
  return (
    <fieldset className="segmented">
      <legend>{label}</legend>
      <div className="segmented__options">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className="segmented__option"
            aria-pressed={option === value}
            onClick={() => onChange(option)}
          >
            {labels[option]}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

/** 设置（U01）：两路音频、音量、文字速度与字号。所有改动立即生效并保存在本机。 */
export function SettingsDialog({
  preferences,
  onBgmEnabledChange,
  onSfxEnabledChange,
  onChange,
  onClose,
}: SettingsDialogProps) {
  const volume = Math.round(preferences.masterVolume * 100)

  return (
    <Dialog
      title={settingsContent.title}
      closeLabel={settingsContent.close}
      variant="popover"
      onClose={onClose}
    >
      <div className="settings">
        <Switch
          label={audioContent.bgm.shortName}
          enabled={!preferences.bgmMuted}
          onChange={onBgmEnabledChange}
        />
        <Switch
          label={audioContent.sfx.shortName}
          enabled={!preferences.sfxMuted}
          onChange={onSfxEnabledChange}
        />

        <label className="slider">
          <span>{settingsContent.volume}</span>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={volume}
            onChange={(event) => onChange({ masterVolume: Number(event.target.value) / 100 })}
          />
          <output>{volume}</output>
        </label>

        <Segmented
          label={settingsContent.textSpeed}
          options={TEXT_SPEEDS}
          labels={settingsContent.textSpeedOptions}
          value={preferences.textSpeed}
          onChange={(textSpeed) => onChange({ textSpeed })}
        />
        <Segmented
          label={settingsContent.textSize}
          options={TEXT_SIZES}
          labels={settingsContent.textSizeOptions}
          value={preferences.textSize}
          onChange={(textSize) => onChange({ textSize })}
        />
      </div>
    </Dialog>
  )
}
