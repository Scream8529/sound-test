import * as Tone from "tone";
import { Song, TrackRole } from "../core/musicTypes";

let currentPart: Tone.Part | null = null;
let isInitialized = false;
let positionCallback: ((position: number) => void) | null = null;
let positionInterval: number | null = null;
let currentBeatsPerBar: number = 4; // для расчета позиции
let currentBeatUnit: number = 4;
let currentTempo: number = 120;
let currentSongTotalBeats: number = 0;

async function ensureAudio(): Promise<void> {
  if (!isInitialized) {
    await Tone.start();
    isInitialized = true;
  }
}

export async function playSong(
  song: Song,
  volumes: Record<TrackRole, number>,
): Promise<void> {
  await ensureAudio();

  // Останавливаем и очищаем всё, что было запланировано раньше
  if (currentPart) {
    currentPart.stop();
    currentPart.dispose();
    currentPart = null;
  }
  Tone.Transport.stop();
  Tone.Transport.cancel(0);
  Tone.Transport.position = 0;

  const synth = new Tone.PolySynth(Tone.Synth).toDestination();
  const tempo = song.settings.tempo;
  Tone.Transport.bpm.value = tempo;
  currentTempo = tempo;
  currentBeatsPerBar = song.settings.grid.timeSignature.beatsPerBar;
  currentBeatUnit = song.settings.grid.timeSignature.beatUnit;
  currentSongTotalBeats =
    song.settings.grid.bars * song.settings.grid.timeSignature.beatsPerBar;

  const events: Array<{
    time: number;
    notes: { midi: number; duration: number; velocity: number }[];
  }> = [];

  song.tracks.forEach((track) => {
    track.notes.forEach((note) => {
      const existing = events.find(
        (e) => Math.abs(e.time - note.start) < 0.0001,
      );
      const role = track.role as TrackRole;
      const volume = volumes[role] ?? 1;
      const payload = {
        midi: note.pitch,
        duration: note.duration,
        velocity: Math.max(0, Math.min(1, note.velocity * volume)),
      };
      if (existing) {
        existing.notes.push(payload);
      } else {
        events.push({
          time: note.start,
          notes: [payload],
        });
      }
    });
  });

  currentPart = new Tone.Part((time, value: any) => {
    const { notes: n } = value as {
      notes: { midi: number; duration: number; velocity: number }[];
    };
    n.forEach((nt) => {
      const freq = Tone.Frequency(nt.midi, "midi").toFrequency();
      synth.triggerAttackRelease(freq, nt.duration, time, nt.velocity);
    });
  }, events.map((e) => [e.time, e] as any));

  currentPart.start(0);
  Tone.Transport.start("+0.05");

  // Отслеживаем позицию проигрывания
  if (positionInterval) {
    clearInterval(positionInterval);
  }
  positionInterval = window.setInterval(() => {
    if (positionCallback) {
      // Используем время в секундах, темп и длительность доли,
      // чтобы получить позицию в долях сетки (с учётом beatUnit)
      const seconds = Tone.Transport.seconds;
      // Длительность четверти = 60 / tempo
      // Длительность одной "сетки"-доли = четверть * (4 / beatUnit)
      // => beatsGrid = seconds / (60/tempo * 4/beatUnit)
      const beatScale = currentBeatUnit / 4; // 1 для 4/4, 0.5 для 4/8 и т.п.
      const beats = (seconds * currentTempo * beatScale) / 60;
      const clamped =
        currentSongTotalBeats > 0
          ? Math.min(beats, currentSongTotalBeats)
          : beats;
      positionCallback(clamped);
    }
  }, 50); // обновляем каждые 50мс
}

export function stopSong(): void {
  if (currentPart) {
    currentPart.stop();
    currentPart.dispose();
    currentPart = null;
  }
  Tone.Transport.stop();
  Tone.Transport.cancel(0);
  Tone.Transport.position = 0;

  if (positionInterval) {
    clearInterval(positionInterval);
    positionInterval = null;
  }

  if (positionCallback) {
    positionCallback(0);
  }

  currentBeatsPerBar = 4; // сброс к значению по умолчанию
  currentBeatUnit = 4;
  currentTempo = 120;
  currentSongTotalBeats = 0;
}

export function onPositionUpdate(callback: (position: number) => void): () => void {
  positionCallback = callback;
  return () => {
    positionCallback = null;
  };
}


