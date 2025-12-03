export type Pitch = number; // MIDI note number, e.g. 60 = C4

export type TrackRole = "melody" | "chords" | "bass";

export interface Note {
  id: string;
  trackId: string;
  pitch: Pitch;
  start: number; // in beats
  duration: number; // in beats
  velocity: number; // 0..1
}

export interface Track {
  id: string;
  name: string;
  role: TrackRole;
  notes: Note[];
}

export type ScaleType =
  | "major"
  | "natural_minor"
  | "harmonic_minor"
  | "dorian"
  | "phrygian"
  | "lydian"
  | "mixolydian"
  | "locrian";

export type PitchClass =
  | "C"
  | "C#"
  | "D"
  | "D#"
  | "E"
  | "F"
  | "F#"
  | "G"
  | "G#"
  | "A"
  | "A#"
  | "B";

export interface Scale {
  root: PitchClass;
  type: ScaleType;
}

export type ChordQuality =
  | "maj"
  | "min"
  | "dim"
  | "maj7"
  | "min7"
  | "dom7"
  | "dim7"
  | "half-dim7"
  | "sus2"
  | "sus4"
  | "add9";

export interface Chord {
  root: PitchClass;
  quality: ChordQuality;
  octave: number;
}

export interface TimeSignature {
  beatsPerBar: number;
  beatUnit: number;
}

export type TimeSignaturePreset =
  | "4/4"
  | "3/4"
  | "2/4"
  | "6/8"
  | "9/8"
  | "12/8"
  | "5/4"
  | "7/8"
  | "custom";

export function timeSignatureFromPreset(
  preset: TimeSignaturePreset,
): TimeSignature {
  switch (preset) {
    case "4/4":
      return { beatsPerBar: 4, beatUnit: 4 };
    case "3/4":
      return { beatsPerBar: 3, beatUnit: 4 };
    case "2/4":
      return { beatsPerBar: 2, beatUnit: 4 };
    case "6/8":
      return { beatsPerBar: 6, beatUnit: 8 };
    case "9/8":
      return { beatsPerBar: 9, beatUnit: 8 };
    case "12/8":
      return { beatsPerBar: 12, beatUnit: 8 };
    case "5/4":
      return { beatsPerBar: 5, beatUnit: 4 };
    case "7/8":
      return { beatsPerBar: 7, beatUnit: 8 };
    case "custom":
    default:
      return { beatsPerBar: 4, beatUnit: 4 };
  }
}

export interface GridSettings {
  timeSignature: TimeSignature;
  bars: number;
  subdivision: number; // how many steps per beat (e.g. 4 = 1/16 notes)
}

export type NoteLengthPreset = "short" | "medium" | "long" | "mixed";

export interface RoleDensitySettings {
  melody: number; // 0..1
  chords: number; // 0..1 (как часто дублировать/дробить аккорды в такте)
  bass: number; // 0..1 (частота басовых нот)
}

export interface RoleVelocitySettings {
  melody: number; // 0..1 - базовая velocity для мелодии
  chords: number; // 0..1 - базовая velocity для аккордов
  bass: number; // 0..1 - базовая velocity для баса
}

export type ChordProgressionPattern =
  | "i-v-vi-iv" // 1-5-6-4 (популярная)
  | "i-iv-v-i" // 1-4-5-1 (классическая)
  | "i-vi-iv-v" // 1-6-4-5 (50s progression)
  | "i-iii-vi-iv" // 1-3-6-4
  | "i-v-iv-i" // 1-5-4-1
  | "i-vi-ii-v" // 1-6-2-5 (jazz)
  | "i-iv-i-v" // 1-4-1-5
  | "i-iii-iv-v" // 1-3-4-5
  | "i-ii-vi-v" // 1-2-6-5
  | "i-vi-v-iv" // 1-6-5-4
  | "i-iii-v-vi" // 1-3-5-6
  | "random"; // случайная

export type BassRhythmPattern =
  | "simple" // простая четверть
  | "eighth" // восьмые
  | "syncopated" // синкопированный
  | "walking" // walking bass
  | "random"; // случайный

export type ChordRhythmPattern =
  | "whole" // целый такт
  | "half" // половинки
  | "quarter" // четверти
  | "syncopated" // синкопированный
  | "random"; // случайный

export interface RoleRangeSettings {
  melody: {
    useCustom: boolean;
    minPitch: Pitch;
    maxPitch: Pitch;
  };
  chords: {
    useCustom: boolean;
    minPitch: Pitch;
    maxPitch: Pitch;
  };
  bass: {
    useCustom: boolean;
    minPitch: Pitch;
    maxPitch: Pitch;
  };
}

export type GenerationMode = "harmony-first" | "melody-first";

export interface HumanizationSettings {
  enabled: boolean;
  timingIntensity: number; // 0..1 - насколько сильно сдвигать по времени
  velocityIntensity: number; // 0..1 - насколько сильно варьировать velocity
}

export type ArpeggioDirection = "up" | "down" | "up-down" | "down-up";

export interface ArpeggioSettings {
  enabled: boolean;
  direction: ArpeggioDirection;
  speed: number; // 0..1 - скорость арпеджио (0 = медленно, 1 = быстро)
  chordBased: boolean; // использовать ноты из аккордов для арпеджио
}

export interface RhythmSettings {
  swing: number; // 0..1 - интенсивность swing (смещение нечётных восьмых)
  syncopation: number; // 0..1 - вероятность синкоп (акценты на слабых долях)
}

export type ChordType = "triads" | "sevenths" | "extended";

// Характер движения мелодии
export type MelodyContour = "stepwise" | "leapy" | "mixed";

export interface GenerationSettings {
  scale: Scale;
  tempo: number;
  grid: GridSettings;
  timeSignaturePreset: TimeSignaturePreset;
  noteLengthPreset: NoteLengthPreset;
  density: RoleDensitySettings;
  ranges: RoleRangeSettings;
  velocity: RoleVelocitySettings;
  chordProgressionPattern: ChordProgressionPattern;
  chordType: ChordType;
  bassRhythmPattern: BassRhythmPattern;
  chordRhythmPattern: ChordRhythmPattern;
  rhythm: RhythmSettings;
  arpeggio: ArpeggioSettings;
  includeMelody: boolean;
  includeChords: boolean;
  includeBass: boolean;
  generationMode: GenerationMode;
  humanization: HumanizationSettings;
  melodyContour: MelodyContour;
}

export interface Song {
  id: string;
  settings: GenerationSettings;
  tracks: Track[];
}

export interface Preset {
  id: string;
  name: string;
  settings: GenerationSettings;
  createdAt: number; // timestamp
}


