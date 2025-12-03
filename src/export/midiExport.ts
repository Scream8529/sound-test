import { Midi } from "@tonejs/midi";
import { Song } from "../core/musicTypes";

export function songToMidiBlob(song: Song): Blob {
  const midi = new Midi();
  midi.header.setTempo(song.settings.tempo);
  midi.header.timeSignatures = [{
    ticks: 0,
    timeSignature: [
      song.settings.grid.timeSignature.beatsPerBar,
      song.settings.grid.timeSignature.beatUnit,
    ],
  }];

  song.tracks.forEach((track, index) => {
    const midiTrack = midi.addTrack();
    // Включаем информацию о настройках в имя трека
    const trackName = track.name || `Track ${index + 1}`;
    midiTrack.name = track.role ? `${trackName} (${track.role})` : trackName;

    track.notes.forEach((note) => {
      midiTrack.addNote({
        midi: note.pitch,
        time: note.start,
        duration: note.duration,
        velocity: Math.round(note.velocity * 127), // Конвертируем в MIDI velocity (0-127)
      });
    });
  });

  const bytes = midi.toArray();
  return new Blob([new Uint8Array(bytes)], { type: "audio/midi" });
}

export function downloadSongAsMidi(song: Song): void {
  const blob = songToMidiBlob(song);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  
  // Генерируем информативное имя файла
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, "");
  const timeStr = date.toTimeString().slice(0, 5).replace(/:/g, "");
  const scale = `${song.settings.scale.root}${song.settings.scale.type}`;
  const tempo = song.settings.tempo;
  const bars = song.settings.grid.bars;
  const filename = `melody-${scale}-${tempo}bpm-${bars}bars-${dateStr}-${timeStr}.mid`;
  
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}



