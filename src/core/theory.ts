import {
  Chord,
  ChordQuality,
  Pitch,
  PitchClass,
  Scale,
  ScaleType,
} from "./musicTypes";

const PITCH_CLASS_TO_SEMITONE: Record<PitchClass, number> = {
  C: 0,
  "C#": 1,
  D: 2,
  "D#": 3,
  E: 4,
  F: 5,
  "F#": 6,
  G: 7,
  "G#": 8,
  A: 9,
  "A#": 10,
  B: 11,
};

const SEMITONE_TO_PITCH_CLASS: PitchClass[] = [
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

export function pitchClassToSemitone(pc: PitchClass): number {
  return PITCH_CLASS_TO_SEMITONE[pc];
}

export function semitoneToPitchClass(semi: number): PitchClass {
  const normalized = ((semi % 12) + 12) % 12;
  return SEMITONE_TO_PITCH_CLASS[normalized];
}

export function makePitch(pc: PitchClass, octave: number): Pitch {
  return pitchClassToSemitone(pc) + (octave + 1) * 12;
}

export function transposePitch(pitch: Pitch, semitones: number): Pitch {
  return pitch + semitones;
}

export function getScaleIntervals(type: ScaleType): number[] {
  switch (type) {
    case "major":
      // Ionian
      return [0, 2, 4, 5, 7, 9, 11];
    case "natural_minor":
      // Aeolian
      return [0, 2, 3, 5, 7, 8, 10];
    case "harmonic_minor":
      // 1 2 b3 4 5 b6 7
      return [0, 2, 3, 5, 7, 8, 11];
    case "dorian":
      return [0, 2, 3, 5, 7, 9, 10];
    case "phrygian":
      return [0, 1, 3, 5, 7, 8, 10];
    case "lydian":
      return [0, 2, 4, 6, 7, 9, 11];
    case "mixolydian":
      return [0, 2, 4, 5, 7, 9, 10];
    case "locrian":
      return [0, 1, 3, 5, 6, 8, 10];
    default:
      // fallback: natural minor
      return [0, 2, 3, 5, 7, 8, 10];
  }
}

export function buildScalePitches(scale: Scale, baseOctave: number): Pitch[] {
  const rootSemi = pitchClassToSemitone(scale.root);
  const intervals = getScaleIntervals(scale.type);
  return intervals.map((interval) => rootSemi + interval + (baseOctave + 1) * 12);
}

export function chordDegreesForScale(type: ScaleType): ChordQuality[] {
  switch (type) {
    case "major":
      // I ii iii IV V vi vii°
      return ["maj", "min", "min", "maj", "maj", "min", "dim"];
    case "natural_minor":
      // i ii° III iv v VI VII
      return ["min", "dim", "maj", "min", "min", "maj", "maj"];
    case "harmonic_minor":
      // i ii° III+ iv V VI vii°
      // упрощённо: i ii° III iv V VI vii°
      return ["min", "dim", "maj", "min", "maj", "maj", "dim"];
    case "dorian":
      // i ii III IV v vi° VII
      return ["min", "min", "maj", "maj", "min", "dim", "maj"];
    case "phrygian":
      // i II III iv v° VI vii
      return ["min", "maj", "maj", "min", "dim", "maj", "min"];
    case "lydian":
      // I II iii iv° V vi vii
      return ["maj", "maj", "min", "dim", "maj", "min", "min"];
    case "mixolydian":
      // I ii iii° IV v vi VII
      return ["maj", "min", "dim", "maj", "min", "min", "maj"];
    case "locrian":
      // i° II iii iv V VI VII
      return ["dim", "maj", "min", "min", "maj", "maj", "maj"];
    default:
      return ["min", "dim", "maj", "min", "min", "maj", "maj"];
  }
}

export function chordDegreesForScaleSevenths(type: ScaleType): ChordQuality[] {
  switch (type) {
    case "major":
      // Imaj7 iim7 iiim7 IVmaj7 V7 vim7 viim7b5
      return ["maj7", "min7", "min7", "maj7", "dom7", "min7", "half-dim7"];
    case "natural_minor":
      // im7 iim7b5 IIImaj7 ivm7 vm7 VImaj7 VII7
      return ["min7", "half-dim7", "maj7", "min7", "min7", "maj7", "dom7"];
    case "harmonic_minor":
      // im(maj7) iim7b5 IIImaj7#5 ivm7 V7 VImaj7 viim7b5
      return ["min7", "half-dim7", "maj7", "min7", "dom7", "maj7", "half-dim7"];
    case "dorian":
      // im7 iim7 IIImaj7 IV7 vm7 vim7b5 VIImaj7
      return ["min7", "min7", "maj7", "dom7", "min7", "half-dim7", "maj7"];
    case "phrygian":
      // im7 IImaj7 IIImaj7 ivm7 vdim7 VImaj7 vim7
      return ["min7", "maj7", "maj7", "min7", "dim7", "maj7", "min7"];
    case "lydian":
      // Imaj7 IImaj7 iiim7 ivm7b5 V7 vim7 viim7
      return ["maj7", "maj7", "min7", "half-dim7", "dom7", "min7", "min7"];
    case "mixolydian":
      // I7 iim7 iiim7b5 IVmaj7 vm7 vim7 VIImaj7
      return ["dom7", "min7", "half-dim7", "maj7", "min7", "min7", "maj7"];
    case "locrian":
      // im7b5 IImaj7 iiim7 ivm7 Vmaj7 VImaj7 VIImaj7
      return ["half-dim7", "maj7", "min7", "min7", "maj7", "maj7", "maj7"];
    default:
      return ["min7", "half-dim7", "maj7", "min7", "min7", "maj7", "dom7"];
  }
}

export function buildDiatonicChord(
  scale: Scale,
  degree: number,
  octave: number,
  chordType: "triads" | "sevenths" | "extended" = "triads",
): Chord {
  const degreeIndex = ((degree - 1) % 7 + 7) % 7;
  const scaleIntervals = getScaleIntervals(scale.type);
  const rootOffset = scaleIntervals[degreeIndex];
  const rootPc = semitoneToPitchClass(
    pitchClassToSemitone(scale.root) + rootOffset,
  );

  let qualities: ChordQuality[];
  if (chordType === "sevenths") {
    qualities = chordDegreesForScaleSevenths(scale.type);
  } else if (chordType === "extended") {
    // Для extended используем септаккорды, но можно добавить add9 случайно
    qualities = chordDegreesForScaleSevenths(scale.type);
    // Случайно заменяем некоторые на add9
    if (Math.random() < 0.3) {
      const baseQuality = qualities[degreeIndex];
      if (baseQuality === "maj7") {
        qualities = [...qualities];
        qualities[degreeIndex] = "add9";
      }
    }
  } else {
    qualities = chordDegreesForScale(scale.type);
  }

  const quality = qualities[degreeIndex];
  return { root: rootPc, quality, octave };
}

export function chordToPitches(chord: Chord): Pitch[] {
  const rootPitch = makePitch(chord.root, chord.octave);
  let intervals: number[];
  switch (chord.quality) {
    case "maj":
      intervals = [0, 4, 7];
      break;
    case "min":
      intervals = [0, 3, 7];
      break;
    case "dim":
      intervals = [0, 3, 6];
      break;
    case "maj7":
      intervals = [0, 4, 7, 11];
      break;
    case "min7":
      intervals = [0, 3, 7, 10];
      break;
    case "dom7":
      intervals = [0, 4, 7, 10];
      break;
    case "dim7":
      intervals = [0, 3, 6, 9];
      break;
    case "half-dim7":
      intervals = [0, 3, 6, 10];
      break;
    case "sus2":
      intervals = [0, 2, 7];
      break;
    case "sus4":
      intervals = [0, 5, 7];
      break;
    case "add9":
      intervals = [0, 4, 7, 14]; // 9 = 2 + октава
      break;
    default:
      intervals = [0, 4, 7];
  }
  return intervals.map((i) => rootPitch + i);
}

export function isPitchInScale(pitch: Pitch, scale: Scale): boolean {
  const pc = semitoneToPitchClass(pitch % 12);
  const baseScale = buildScalePitches(scale, 4).map((p) => semitoneToPitchClass(p % 12));
  return baseScale.includes(pc);
}


