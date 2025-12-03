import {
  BassRhythmPattern,
  ChordProgressionPattern,
  ChordRhythmPattern,
  GenerationSettings,
  Note,
  NoteLengthPreset,
  Pitch,
  Song,
  Track,
} from "../core/musicTypes";
import {
  buildDiatonicChord,
  buildScalePitches,
  chordToPitches,
  isPitchInScale,
} from "../core/theory";

import { v4 as uuidv4 } from "uuid";

function chooseNoteDuration(preset: NoteLengthPreset): number {
  const beat = 1;
  const sixteenth = beat / 4;
  const eighth = beat / 2;
  const quarter = beat;
  const half = beat * 2;

  switch (preset) {
    case "short":
      return sixteenth;
    case "medium":
      return eighth;
    case "long":
      return half;
    case "mixed":
    default: {
      const r = Math.random();
      if (r < 0.4) return sixteenth;
      if (r < 0.75) return eighth;
      if (r < 0.93) return quarter;
      return half;
    }
  }
}

function pickPitchFromScaleRange(
  scalePitches: Pitch[],
  minPitch: Pitch,
  maxPitch: Pitch,
  avoidPitch: Pitch | null = null,
  avoidHistory: Pitch[] = [],
): Pitch {
  const candidates: Pitch[] = [];
  for (let octaveShift = -2; octaveShift <= 4; octaveShift += 1) {
    scalePitches.forEach((base) => {
      const candidate = base + octaveShift * 12;
      if (candidate >= minPitch && candidate <= maxPitch) {
        candidates.push(candidate);
      }
    });
  }

  if (candidates.length === 0) {
    return Math.round((minPitch + maxPitch) / 2);
  }

  // Фильтруем кандидатов, избегая повторений
  let filteredCandidates = candidates;
  if (avoidPitch !== null || avoidHistory.length > 0) {
    filteredCandidates = candidates.filter(
      (p) => p !== avoidPitch && !avoidHistory.includes(p)
    );
    // Если после фильтрации не осталось кандидатов, используем все
    if (filteredCandidates.length === 0) {
      filteredCandidates = candidates;
    }
  }

  // Добавляем небольшое предпочтение к нотам, которые не использовались недавно
  // Это создает больше разнообразия
  const idx = Math.floor(Math.random() * filteredCandidates.length);
  return filteredCandidates[idx];
}

function getProgressionDegrees(
  pattern: ChordProgressionPattern,
  bars: number,
): number[] {
  const patterns: Record<ChordProgressionPattern, number[]> = {
    "i-v-vi-iv": [1, 5, 6, 4],
    "i-iv-v-i": [1, 4, 5, 1],
    "i-vi-iv-v": [1, 6, 4, 5],
    "i-iii-vi-iv": [1, 3, 6, 4],
    "i-v-iv-i": [1, 5, 4, 1],
    "i-vi-ii-v": [1, 6, 2, 5],
    "i-iv-i-v": [1, 4, 1, 5],
    "i-iii-iv-v": [1, 3, 4, 5],
    "i-ii-vi-v": [1, 2, 6, 5],
    "i-vi-v-iv": [1, 6, 5, 4],
    "i-iii-v-vi": [1, 3, 5, 6],
    random: [],
  };

  if (pattern === "random") {
    const allDegrees = [1, 2, 3, 4, 5, 6, 7];
    const result: number[] = [];

    for (let i = 0; i < bars; i += 1) {
      if (i === 0) {
        // Всегда начинаем с тоники
        result.push(1);
        continue;
      }

      if (i === bars - 1) {
        // В конце возвращаемся на тонику или доминанту
        const endChoices = [1, 5];
        const last = result[result.length - 1];
        const filtered = endChoices.filter((d) => d !== last);
        result.push(
          (filtered.length > 0 ? filtered : endChoices)[
          Math.floor(Math.random() * (filtered.length || endChoices.length))
          ],
        );
        continue;
      }

      const last = result[result.length - 1];
      const candidates = allDegrees.filter((d) => d !== last);
      const idx = Math.floor(Math.random() * candidates.length);
      result.push(candidates[idx]);
    }

    return result;
  }

  const basePattern = patterns[pattern];
  const result: number[] = [];
  for (let i = 0; i < bars; i += 1) {
    result.push(basePattern[i % basePattern.length]);
  }
  return result;
}

function generateChordProgression(
  settings: GenerationSettings,
): Pitch[][] {
  const { grid, scale, chordProgressionPattern, chordType } = settings;
  const bars = grid.bars;
  const degreesPattern = getProgressionDegrees(chordProgressionPattern, bars);
  const chordsPerBar = 1;
  const progression: Pitch[][] = [];

  for (let bar = 0; bar < bars; bar += 1) {
    const degree = degreesPattern[bar];
    const chord = buildDiatonicChord(scale, degree, 3, chordType);
    const chordPitches = chordToPitches(chord);
    for (let i = 0; i < chordsPerBar; i += 1) {
      progression.push(chordPitches);
    }
  }

  return progression;
}

function getChordRhythmPositions(
  pattern: ChordRhythmPattern,
  beatsPerBar: number,
  density: number,
): { start: number; duration: number }[] {
  const positions: { start: number; duration: number }[] = [];

  switch (pattern) {
    case "whole":
      // Целый такт
      positions.push({ start: 0, duration: beatsPerBar });
      break;
    case "half":
      // Половинки
      for (let i = 0; i < beatsPerBar; i += 2) {
        if (Math.random() < density) {
          positions.push({ start: i, duration: 2 });
        }
      }
      if (positions.length === 0) positions.push({ start: 0, duration: beatsPerBar });
      break;
    case "quarter":
      // Четверти
      for (let i = 0; i < beatsPerBar; i += 1) {
        if (Math.random() < density) {
          positions.push({ start: i, duration: 1 });
        }
      }
      if (positions.length === 0) positions.push({ start: 0, duration: beatsPerBar });
      break;
    case "syncopated":
      // Синкопированный: на слабых долях
      for (let i = 0; i < beatsPerBar * 2; i += 1) {
        const pos = i * 0.5;
        if (pos % 1 !== 0 && Math.random() < density * 0.7) {
          positions.push({ start: pos, duration: 0.5 });
        }
      }
      if (positions.length === 0) positions.push({ start: 0, duration: beatsPerBar });
      break;
    case "random":
    default:
      // Случайные позиции
      for (let i = 0; i < beatsPerBar * 4; i += 1) {
        if (Math.random() < density) {
          positions.push({ start: i * 0.25, duration: 0.5 });
        }
      }
      if (positions.length === 0) positions.push({ start: 0, duration: beatsPerBar });
      break;
  }

  return positions.sort((a, b) => a.start - b.start);
}

function generateChordTrack(
  settings: GenerationSettings,
  progression: Pitch[][],
  trackId: string,
): Track {
  const notes: Note[] = [];
  const { grid, ranges, density, chordRhythmPattern } = settings;
  const beatsPerBar = grid.timeSignature.beatsPerBar;

  const chordMin = ranges.chords.useCustom ? ranges.chords.minPitch : 48; // C3
  const chordMax = ranges.chords.useCustom ? ranges.chords.maxPitch : 72; // C5

  progression.forEach((chordPitches, index) => {
    const bar = index;
    const barStart = bar * beatsPerBar;

    const positions = getChordRhythmPositions(
      chordRhythmPattern,
      beatsPerBar,
      density.chords,
    );

    positions.forEach(({ start, duration }) => {
      if (start >= beatsPerBar) return;

      chordPitches.forEach((p, idx) => {
        // Небольшое разнообразие: иногда сдвигаем верхнюю/нижнюю ноту аккорда на октаву
        let pitch = p;
        if (idx === 0 && Math.random() < 0.25) {
          pitch -= 12;
        } else if (idx === chordPitches.length - 1 && Math.random() < 0.25) {
          pitch += 12;
        }

        const clamped = Math.max(chordMin, Math.min(chordMax, pitch));
        let rawNote: Omit<Note, "id" | "trackId"> = {
          pitch: clamped,
          start: barStart + start,
          duration: Math.min(duration, beatsPerBar - start),
          velocity: settings.velocity.chords,
        };

        // Применяем swing и синкопы
        rawNote = applySwing(rawNote, settings);
        rawNote = applySyncopation(rawNote, settings);

        notes.push({
          id: uuidv4(),
          trackId,
          ...rawNote,
        });
      });
    });
  });

  return {
    id: trackId,
    name: "Chords",
    role: "chords",
    notes,
  };
}

function getBassRhythmPositions(
  pattern: BassRhythmPattern,
  beatsPerBar: number,
  density: number,
): number[] {
  const positions: number[] = [];

  switch (pattern) {
    case "simple":
      // Простая четверть на первую долю
      positions.push(0);
      break;
    case "eighth":
      // Восьмые на сильных долях
      for (let i = 0; i < beatsPerBar; i += 1) {
        if (Math.random() < density) {
          positions.push(i);
        }
      }
      break;
    case "syncopated":
      // Синкопированный: на слабых долях
      for (let i = 0; i < beatsPerBar * 2; i += 1) {
        const pos = i * 0.5;
        if (pos % 1 !== 0 && Math.random() < density * 0.8) {
          positions.push(pos);
        }
      }
      if (positions.length === 0) positions.push(0); // хотя бы одна нота
      break;
    case "walking":
      // Walking bass: четверти
      for (let i = 0; i < beatsPerBar; i += 1) {
        positions.push(i);
      }
      break;
    case "random":
    default:
      // Случайные позиции
      for (let i = 0; i < beatsPerBar * 4; i += 1) {
        if (Math.random() < density) {
          positions.push(i * 0.25);
        }
      }
      if (positions.length === 0) positions.push(0);
      break;
  }

  return positions.sort((a, b) => a - b);
}

function generateBassTrack(
  settings: GenerationSettings,
  progression: Pitch[][],
  trackId: string,
): Track {
  const notes: Note[] = [];
  const { grid, ranges, density, bassRhythmPattern, scale } = settings;
  const beatsPerBar = grid.timeSignature.beatsPerBar;

  const bassMin = ranges.bass.useCustom ? ranges.bass.minPitch : 36; // C2
  const bassMax = ranges.bass.useCustom ? ranges.bass.maxPitch : 55; // G3

  const scalePitches = buildScalePitches(scale, 3);

  // Помощник для выбора ноты баса рядом с целевой в пределах гаммы
  const pickBassNear = (target: Pitch): Pitch => {
    const candidates: Pitch[] = [];
    for (let octaveShift = -3; octaveShift <= 1; octaveShift += 1) {
      scalePitches.forEach((base) => {
        const candidate = base + octaveShift * 12;
        if (candidate >= bassMin && candidate <= bassMax) {
          candidates.push(candidate);
        }
      });
    }
    if (candidates.length === 0) {
      return Math.max(bassMin, Math.min(bassMax, target));
    }
    candidates.sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
    const top = candidates.slice(0, Math.min(4, candidates.length));
    return top[Math.floor(Math.random() * top.length)];
  };

  let lastBassPitch: Pitch | null = null;

  progression.forEach((chordPitches, index) => {
    const bar = index;
    const barStart = bar * beatsPerBar;

    const rootBase = chordPitches[0];
    // Базовый корень в удобной октаве
    const baseRootCandidate = rootBase - 24;
    const baseRoot =
      baseRootCandidate < bassMin
        ? rootBase - 12
        : baseRootCandidate;
    const root = Math.max(bassMin, Math.min(bassMax, baseRoot));

    const positions = getBassRhythmPositions(
      bassRhythmPattern,
      beatsPerBar,
      density.bass,
    );

    positions.forEach((pos) => {
      if (pos >= beatsPerBar) return;
      const start = barStart + pos;
      const duration = bassRhythmPattern === "walking" ? 1 : 0.5;

      let pitch: Pitch = root;

      if (bassRhythmPattern === "walking") {
        // Walking: стараемся идти ступенями и плавно двигаться к корню следующего аккорда
        const nextChord = progression[Math.min(index + 1, progression.length - 1)];
        const nextRootBase = nextChord[0];
        const nextRootCandidate = nextRootBase - 24;
        const nextRoot =
          nextRootCandidate < bassMin
            ? nextRootBase - 12
            : nextRootCandidate;
        const target = Math.max(bassMin, Math.min(bassMax, nextRoot));

        if (lastBassPitch === null) {
          pitch = pickBassNear(root);
        } else {
          const direction = target > lastBassPitch ? 1 : -1;
          const approx = lastBassPitch + direction * 2; // шаг примерно на тон
          pitch = pickBassNear(approx);
        }
      } else {
        // Для остальных паттернов: иногда используем проходящие ноты вокруг корня
        if (lastBassPitch !== null && Math.random() < 0.4) {
          const dir = Math.random() < 0.5 ? -1 : 1;
          const approx = lastBassPitch + dir * 2;
          pitch = pickBassNear(approx);
        } else {
          pitch = pickBassNear(root);
        }
      }

      lastBassPitch = pitch;

      let rawNote: Omit<Note, "id" | "trackId"> = {
        pitch,
        start,
        duration,
        velocity: settings.velocity.bass,
      };

      // Применяем swing и синкопы
      rawNote = applySwing(rawNote, settings);
      rawNote = applySyncopation(rawNote, settings);

      notes.push({
        id: uuidv4(),
        trackId,
        ...rawNote,
      });
    });
  });

  return {
    id: trackId,
    name: "Bass",
    role: "bass",
    notes,
  };
}

function applySwing(
  note: Omit<Note, "id" | "trackId">,
  settings: GenerationSettings,
): Omit<Note, "id" | "trackId"> {
  const { rhythm } = settings;
  if (rhythm.swing === 0) {
    return note;
  }

  // Swing применяется к восьмым нотам (0.5 beats)
  // Нечётные восьмые (1, 3, 5, 7...) сдвигаются вперёд
  const eighthNote = 0.5;
  const positionInBeat = (note.start % 1) / eighthNote;
  const isOddEighth = Math.floor(positionInBeat) % 2 === 1;

  if (isOddEighth) {
    // Сдвигаем нечётную восьмую вперёд
    const swingShift = rhythm.swing * 0.15; // максимум 15% от восьмой
    return {
      ...note,
      start: note.start + swingShift,
    };
  }

  return note;
}

function applySyncopation(
  note: Omit<Note, "id" | "trackId">,
  settings: GenerationSettings,
): Omit<Note, "id" | "trackId"> {
  const { rhythm } = settings;
  if (rhythm.syncopation === 0) {
    return note;
  }

  // Синкопы - акценты на слабых долях
  // Слабая доля = не на целых долях (0, 1, 2, 3...)
  const beatPosition = note.start % 1;
  const isOnBeat = beatPosition < 0.1 || beatPosition > 0.9; // близко к целой доле

  if (!isOnBeat && Math.random() < rhythm.syncopation) {
    // Увеличиваем velocity для синкоп
    return {
      ...note,
      velocity: Math.min(1.0, note.velocity * (1 + rhythm.syncopation * 0.3)),
    };
  }

  return note;
}

function applyHumanization(
  note: Omit<Note, "id" | "trackId">,
  settings: GenerationSettings,
): Omit<Note, "id" | "trackId"> {
  const { humanization } = settings;
  if (!humanization.enabled) {
    return note;
  }

  const timingShift =
    (Math.random() - 0.5) * 0.06 * humanization.timingIntensity;
  const velocityBase = note.velocity; // используем базовую velocity из настроек
  const velocityRange = 0.2 * humanization.velocityIntensity;
  const velocity = velocityBase + (Math.random() - 0.5) * velocityRange;

  return {
    ...note,
    start: note.start + timingShift,
    velocity: Math.max(0.1, Math.min(1.0, velocity)),
  };
}

function applyArpeggio(
  notes: Note[],
  settings: GenerationSettings,
  progression: Pitch[][] | null,
): Note[] {
  const { arpeggio, grid, scale } = settings;
  if (!arpeggio.enabled) {
    return notes;
  }

  const result: Note[] = [];
  const beatsPerBar = grid.timeSignature.beatsPerBar;

  notes.forEach((note) => {
    // Арпеджио применяется только к нотам длиннее 0.5 долей
    if (note.duration <= 0.5) {
      result.push(note);
      return;
    }

    // Определяем ноты для арпеджио
    let arpeggioPitches: Pitch[];
    if (arpeggio.chordBased && progression) {
      // Используем ноты из текущего аккорда
      const bar = Math.floor(note.start / beatsPerBar);
      const chordIndex = Math.min(bar, progression.length - 1);
      arpeggioPitches = progression[chordIndex];
    } else {
      // Используем ноты из гаммы вокруг текущей ноты
      const scalePitches = buildScalePitches(scale, 5);
      const minPitch = note.pitch - 7;
      const maxPitch = note.pitch + 7;
      arpeggioPitches = scalePitches.filter(
        (p) => p >= minPitch && p <= maxPitch,
      );
      if (arpeggioPitches.length === 0) {
        arpeggioPitches = [note.pitch];
      }
    }

    // Сортируем ноты
    const sorted = [...arpeggioPitches].sort((a, b) => a - b);

    // Определяем последовательность в зависимости от направления
    let sequence: Pitch[];
    switch (arpeggio.direction) {
      case "up":
        sequence = sorted;
        break;
      case "down":
        sequence = [...sorted].reverse();
        break;
      case "up-down":
        sequence = [...sorted, ...sorted.slice(1, -1).reverse()];
        break;
      case "down-up":
        sequence = [
          ...sorted.reverse(),
          ...sorted.slice(1, -1).reverse(),
        ];
        break;
      default:
        sequence = sorted;
    }

    // Определяем скорость (сколько нот на долю)
    const notesPerBeat = 1 + Math.floor(arpeggio.speed * 3); // от 1 до 4 нот на долю
    const noteDuration = 1 / notesPerBeat;
    const totalNotes = Math.min(
      sequence.length,
      Math.floor(note.duration * notesPerBeat),
    );

    // Генерируем арпеджио
    for (let i = 0; i < totalNotes; i += 1) {
      const pitch = sequence[i % sequence.length];
      const start = note.start + i * noteDuration;
      const duration = Math.min(noteDuration, note.start + note.duration - start);

      if (duration > 0 && start < note.start + note.duration) {
        result.push({
          ...note,
          id: uuidv4(),
          pitch,
          start,
          duration,
        });
      }
    }
  });

  return result;
}

function generateMelodyTrack(
  settings: GenerationSettings,
  progression: Pitch[][] | null,
  trackId: string,
): Track {
  const notes: Note[] = [];
  const { grid, scale, density, noteLengthPreset, ranges, rhythm } = settings;
  const beatsPerBar = grid.timeSignature.beatsPerBar;
  const totalBars = grid.bars;
  const scalePitches = buildScalePitches(scale, 5);

  const minPitch: Pitch = ranges.melody.useCustom ? ranges.melody.minPitch : 60; // C4
  const maxPitch: Pitch = ranges.melody.useCustom ? ranges.melody.maxPitch : 84; // C6

  // Отслеживаем последние ноты для избежания повторений
  let lastPitch: Pitch | null = null;
  const pitchHistory: Pitch[] = [];
  const maxHistory = 4;

  const phraseLength = 4;

  for (let bar = 0; bar < totalBars; bar += 1) {
    const barStart = bar * beatsPerBar;
    const isPhraseEnd = ((bar + 1) % phraseLength) === 0;
    let beat = 0;
    while (beat < beatsPerBar) {
      // Более «умный» выбор позиции ноты с учетом плотности и синкоп
      const baseDensity = density.melody * 0.9; // немного меньше, чтобы избежать перегруза
      const isStrongBeat = Math.abs(beat - Math.round(beat)) < 1e-6;
      const sync = rhythm.syncopation;

      let effectiveDensity = baseDensity;
      if (isStrongBeat) {
        // При низких синкопах — больше нот на сильные доли,
        // при высоких — немного уменьшаем плотность на сильных.
        effectiveDensity *= 1 - sync * 0.3;
      } else {
        // На слабых долях: при высоких синкопах заметно увеличиваем вероятность,
        // при низких — делаем её небольшой.
        const offbeatFactor = 0.2 + sync * 1.0; // от ~0.2 до ~1.2
        effectiveDensity *= offbeatFactor;
      }

      // В конце фразы чуть больше пространства: делаем вторую половину такта реже
      if (isPhraseEnd && beat > beatsPerBar * 0.5) {
        effectiveDensity *= 0.5;
      }

      const shouldPlace =
        Math.random() < Math.min(1, Math.max(0, effectiveDensity));
      const duration = chooseNoteDuration(noteLengthPreset);

      if (shouldPlace) {
        let pitch: Pitch;

        if (progression) {
          // harmony-first: используем аккорды для выбора нот
          const chordIndex = Math.min(bar, progression.length - 1);
          const chordPitches = progression[chordIndex];
          // Увеличиваем случайность - не всегда выбираем из аккорда
          const chordOrScale = Math.random() < 0.6; // было 0.7, стало 0.6 для большего разнообразия

          if (chordOrScale) {
            const candidates = chordPitches.filter(
              (p) => p >= minPitch && p <= maxPitch,
            );
            if (candidates.length > 0) {
              // Избегаем повторений - если последняя нота была такой же, выбираем другую
              const filteredCandidates = candidates.filter(
                (p) => p !== lastPitch && !pitchHistory.includes(p)
              );
              const finalCandidates = filteredCandidates.length > 0
                ? filteredCandidates
                : candidates;
              pitch = finalCandidates[Math.floor(Math.random() * finalCandidates.length)];
            } else {
              pitch = pickPitchFromScaleRange(
                scalePitches,
                minPitch,
                maxPitch,
                lastPitch,
                pitchHistory,
              );
            }
          } else {
            pitch = pickPitchFromScaleRange(scalePitches, minPitch, maxPitch, lastPitch, pitchHistory);
          }
        } else {
          // melody-first: просто из гаммы
          pitch = pickPitchFromScaleRange(scalePitches, minPitch, maxPitch, lastPitch, pitchHistory);
        }

        // Избегаем повторений - если нота такая же как последняя, выбираем другую
        if (lastPitch !== null && pitch === lastPitch) {
          pitch = pickPitchFromScaleRange(
            scalePitches,
            minPitch,
            maxPitch,
            lastPitch,
            pitchHistory,
          );
        }

        // Учитываем характер мелодии (melodyContour)
        if (lastPitch !== null) {
          const interval = Math.abs(pitch - lastPitch);
          const contour = settings.melodyContour ?? "mixed";

          if (contour === "stepwise" && interval > 4) {
            // стараемся сделать движение более плавным (небольшой интервал)
            const direction = pitch > lastPitch ? 1 : -1;
            const target = lastPitch + direction * 2; // около большой секунды
            pitch = pickPitchFromScaleRange(
              scalePitches,
              Math.max(minPitch, Math.min(maxPitch, Math.min(lastPitch, target) - 4)),
              Math.min(maxPitch, Math.max(lastPitch, target) + 4),
              lastPitch,
              pitchHistory,
            );
          } else if (contour === "leapy" && interval < 3) {
            // стараемся сделать более «прыгающую» мелодию
            const direction = Math.random() < 0.5 ? -1 : 1;
            const target = lastPitch + direction * 5; // прыжок примерно на кварту
            pitch = pickPitchFromScaleRange(
              scalePitches,
              Math.max(minPitch, Math.min(maxPitch, Math.min(lastPitch, target) - 6)),
              Math.min(maxPitch, Math.max(lastPitch, target) + 6),
              lastPitch,
              pitchHistory,
            );
          }
        }

        // последняя проверка на гамму
        if (!isPitchInScale(pitch, scale)) {
          pitch = pickPitchFromScaleRange(scalePitches, minPitch, maxPitch, lastPitch, pitchHistory);
        }

        // Обновляем историю
        lastPitch = pitch;
        pitchHistory.push(pitch);
        if (pitchHistory.length > maxHistory) {
          pitchHistory.shift();
        }

        let rawNote: Omit<Note, "id" | "trackId"> = {
          pitch,
          start: barStart + beat,
          duration: Math.min(duration, beatsPerBar - beat),
          velocity: settings.velocity.melody,
        };

        // Применяем swing и синкопы
        rawNote = applySwing(rawNote, settings);
        rawNote = applySyncopation(rawNote, settings);

        // Humanization применяется последним
        const humanized = applyHumanization(rawNote, settings);
        notes.push({
          id: uuidv4(),
          trackId,
          ...humanized,
        });
      }

      beat += chooseNoteDuration(noteLengthPreset);
    }
  }

  // Применяем арпеджио к нотам
  const arpeggiatedNotes = applyArpeggio(notes, settings, progression);

  // Применяем swing, синкопы и humanization к арпеджированным нотам
  const finalNotes = arpeggiatedNotes.map((note) => {
    let rawNote: Omit<Note, "id" | "trackId"> = {
      pitch: note.pitch,
      start: note.start,
      duration: note.duration,
      velocity: note.velocity,
    };

    rawNote = applySwing(rawNote, settings);
    rawNote = applySyncopation(rawNote, settings);
    const humanized = applyHumanization(rawNote, settings);

    return {
      ...note,
      ...humanized,
    };
  });

  return {
    id: trackId,
    name: "Melody",
    role: "melody",
    notes: finalNotes,
  };
}

// Анализирует мелодию и определяет подходящие аккорды для каждого такта
function analyzeMelodyForChords(
  melodyNotes: Note[],
  settings: GenerationSettings,
): Pitch[][] {
  const { grid, scale } = settings;
  const beatsPerBar = grid.timeSignature.beatsPerBar;
  const bars = grid.bars;
  const progression: Pitch[][] = [];

  for (let bar = 0; bar < bars; bar += 1) {
    const barStart = bar * beatsPerBar;
    const barEnd = barStart + beatsPerBar;

    // Собираем все ноты, которые играют в этом такте
    const barNotes = melodyNotes.filter(
      (n) => n.start >= barStart && n.start < barEnd,
    );

    if (barNotes.length === 0) {
      // Если нет нот, используем дефолтный аккорд
      const defaultChord = buildDiatonicChord(scale, 1, 3, settings.chordType);
      progression.push(chordToPitches(defaultChord));
      continue;
    }

    // Определяем наиболее частые pitch classes в такте
    const pitchClassCounts: Map<number, number> = new Map();
    barNotes.forEach((note) => {
      const pc = note.pitch % 12;
      pitchClassCounts.set(pc, (pitchClassCounts.get(pc) || 0) + 1);
    });

    // Находим наиболее подходящий аккорд из диатонических
    let bestChord: Pitch[] | null = null;
    let bestScore = 0;

    for (let degree = 1; degree <= 7; degree += 1) {
      const chord = buildDiatonicChord(scale, degree, 3, settings.chordType);
      const chordPitches = chordToPitches(chord);
      const chordPCs = new Set(chordPitches.map((p) => p % 12));

      // Считаем, сколько нот мелодии попадают в аккорд
      let score = 0;
      pitchClassCounts.forEach((count, pc) => {
        if (chordPCs.has(pc)) {
          score += count;
        }
      });

      if (score > bestScore) {
        bestScore = score;
        bestChord = chordPitches;
      }
    }

    progression.push(bestChord || chordToPitches(buildDiatonicChord(scale, 1, 3, settings.chordType)));
  }

  return progression;
}

export function generateSong(settings: GenerationSettings): Song {
  const songId = uuidv4();
  const tracks: Track[] = [];

  let progression: Pitch[][];

  if (settings.generationMode === "melody-first" && settings.includeMelody) {
    // Сначала генерируем мелодию
    const melodyTrack = generateMelodyTrack(settings, null, uuidv4());
    tracks.push(melodyTrack);

    // Анализируем мелодию и строим аккорды под неё
    progression = analyzeMelodyForChords(melodyTrack.notes, settings);

    // Генерируем аккорды и бас под найденную прогрессию
    if (settings.includeChords) {
      tracks.push(generateChordTrack(settings, progression, uuidv4()));
    }

    if (settings.includeBass) {
      tracks.push(generateBassTrack(settings, progression, uuidv4()));
    }
  } else {
    // harmony-first: стандартная логика
    progression = generateChordProgression(settings);

    if (settings.includeChords) {
      tracks.push(generateChordTrack(settings, progression, uuidv4()));
    }

    if (settings.includeBass) {
      tracks.push(generateBassTrack(settings, progression, uuidv4()));
    }

    if (settings.includeMelody) {
      tracks.push(generateMelodyTrack(settings, progression, uuidv4()));
    }
  }

  return {
    id: songId,
    settings,
    tracks,
  };
}


