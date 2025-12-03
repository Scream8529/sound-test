import React from "react";
import {
  ChordProgressionPattern,
  ChordRhythmPattern,
  ChordType,
  GenerationSettings,
} from "../../core/musicTypes";
import {
  CHORD_PROGRESSION_PATTERNS,
  CHORD_RHYTHM_PATTERNS,
} from "../../config/musicOptions";

type SettingsDispatch = React.Dispatch<
  React.SetStateAction<GenerationSettings>
>;

interface HarmonySettingsTabProps {
  settings: GenerationSettings;
  setSettings: SettingsDispatch;
}

export const HarmonySettingsTab: React.FC<HarmonySettingsTabProps> = ({
  settings,
  setSettings,
}) => {
  return (
    <>
      <div className="form-row">
        <label>
          Паттерн прогрессии:
          <select
            value={settings.chordProgressionPattern}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                chordProgressionPattern:
                  e.target.value as ChordProgressionPattern,
              }))
            }
          >
            {CHORD_PROGRESSION_PATTERNS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Тип аккордов:
          <select
            value={settings.chordType}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                chordType: e.target.value as ChordType,
              }))
            }
          >
            <option value="triads">Триады (3 ноты)</option>
            <option value="sevenths">Септаккорды (4 ноты)</option>
            <option value="extended">Расширенные (add9)</option>
          </select>
        </label>
      </div>
      <div className="form-row">
        <label title="Как часто играют аккорды: Whole = один аккорд на такт, Half = два аккорда, Quarter = четыре аккорда, Syncopated = синкопированный ритм.">
          Ритм аккордов:
          <select
            value={settings.chordRhythmPattern}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                chordRhythmPattern: e.target.value as ChordRhythmPattern,
              }))
            }
          >
            {CHORD_RHYTHM_PATTERNS.map((p) => (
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


