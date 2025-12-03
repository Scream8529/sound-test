import {
  ArpeggioDirection,
  BassRhythmPattern,
  ChordProgressionPattern,
  ChordRhythmPattern,
  MelodyContour,
  NoteLengthPreset,
  PitchClass,
  ScaleType,
  TimeSignaturePreset,
} from "../core/musicTypes";

export const ROOTS: PitchClass[] = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];

export const SCALE_TYPES: { id: ScaleType; label: string }[] = [
  { id: "major", label: "Major (Ionian)" },
  { id: "natural_minor", label: "Natural minor (Aeolian)" },
  { id: "harmonic_minor", label: "Harmonic minor" },
  { id: "dorian", label: "Dorian" },
  { id: "phrygian", label: "Phrygian" },
  { id: "lydian", label: "Lydian" },
  { id: "mixolydian", label: "Mixolydian" },
  { id: "locrian", label: "Locrian" },
];

export const MELODY_CONTOURS: {
  id: MelodyContour;
  label: string;
  description: string;
}[] = [
  {
    id: "stepwise",
    label: "Плавная (по ступеням)",
    description:
      "Мелодия двигается в основном по соседним ступеням без больших скачков.",
  },
  {
    id: "leapy",
    label: "Скачками",
    description:
      "Мелодия делает больше скачков, подходит для более выразительных линий.",
  },
  {
    id: "mixed",
    label: "Смешанная",
    description: "Смесь плавного движения и скачков.",
  },
];

export const NOTE_LENGTH_PRESETS: NoteLengthPreset[] = [
  "short",
  "medium",
  "long",
  "mixed",
];

export const CHORD_PROGRESSION_PATTERNS: {
  id: ChordProgressionPattern;
  label: string;
}[] = [
  { id: "i-v-vi-iv", label: "1-5-6-4 (популярная)" },
  { id: "i-iv-v-i", label: "1-4-5-1 (классическая)" },
  { id: "i-vi-iv-v", label: "1-6-4-5 (50s progression)" },
  { id: "i-iii-vi-iv", label: "1-3-6-4" },
  { id: "i-v-iv-i", label: "1-5-4-1" },
  { id: "i-vi-ii-v", label: "1-6-2-5 (jazz)" },
  { id: "i-iv-i-v", label: "1-4-1-5" },
  { id: "i-iii-iv-v", label: "1-3-4-5" },
  { id: "i-ii-vi-v", label: "1-2-6-5" },
  { id: "i-vi-v-iv", label: "1-6-5-4" },
  { id: "i-iii-v-vi", label: "1-3-5-6" },
  { id: "random", label: "Случайная" },
];

export const BASS_RHYTHM_PATTERNS: { id: BassRhythmPattern; label: string }[] = [
  { id: "simple", label: "Простая (четверть)" },
  { id: "eighth", label: "Восьмые" },
  { id: "syncopated", label: "Синкопированный" },
  { id: "walking", label: "Walking bass" },
  { id: "random", label: "Случайный" },
];

export const CHORD_RHYTHM_PATTERNS: {
  id: ChordRhythmPattern;
  label: string;
}[] = [
  { id: "whole", label: "Целый такт" },
  { id: "half", label: "Половинки" },
  { id: "quarter", label: "Четверти" },
  { id: "syncopated", label: "Синкопированный" },
  { id: "random", label: "Случайный" },
];

export const ARPEGGIO_DIRECTIONS: {
  id: ArpeggioDirection;
  label: string;
}[] = [
  { id: "up", label: "Вверх" },
  { id: "down", label: "Вниз" },
  { id: "up-down", label: "Вверх-вниз" },
  { id: "down-up", label: "Вниз-вверх" },
];

export const TIME_SIGNATURE_PRESETS: {
  id: TimeSignaturePreset;
  label: string;
}[] = [
  { id: "4/4", label: "4/4 (обычный)" },
  { id: "3/4", label: "3/4 (вальс)" },
  { id: "2/4", label: "2/4" },
  { id: "6/8", label: "6/8" },
  { id: "9/8", label: "9/8" },
  { id: "12/8", label: "12/8" },
  { id: "5/4", label: "5/4" },
  { id: "7/8", label: "7/8" },
  { id: "custom", label: "Произвольный" },
];


