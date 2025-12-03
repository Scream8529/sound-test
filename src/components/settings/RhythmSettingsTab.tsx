import React from "react";
import {
  BassRhythmPattern,
  GenerationSettings,
} from "../../core/musicTypes";
import { BASS_RHYTHM_PATTERNS } from "../../config/musicOptions";

type SettingsDispatch = React.Dispatch<
  React.SetStateAction<GenerationSettings>
>;

interface RhythmSettingsTabProps {
  settings: GenerationSettings;
  setSettings: SettingsDispatch;
}

export const RhythmSettingsTab: React.FC<RhythmSettingsTabProps> = ({
  settings,
  setSettings,
}) => {
  return (
    <>
      <div className="form-row">
        <label title="Swing - смещение слабых долей, создает джазовый ритм. 0 = прямой ритм, 1 = максимальный swing.">
          Swing:
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.rhythm.swing}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                rhythm: {
                  ...s.rhythm,
                  swing: Number(e.target.value),
                },
              }))
            }
          />
          <span>{settings.rhythm.swing.toFixed(2)}</span>
        </label>
        <label title="Синкопы - акценты на слабых долях, создают динамичный ритм. 0 = нет синкоп, 1 = много синкоп.">
          Синкопы:
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.rhythm.syncopation}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                rhythm: {
                  ...s.rhythm,
                  syncopation: Number(e.target.value),
                },
              }))
            }
          />
          <span>{settings.rhythm.syncopation.toFixed(2)}</span>
        </label>
      </div>
      <div className="form-row">
        <label title="Ритмический паттерн для басовой линии. Simple = четверти на сильных долях, Walking = постоянные четверти, Syncopated = на слабых долях.">
          Ритм баса:
          <select
            value={settings.bassRhythmPattern}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                bassRhythmPattern: e.target.value as BassRhythmPattern,
              }))
            }
          >
            {BASS_RHYTHM_PATTERNS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </>
  );
};


