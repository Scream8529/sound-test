import React from "react";
import {
  GenerationSettings,
  PitchClass,
  ScaleType,
  TimeSignaturePreset,
  timeSignatureFromPreset,
} from "../../core/musicTypes";
import { ROOTS, SCALE_TYPES, TIME_SIGNATURE_PRESETS } from "../../config/musicOptions";

type SettingsDispatch = React.Dispatch<
  React.SetStateAction<GenerationSettings>
>;

interface BasicSettingsTabProps {
  settings: GenerationSettings;
  setSettings: SettingsDispatch;
}

export const BasicSettingsTab: React.FC<BasicSettingsTabProps> = ({
  settings,
  setSettings,
}) => {
  return (
    <>
      <div className="form-row">
        <label>
          Гамма:
          <select
            value={settings.scale.root}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                scale: { ...s.scale, root: e.target.value as PitchClass },
              }))
            }
          >
            {ROOTS.map((root) => (
              <option key={root} value={root}>
                {root}
              </option>
            ))}
          </select>
        </label>
        <label>
          Тип:
          <select
            value={settings.scale.type}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                scale: {
                  ...s.scale,
                  type: e.target.value as ScaleType,
                },
              }))
            }
          >
            {SCALE_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="form-row">
        <label title="Скорость композиции в ударах в минуту. 60-80 = медленно, 120-140 = средний темп, 160+ = быстро.">
          Темп (BPM):
          <input
            type="number"
            value={settings.tempo}
            min={40}
            max={220}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                tempo: Number(e.target.value) || s.tempo,
              }))
            }
          />
        </label>
        <label title="Количество тактов в композиции. Больше тактов = длиннее композиция.">
          Тактов:
          <input
            type="number"
            value={settings.grid.bars}
            min={1}
            max={16}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                grid: {
                  ...s.grid,
                  bars: Number(e.target.value) || s.grid.bars,
                },
              }))
            }
          />
        </label>
      </div>
      <div className="form-row">
        <label>
          Размер такта:
          <select
            value={settings.timeSignaturePreset}
            onChange={(e) => {
              const preset = e.target.value as TimeSignaturePreset;
              const timeSig = timeSignatureFromPreset(preset);
              setSettings((s) => ({
                ...s,
                timeSignaturePreset: preset,
                grid: {
                  ...s.grid,
                  timeSignature: timeSig,
                },
              }));
            }}
          >
            {TIME_SIGNATURE_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        {settings.timeSignaturePreset === "custom" && (
          <>
            <label>
              Долей в такте:
              <input
                type="number"
                value={settings.grid.timeSignature.beatsPerBar}
                min={1}
                max={16}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    grid: {
                      ...s.grid,
                      timeSignature: {
                        ...s.grid.timeSignature,
                        beatsPerBar:
                          Number(e.target.value) ||
                          s.grid.timeSignature.beatsPerBar,
                      },
                    },
                  }))
                }
              />
            </label>
            <label>
              Длительность доли:
              <select
                value={settings.grid.timeSignature.beatUnit}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    grid: {
                      ...s.grid,
                      timeSignature: {
                        ...s.grid.timeSignature,
                        beatUnit:
                          Number(e.target.value) ||
                          s.grid.timeSignature.beatUnit,
                      },
                    },
                  }))
                }
              >
                <option value={2}>2 (половинная)</option>
                <option value={4}>4 (четвертная)</option>
                <option value={8}>8 (восьмая)</option>
                <option value={16}>16 (шестнадцатая)</option>
              </select>
            </label>
          </>
        )}
      </div>
      <div className="form-row">
        <label title="Harmony-first: сначала генерируются аккорды, затем мелодия под них. Melody-first: сначала мелодия, затем аккорды под неё.">
          Режим генерации:
          <select
            value={settings.generationMode}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                generationMode: e.target.value as
                  | "harmony-first"
                  | "melody-first",
              }))
            }
          >
            <option value="harmony-first">
              Harmony-first (сначала аккорды, потом мелодия)
            </option>
            <option value="melody-first">
              Melody-first (сначала мелодия, потом аккорды)
            </option>
          </select>
        </label>
      </div>
      <div className="form-row">
        <label>
          <input
            type="checkbox"
            checked={settings.includeMelody}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                includeMelody: e.target.checked,
              }))
            }
          />
          Мелодия
        </label>
        <label>
          <input
            type="checkbox"
            checked={settings.includeChords}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                includeChords: e.target.checked,
              }))
            }
          />
          Аккорды
        </label>
        <label>
          <input
            type="checkbox"
            checked={settings.includeBass}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                includeBass: e.target.checked,
              }))
            }
          />
          Бас
        </label>
      </div>
    </>
  );
};


