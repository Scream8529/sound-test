import React from "react";
import { GenerationSettings, Preset } from "../../core/musicTypes";

type SettingsDispatch = React.Dispatch<
  React.SetStateAction<GenerationSettings>
>;

interface AdvancedSettingsTabProps {
  settings: GenerationSettings;
  setSettings: SettingsDispatch;
  presets: Preset[];
  onLoadPreset: (preset: Preset) => void;
  onEditPreset: (preset: Preset) => void;
  onDeletePreset: (presetId: string) => void;
  onOpenSavePreset: () => void;
}

export const AdvancedSettingsTab: React.FC<AdvancedSettingsTabProps> = ({
  settings,
  setSettings,
  presets,
  onLoadPreset,
  onEditPreset,
  onDeletePreset,
  onOpenSavePreset,
}) => {
  return (
    <>
      <div className="form-row">
        <label title="Плотность аккордов: сколько аккордов будет в композиции. 0 = очень мало, 1 = много. Рекомендуется 0.5-0.7.">
          Плотность аккордов:
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.density.chords}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                density: {
                  ...s.density,
                  chords: Number(e.target.value),
                },
              }))
            }
          />
          <span>{settings.density.chords.toFixed(2)}</span>
        </label>
        <label title="Плотность баса: сколько нот будет в басовой линии. 0 = очень мало, 1 = много. Рекомендуется 0.4-0.6.">
          Плотность баса:
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.density.bass}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                density: {
                  ...s.density,
                  bass: Number(e.target.value),
                },
              }))
            }
          />
          <span>{settings.density.bass.toFixed(2)}</span>
        </label>
      </div>
      <div className="form-row">
        <label title="Velocity (громкость) нот мелодии. 0 = тихо, 1 = громко. Влияет на выразительность мелодии.">
          Velocity мелодии:
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.velocity.melody}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                velocity: {
                  ...s.velocity,
                  melody: Number(e.target.value),
                },
              }))
            }
          />
          <span>{settings.velocity.melody.toFixed(2)}</span>
        </label>
        <label title="Velocity (громкость) аккордов. Обычно немного меньше мелодии для создания баланса.">
          Velocity аккордов:
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.velocity.chords}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                velocity: {
                  ...s.velocity,
                  chords: Number(e.target.value),
                },
              }))
            }
          />
          <span>{settings.velocity.chords.toFixed(2)}</span>
        </label>
        <label title="Velocity (громкость) баса. Обычно выше аккордов для создания прочной основы.">
          Velocity баса:
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.velocity.bass}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                velocity: {
                  ...s.velocity,
                  bass: Number(e.target.value),
                },
              }))
            }
          />
          <span>{settings.velocity.bass.toFixed(2)}</span>
        </label>
      </div>
      <div className="form-row">
        <label>
          <input
            type="checkbox"
            checked={settings.ranges.chords.useCustom}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                ranges: {
                  ...s.ranges,
                  chords: {
                    ...s.ranges.chords,
                    useCustom: e.target.checked,
                  },
                },
              }))
            }
          />
          Аккорды: min
          <input
            type="number"
            value={settings.ranges.chords.minPitch}
            min={0}
            max={127}
            disabled={!settings.ranges.chords.useCustom}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSettings((s) => ({
                ...s,
                ranges: {
                  ...s.ranges,
                  chords: {
                    ...s.ranges.chords,
                    minPitch: Math.min(
                      Math.max(0, v || s.ranges.chords.minPitch),
                      s.ranges.chords.maxPitch,
                    ),
                  },
                },
              }));
            }}
          />
          max
          <input
            type="number"
            value={settings.ranges.chords.maxPitch}
            min={0}
            max={127}
            disabled={!settings.ranges.chords.useCustom}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSettings((s) => ({
                ...s,
                ranges: {
                  ...s.ranges,
                  chords: {
                    ...s.ranges.chords,
                    maxPitch: Math.max(
                      s.ranges.chords.minPitch,
                      v || s.ranges.chords.maxPitch,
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
            checked={settings.ranges.bass.useCustom}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                ranges: {
                  ...s.ranges,
                  bass: {
                    ...s.ranges.bass,
                    useCustom: e.target.checked,
                  },
                },
              }))
            }
          />
          Бас: min
          <input
            type="number"
            value={settings.ranges.bass.minPitch}
            min={0}
            max={127}
            disabled={!settings.ranges.bass.useCustom}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSettings((s) => ({
                ...s,
                ranges: {
                  ...s.ranges,
                  bass: {
                    ...s.ranges.bass,
                    minPitch: Math.min(
                      Math.max(0, v || s.ranges.bass.minPitch),
                      s.ranges.bass.maxPitch,
                    ),
                  },
                },
              }));
            }}
          />
          max
          <input
            type="number"
            value={settings.ranges.bass.maxPitch}
            min={0}
            max={127}
            disabled={!settings.ranges.bass.useCustom}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSettings((s) => ({
                ...s,
                ranges: {
                  ...s.ranges,
                  bass: {
                    ...s.ranges.bass,
                    maxPitch: Math.max(
                      s.ranges.bass.minPitch,
                      v || s.ranges.bass.maxPitch,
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
          Пресеты:
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) {
                const preset = presets.find((p) => p.id === e.target.value);
                if (preset) onLoadPreset(preset);
                e.target.value = "";
              }
            }}
          >
            <option value="">Выберите пресет...</option>
            {presets.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={() => {
            onOpenSavePreset();
          }}
        >
          Сохранить пресет
        </button>
      </div>
      {presets.length > 0 && (
        <div className="form-row" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
          {presets.map((preset) => (
            <div
              key={preset.id}
              style={{
                display: "flex",
                gap: "0.25rem",
                alignItems: "center",
                padding: "0.25rem",
                border: "1px solid #ccc",
                borderRadius: "4px",
              }}
            >
              <span style={{ fontSize: "0.9rem" }}>{preset.name}</span>
              <button
                onClick={() => onLoadPreset(preset)}
                style={{ fontSize: "0.8rem", padding: "0.2rem 0.4rem" }}
              >
                Загрузить
              </button>
              <button
                onClick={() => onEditPreset(preset)}
                style={{ fontSize: "0.8rem", padding: "0.2rem 0.4rem" }}
              >
                Редактировать
              </button>
              <button
                onClick={() => onDeletePreset(preset.id)}
                style={{ fontSize: "0.8rem", padding: "0.2rem 0.4rem" }}
              >
                Удалить
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
};


