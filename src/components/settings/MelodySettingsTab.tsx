import React from "react";
import {
  ArpeggioDirection,
  GenerationSettings,
  MelodyContour,
  NoteLengthPreset,
} from "../../core/musicTypes";
import {
  ARPEGGIO_DIRECTIONS,
  MELODY_CONTOURS,
  NOTE_LENGTH_PRESETS,
} from "../../config/musicOptions";

type SettingsDispatch = React.Dispatch<
  React.SetStateAction<GenerationSettings>
>;

interface MelodySettingsTabProps {
  settings: GenerationSettings;
  setSettings: SettingsDispatch;
}

export const MelodySettingsTab: React.FC<MelodySettingsTabProps> = ({
  settings,
  setSettings,
}) => {
  return (
    <>
      <div className="form-row">
        <label title="Длина нот в мелодии: short = короткие (шестнадцатые), medium = средние (восьмые), long = длинные (половинные), mixed = смешанные.">
          Длина нот:
          <select
            value={settings.noteLengthPreset}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                noteLengthPreset: e.target.value as NoteLengthPreset,
              }))
            }
          >
            {NOTE_LENGTH_PRESETS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label title="Плотность определяет, сколько нот будет в мелодии. 0 = очень мало нот, 1 = много нот. Рекомендуется 0.6-0.8.">
          Плотность мелодии:
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.density.melody}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                density: {
                  ...s.density,
                  melody: Number(e.target.value),
                },
              }))
            }
          />
          <span>{settings.density.melody.toFixed(2)}</span>
        </label>
      </div>
      <div className="form-row">
        <label title="Характер движения мелодии: плавная (по ступеням), скачками или смешанная. Влияет на интервалы между нотами.">
          Характер мелодии:
          <select
            value={settings.melodyContour}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                melodyContour: e.target.value as MelodyContour,
              }))
            }
          >
            {MELODY_CONTOURS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="form-row">
        <label>
          <input
            type="checkbox"
            checked={settings.ranges.melody.useCustom}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                ranges: {
                  ...s.ranges,
                  melody: {
                    ...s.ranges.melody,
                    useCustom: e.target.checked,
                  },
                },
              }))
            }
          />
          Мелодия: min
          <input
            type="number"
            value={settings.ranges.melody.minPitch}
            min={0}
            max={127}
            disabled={!settings.ranges.melody.useCustom}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSettings((s) => ({
                ...s,
                ranges: {
                  ...s.ranges,
                  melody: {
                    ...s.ranges.melody,
                    minPitch: Math.min(
                      Math.max(0, v || s.ranges.melody.minPitch),
                      s.ranges.melody.maxPitch,
                    ),
                  },
                },
              }));
            }}
          />
          max
          <input
            type="number"
            value={settings.ranges.melody.maxPitch}
            min={0}
            max={127}
            disabled={!settings.ranges.melody.useCustom}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSettings((s) => ({
                ...s,
                ranges: {
                  ...s.ranges,
                  melody: {
                    ...s.ranges.melody,
                    maxPitch: Math.max(
                      s.ranges.melody.minPitch,
                      v || s.ranges.melody.maxPitch,
                    ),
                  },
                },
              }));
            }}
          />
        </label>
      </div>
      <div className="form-row">
        <label>
          <input
            type="checkbox"
            checked={settings.arpeggio.enabled}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                arpeggio: {
                  ...s.arpeggio,
                  enabled: e.target.checked,
                },
              }))
            }
          />
          Арпеджио
        </label>
      </div>
      {settings.arpeggio.enabled && (
        <>
          <div className="form-row">
            <label>
              Направление:
              <select
                value={settings.arpeggio.direction}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    arpeggio: {
                      ...s.arpeggio,
                      direction: e.target.value as ArpeggioDirection,
                    },
                  }))
                }
              >
                {ARPEGGIO_DIRECTIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Скорость:
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.arpeggio.speed}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    arpeggio: {
                      ...s.arpeggio,
                      speed: Number(e.target.value),
                    },
                  }))
                }
              />
              <span>{settings.arpeggio.speed.toFixed(2)}</span>
            </label>
          </div>
          <div className="form-row">
            <label>
              <input
                type="checkbox"
                checked={settings.arpeggio.chordBased}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    arpeggio: {
                      ...s.arpeggio,
                      chordBased: e.target.checked,
                    },
                  }))
                }
              />
              На основе аккордов (иначе на основе гаммы)
            </label>
          </div>
        </>
      )}
      <div className="form-row">
        <label title="Humanization добавляет небольшие случайные вариации в timing и velocity, делая музыку более естественной и менее механической.">
          <input
            type="checkbox"
            checked={settings.humanization.enabled}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                humanization: {
                  ...s.humanization,
                  enabled: e.target.checked,
                },
              }))
            }
          />
          Humanization (случайные вариации)
        </label>
      </div>
      {settings.humanization.enabled && (
        <>
          <div className="form-row">
            <label>
              Интенсивность тайминга:
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.humanization.timingIntensity}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    humanization: {
                      ...s.humanization,
                      timingIntensity: Number(e.target.value),
                    },
                  }))
                }
              />
              <span>
                {settings.humanization.timingIntensity.toFixed(2)}
              </span>
            </label>
          </div>
          <div className="form-row">
            <label>
              Интенсивность velocity:
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.humanization.velocityIntensity}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    humanization: {
                      ...s.humanization,
                      velocityIntensity: Number(e.target.value),
                    },
                  }))
                }
              />
              <span>
                {settings.humanization.velocityIntensity.toFixed(2)}
              </span>
            </label>
          </div>
        </>
      )}
    </>
  );
};


