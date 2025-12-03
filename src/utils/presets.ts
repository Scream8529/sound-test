import { GenerationSettings, Preset } from "../core/musicTypes";
import { v4 as uuidv4 } from "uuid";

const PRESETS_STORAGE_KEY = "sound_maker_presets";

// Стандартные пресеты
export const DEFAULT_PRESETS: Preset[] = [
  {
    id: "default-pop",
    name: "🎵 Поп-музыка",
    settings: {
      scale: { root: "C", type: "major" },
      tempo: 120,
      grid: {
        timeSignature: { beatsPerBar: 4, beatUnit: 4 },
        bars: 4,
        subdivision: 4,
      },
      timeSignaturePreset: "4/4",
      noteLengthPreset: "mixed",
      density: { melody: 0.7, chords: 0.6, bass: 0.5 },
      ranges: {
        melody: { useCustom: false, minPitch: 60, maxPitch: 84 },
        chords: { useCustom: false, minPitch: 48, maxPitch: 72 },
        bass: { useCustom: false, minPitch: 36, maxPitch: 55 },
      },
      velocity: { melody: 0.8, chords: 0.75, bass: 0.85 },
      chordProgressionPattern: "i-v-vi-iv",
      chordType: "triads",
      bassRhythmPattern: "simple",
      chordRhythmPattern: "whole",
      rhythm: { swing: 0, syncopation: 0.2 },
      melodyContour: "mixed",
      includeMelody: true,
      includeChords: true,
      includeBass: true,
      generationMode: "harmony-first",
      arpeggio: { enabled: false, direction: "up", speed: 0.5, chordBased: true },
      humanization: { enabled: true, timingIntensity: 0.5, velocityIntensity: 0.5 },
    },
    createdAt: Date.now(),
  },
  {
    id: "default-jazz",
    name: "🎷 Джаз",
    settings: {
      scale: { root: "C", type: "dorian" },
      tempo: 140,
      grid: {
        timeSignature: { beatsPerBar: 4, beatUnit: 4 },
        bars: 8,
        subdivision: 4,
      },
      timeSignaturePreset: "4/4",
      noteLengthPreset: "mixed",
      density: { melody: 0.8, chords: 0.7, bass: 0.6 },
      ranges: {
        melody: { useCustom: false, minPitch: 60, maxPitch: 84 },
        chords: { useCustom: false, minPitch: 48, maxPitch: 72 },
        bass: { useCustom: false, minPitch: 36, maxPitch: 55 },
      },
      velocity: { melody: 0.75, chords: 0.7, bass: 0.8 },
      chordProgressionPattern: "i-vi-ii-v",
      chordType: "sevenths",
      bassRhythmPattern: "walking",
      chordRhythmPattern: "syncopated",
      rhythm: { swing: 0.3, syncopation: 0.4 },
      melodyContour: "stepwise",
      includeMelody: true,
      includeChords: true,
      includeBass: true,
      generationMode: "harmony-first",
      arpeggio: { enabled: false, direction: "up", speed: 0.5, chordBased: true },
      humanization: { enabled: true, timingIntensity: 0.6, velocityIntensity: 0.6 },
    },
    createdAt: Date.now(),
  },
  {
    id: "default-ambient",
    name: "🌊 Эмбиент",
    settings: {
      scale: { root: "C", type: "natural_minor" },
      tempo: 80,
      grid: {
        timeSignature: { beatsPerBar: 4, beatUnit: 4 },
        bars: 8,
        subdivision: 4,
      },
      timeSignaturePreset: "4/4",
      noteLengthPreset: "long",
      density: { melody: 0.4, chords: 0.5, bass: 0.3 },
      ranges: {
        melody: { useCustom: false, minPitch: 60, maxPitch: 84 },
        chords: { useCustom: false, minPitch: 48, maxPitch: 72 },
        bass: { useCustom: false, minPitch: 36, maxPitch: 55 },
      },
      velocity: { melody: 0.6, chords: 0.65, bass: 0.7 },
      chordProgressionPattern: "i-vi-iv-v",
      chordType: "extended",
      bassRhythmPattern: "simple",
      chordRhythmPattern: "whole",
      rhythm: { swing: 0, syncopation: 0 },
      melodyContour: "stepwise",
      includeMelody: true,
      includeChords: true,
      includeBass: true,
      generationMode: "harmony-first",
      arpeggio: { enabled: true, direction: "up-down", speed: 0.3, chordBased: true },
      humanization: { enabled: true, timingIntensity: 0.3, velocityIntensity: 0.4 },
    },
    createdAt: Date.now(),
  },
  {
    id: "default-electronic",
    name: "⚡ Электроника",
    settings: {
      scale: { root: "C", type: "natural_minor" },
      tempo: 128,
      grid: {
        timeSignature: { beatsPerBar: 4, beatUnit: 4 },
        bars: 4,
        subdivision: 4,
      },
      timeSignaturePreset: "4/4",
      noteLengthPreset: "short",
      density: { melody: 0.9, chords: 0.8, bass: 0.7 },
      ranges: {
        melody: { useCustom: false, minPitch: 60, maxPitch: 84 },
        chords: { useCustom: false, minPitch: 48, maxPitch: 72 },
        bass: { useCustom: false, minPitch: 36, maxPitch: 55 },
      },
      velocity: { melody: 0.85, chords: 0.8, bass: 0.9 },
      chordProgressionPattern: "i-v-vi-iv",
      chordType: "triads",
      bassRhythmPattern: "syncopated",
      chordRhythmPattern: "quarter",
      rhythm: { swing: 0.1, syncopation: 0.5 },
      melodyContour: "leapy",
      includeMelody: true,
      includeChords: true,
      includeBass: true,
      generationMode: "harmony-first",
      arpeggio: { enabled: true, direction: "up", speed: 0.8, chordBased: true },
      humanization: { enabled: true, timingIntensity: 0.4, velocityIntensity: 0.5 },
    },
    createdAt: Date.now(),
  },
  {
    id: "default-ethnic-middle-east",
    name: "🪈 Этника (Ближний Восток)",
    settings: {
      scale: { root: "D", type: "phrygian" },
      tempo: 110,
      grid: {
        timeSignature: { beatsPerBar: 4, beatUnit: 4 },
        bars: 8,
        subdivision: 4,
      },
      timeSignaturePreset: "4/4",
      noteLengthPreset: "mixed",
      density: { melody: 0.7, chords: 0.4, bass: 0.6 },
      ranges: {
        melody: { useCustom: false, minPitch: 62, maxPitch: 86 },
        chords: { useCustom: false, minPitch: 48, maxPitch: 74 },
        bass: { useCustom: false, minPitch: 36, maxPitch: 52 },
      },
      velocity: { melody: 0.85, chords: 0.6, bass: 0.8 },
      chordProgressionPattern: "i-iii-iv-v",
      chordType: "triads",
      bassRhythmPattern: "syncopated",
      chordRhythmPattern: "quarter",
      rhythm: { swing: 0.05, syncopation: 0.6 },
      melodyContour: "leapy",
      includeMelody: true,
      includeChords: true,
      includeBass: true,
      generationMode: "melody-first",
      arpeggio: {
        enabled: true,
        direction: "up-down",
        speed: 0.6,
        chordBased: false,
      },
      humanization: {
        enabled: true,
        timingIntensity: 0.6,
        velocityIntensity: 0.6,
      },
    },
    createdAt: Date.now(),
  },
  {
    id: "default-ethnic-balkan",
    name: "🪗 Этника (Балканы)",
    settings: {
      scale: { root: "A", type: "harmonic_minor" },
      tempo: 135,
      grid: {
        timeSignature: { beatsPerBar: 7, beatUnit: 8 },
        bars: 8,
        subdivision: 4,
      },
      timeSignaturePreset: "7/8",
      noteLengthPreset: "mixed",
      density: { melody: 0.8, chords: 0.5, bass: 0.7 },
      ranges: {
        melody: { useCustom: false, minPitch: 62, maxPitch: 88 },
        chords: { useCustom: false, minPitch: 50, maxPitch: 76 },
        bass: { useCustom: false, minPitch: 36, maxPitch: 52 },
      },
      velocity: { melody: 0.9, chords: 0.7, bass: 0.85 },
      chordProgressionPattern: "i-iv-i-v",
      chordType: "sevenths",
      bassRhythmPattern: "syncopated",
      chordRhythmPattern: "syncopated",
      rhythm: { swing: 0.0, syncopation: 0.8 },
      melodyContour: "mixed",
      includeMelody: true,
      includeChords: true,
      includeBass: true,
      generationMode: "harmony-first",
      arpeggio: {
        enabled: false,
        direction: "up",
        speed: 0.5,
        chordBased: true,
      },
      humanization: {
        enabled: true,
        timingIntensity: 0.7,
        velocityIntensity: 0.7,
      },
    },
    createdAt: Date.now(),
  },
];

export function savePreset(name: string, settings: GenerationSettings): Preset {
  const preset: Preset = {
    id: uuidv4(),
    name,
    settings,
    createdAt: Date.now(),
  };

  const presets = loadAllPresets();
  presets.push(preset);
  localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));

  return preset;
}

export function loadAllPresets(): Preset[] {
  try {
    const stored = localStorage.getItem(PRESETS_STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as Preset[];
  } catch {
    return [];
  }
}

export function deletePreset(presetId: string): void {
  const presets = loadAllPresets();
  const filtered = presets.filter((p) => p.id !== presetId);
  localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(filtered));
}

export function updatePreset(
  presetId: string,
  name: string,
  settings: GenerationSettings,
): void {
  const presets = loadAllPresets();
  const index = presets.findIndex((p) => p.id === presetId);
  if (index !== -1) {
    presets[index] = {
      ...presets[index],
      name,
      settings,
    };
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
  }
}

// Инициализация стандартных пресетов:
// если в localStorage ещё ничего нет, записываем DEFAULT_PRESETS один раз.
export function initDefaultPresetsIfEmpty(): Preset[] {
  const loaded = loadAllPresets();
  if (loaded.length === 0) {
    try {
      localStorage.setItem(
        PRESETS_STORAGE_KEY,
        JSON.stringify(DEFAULT_PRESETS),
      );
      return DEFAULT_PRESETS;
    } catch {
      return DEFAULT_PRESETS;
    }
  }
  return loaded;
}


