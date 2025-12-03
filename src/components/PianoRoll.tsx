import { Note, Song, TrackRole } from "../core/musicTypes";
import React, { useEffect, useState } from "react";

import { onPositionUpdate } from "../audio/player";

const MIN_PITCH = 48; // C3
const MAX_PITCH = 84; // C6

const PITCH_RANGE = MAX_PITCH - MIN_PITCH + 1;

interface PianoRollProps {
  song: Song | null;
  onGenerate: () => void;
  onPlay: () => void;
  onStop: () => void;
  onExport: () => void;
  isPlaying: boolean;
  isGenerating?: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  activeRole: TrackRole | null;
  onActiveRoleChange: (role: TrackRole | null) => void;
  mutedRoles: TrackRole[];
  soloRole: TrackRole | null;
  onToggleMute: (role: TrackRole) => void;
  onToggleSolo: (role: TrackRole) => void;
  onDeleteNote: (noteId: string) => void;
  onUpdateNote: (
    noteId: string,
    changes: Partial<Pick<Note, "start" | "pitch" | "duration" | "velocity">>,
  ) => void;
  onAddNote: (
    payload: Pick<Note, "start" | "duration" | "pitch" | "velocity">,
    role: TrackRole,
  ) => void;
  trackVolumes: Record<TrackRole, number>;
  onTrackVolumeChange: (role: TrackRole, value: number) => void;
}

const BASE_BEAT_WIDTH = 40; // px per beat
const BASE_ROW_HEIGHT = 16; // px per semitone

function getNoteStyle(
  note: Note,
  role: "melody" | "chords" | "bass",
  isHovered: boolean = false,
  beatWidth: number = BASE_BEAT_WIDTH,
  rowHeight: number = BASE_ROW_HEIGHT
): React.CSSProperties {
  const top = (MAX_PITCH - note.pitch) * rowHeight;
  const left = note.start * beatWidth;
  const width = Math.max(note.duration * beatWidth - 1, 4);

  // Цвета в зависимости от роли трека
  let baseColor = "#4caf50"; // по умолчанию
  if (role === "melody") {
    baseColor = "#e91e63"; // розовый для мелодии
  } else if (role === "chords") {
    baseColor = "#4caf50"; // зеленый для аккордов
  } else if (role === "bass") {
    baseColor = "#2196f3"; // синий для баса
  }

  // Velocity влияет на прозрачность
  const velocity = note.velocity;
  const opacity = 0.7 + velocity * 0.3; // от 0.7 до 1.0

  // Создаем более темную версию для градиента
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  const rgb = hexToRgb(baseColor);
  const lighterColor = rgb
    ? `rgba(${Math.min(255, rgb.r + 40)}, ${Math.min(255, rgb.g + 40)}, ${Math.min(255, rgb.b + 40)}, ${opacity})`
    : baseColor;
  const darkerColor = rgb
    ? `rgba(${Math.max(0, rgb.r - 20)}, ${Math.max(0, rgb.g - 20)}, ${Math.max(0, rgb.b - 20)}, ${opacity})`
    : baseColor;

  return {
    position: "absolute",
    top,
    left,
    width,
    height: rowHeight - 2,
    borderRadius: 3,
    background: isHovered
      ? baseColor
      : `linear-gradient(to bottom, ${lighterColor}, ${darkerColor})`,
    boxShadow: isHovered
      ? `0 0 6px ${baseColor}, 0 0 12px ${baseColor}80`
      : `0 1px 2px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)`,
    cursor: "pointer",
    transition: "all 0.15s ease",
    zIndex: isHovered ? 20 : 1,
    border: `1px solid ${isHovered ? baseColor : "rgba(0,0,0,0.3)"}`,
  };
}

function getNoteName(pitch: number): string {
  const octave = Math.floor(pitch / 12) - 1;
  const pcIndex = pitch % 12;
  const names = [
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
  return `${names[pcIndex]}${octave}`;
}

export const PianoRoll: React.FC<PianoRollProps> = ({
  song,
  onGenerate,
  onPlay,
  onStop,
  onExport,
  isPlaying,
  isGenerating = false,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onAddNote,
  activeRole,
  onActiveRoleChange,
  trackVolumes,
  onTrackVolumeChange,
  mutedRoles,
  soloRole,
  onToggleMute,
  onToggleSolo,
  onDeleteNote,
  onUpdateNote,
}) => {
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [hoveredNote, setHoveredNote] = useState<{
    note: Note;
    role: "melody" | "chords" | "bass";
    x: number;
    y: number;
  } | null>(null);
  const [dragState, setDragState] = useState<{
    noteId: string;
    originalStart: number;
    originalPitch: number;
    clientX: number;
    clientY: number;
  } | null>(null);
  const [createState, setCreateState] = useState<{
    startBeat: number;
    endBeat: number;
    pitch: number;
    clientX: number;
  } | null>(null);
  const [resizeState, setResizeState] = useState<{
    noteId: string;
    originalDuration: number;
    clientX: number;
  } | null>(null);
  const [resizeHoverId, setResizeHoverId] = useState<string | null>(null);

  useEffect(() => {
    const cleanup = onPositionUpdate(setPlaybackPosition);
    return cleanup;
  }, []);

  // Keyboard shortcuts for zoom
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      // Ctrl/Cmd + Plus для увеличения
      if ((e.ctrlKey || e.metaKey) && (e.key === "=" || e.key === "+")) {
        e.preventDefault();
        setZoom((z) => Math.min(2, z + 0.25));
      }
      // Ctrl/Cmd + Minus для уменьшения
      else if ((e.ctrlKey || e.metaKey) && e.key === "-") {
        e.preventDefault();
        setZoom((z) => Math.max(0.5, z - 0.25));
      }
      // Ctrl/Cmd + 0 для сброса
      else if ((e.ctrlKey || e.metaKey) && e.key === "0") {
        e.preventDefault();
        setZoom(1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const BEAT_WIDTH = BASE_BEAT_WIDTH * zoom;
  const ROW_HEIGHT = BASE_ROW_HEIGHT * zoom;

  const getNewNoteRole = (): TrackRole => {
    if (activeRole) return activeRole;
    if (soloRole) return soloRole;
    const melodyTrack = song?.tracks.find((t) => t.role === "melody");
    if (melodyTrack) return melodyTrack.role as TrackRole;
    return (song?.tracks[0]?.role as TrackRole) ?? "melody";
  };

  // Drag & drop нот: перемещение по времени (горизонталь) и высоте (вертикаль)
  useEffect(() => {
    if (!dragState || !song) return;

    const beatsTotal =
      song.settings.grid.bars *
      song.settings.grid.timeSignature.beatsPerBar;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragState.clientX;
      const deltaY = e.clientY - dragState.clientY;

      const deltaBeats = deltaX / BEAT_WIDTH;
      const deltaSemitones = Math.round(-deltaY / ROW_HEIGHT);

      let newStart = dragState.originalStart + deltaBeats;
      newStart = Math.max(0, Math.min(beatsTotal, newStart));

      let newPitch = dragState.originalPitch + deltaSemitones;
      newPitch = Math.max(MIN_PITCH, Math.min(MAX_PITCH, newPitch));

      onUpdateNote(dragState.noteId, {
        start: newStart,
        pitch: newPitch,
      });
    };

    const handleMouseUp = () => {
      setDragState(null);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [BEAT_WIDTH, ROW_HEIGHT, dragState, onUpdateNote, song]);

  // Растягивание ноты по времени (изменение duration)
  useEffect(() => {
    if (!resizeState || !song) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - resizeState.clientX;
      const deltaBeats = deltaX / BEAT_WIDTH;
      const minDur = 0.25;

      const newDuration = Math.max(
        minDur,
        resizeState.originalDuration + deltaBeats,
      );

      onUpdateNote(resizeState.noteId, {
        duration: newDuration,
      });
    };

    const handleMouseUp = () => {
      setResizeState(null);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [BEAT_WIDTH, resizeState, onUpdateNote, song]);

  // Создание новой ноты drag'ом по пустой сетке
  useEffect(() => {
    if (!createState || !song) return;

    const beatsTotal =
      song.settings.grid.bars *
      song.settings.grid.timeSignature.beatsPerBar;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - createState.clientX;
      const deltaBeats = deltaX / BEAT_WIDTH;
      let end = createState.startBeat + deltaBeats;
      end = Math.max(0, Math.min(beatsTotal, end));
      setCreateState((prev) =>
        prev ? { ...prev, endBeat: end } : prev,
      );
    };

    const handleMouseUp = () => {
      setCreateState((state) => {
        if (!state) return null;
        const start = Math.max(
          0,
          Math.min(state.startBeat, state.endBeat),
        );
        let duration = Math.abs(state.endBeat - state.startBeat);
        const minDur = 0.25;
        if (duration < minDur) duration = minDur;
        const role = getNewNoteRole();
        onAddNote(
          {
            start,
            duration,
            pitch: state.pitch,
            velocity: 0.8,
          },
          role,
        );
        return null;
      });
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [BEAT_WIDTH, createState, onAddNote, song, getNewNoteRole]);

  if (!song) {
    return (
      <div className="pianoroll-container">
        <div className="pianoroll-controls">
          <button
            onClick={onGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? "Generating..." : "Generate"}
          </button>
        </div>
        <div className="pianoroll pianoroll--empty">
          <div className="pianoroll-empty-content">
            {isGenerating ? (
              <>
                <div className="pianoroll-generating-spinner">🎵</div>
                <p>Генерация паттерна...</p>
                <p className="pianoroll-empty-hint">
                  Пожалуйста, подождите
                </p>
              </>
            ) : (
              <>
                <div className="pianoroll-empty-icon">🎹</div>
                <p>Сгенерируй паттерн, чтобы увидеть ноты</p>
                <p className="pianoroll-empty-hint">
                  Настрой параметры генерации и нажми "Generate"
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const beats =
    song.settings.grid.bars * song.settings.grid.timeSignature.beatsPerBar;
  const width = beats * BEAT_WIDTH;
  const height = PITCH_RANGE * ROW_HEIGHT;

  // Сохраняем информацию о треке для каждой ноты
  const allNotesWithRole = song.tracks.flatMap((t) =>
    t.notes.map((note) => ({ note, role: t.role as TrackRole })),
  );

  // Применяем Mute/Solo для отображения нот
  const notesWithRole = allNotesWithRole.filter(({ role }) => {
    if (soloRole && role !== soloRole) {
      return false;
    }
    return !mutedRoles.includes(role);
  });

  return (
    <div className="pianoroll-container">
      <div className="pianoroll-controls">
        <button
          onClick={onGenerate}
          title="Generate (Ctrl+G / Cmd+G)"
          disabled={isGenerating}
        >
          {isGenerating ? "Generating..." : "Generate"}
        </button>
        <button
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z / Cmd+Z)"
        >
          Undo
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y / Cmd+Shift+Z)"
        >
          Redo
        </button>
        <button
          onClick={onPlay}
          disabled={!song || isPlaying}
          title="Play (Space)"
        >
          {isPlaying ? "Playing..." : "Play"}
        </button>
        <button
          onClick={onStop}
          disabled={!song}
          title="Stop (S)"
        >
          Stop
        </button>
        <button
          onClick={onExport}
          disabled={!song}
          title="Export MIDI (Ctrl+E / Cmd+E)"
        >
          Export MIDI
        </button>
        {song && (
          <>
            <button
              onClick={onGenerate}
              title="Regenerate with same settings"
              disabled={isGenerating}
              style={{
                background: "#059669",
                fontSize: "12px",
                padding: "6px 10px"
              }}
            >
              ↻ Regenerate
            </button>
            <div className="pianoroll-zoom-controls">
              <button
                onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}
                title="Уменьшить масштаб"
                style={{
                  background: "#374151",
                  fontSize: "12px",
                  padding: "4px 8px",
                  minWidth: "32px"
                }}
              >
                −
              </button>
              <span className="zoom-indicator" title={`Масштаб: ${Math.round(zoom * 100)}% (Ctrl+/- для изменения)`}>
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom(Math.min(2, zoom + 0.25))}
                title="Увеличить масштаб"
                style={{
                  background: "#374151",
                  fontSize: "12px",
                  padding: "4px 8px",
                  minWidth: "32px"
                }}
              >
                +
              </button>
            </div>
          </>
        )}
        {song && (
          <div className="pianoroll-info">
            <div className="pianoroll-info-main">
              <span>
                {song.settings.scale.root} {song.settings.scale.type} |{" "}
                {song.settings.tempo} BPM |{" "}
                {song.settings.grid.timeSignature.beatsPerBar}/
                {song.settings.grid.timeSignature.beatUnit} |{" "}
                {song.settings.grid.bars} bars
              </span>
              <span className="pianoroll-info-stats">
                {notesWithRole.length} notes •
                {song.tracks
                  .filter((t) => t.role === "melody")
                  .reduce((sum, t) => sum + t.notes.length, 0)}{" "}
                melody •
                {song.tracks
                  .filter((t) => t.role === "chords")
                  .reduce((sum, t) => sum + t.notes.length, 0)}{" "}
                chords •
                {song.tracks
                  .filter((t) => t.role === "bass")
                  .reduce((sum, t) => sum + t.notes.length, 0)}{" "}
                bass
              </span>
            </div>
          </div>
        )}
      </div>
      <div className="pianoroll-main">
        <div className="pianoroll-wrapper">
          <div className="pianoroll-piano">
          {Array.from({ length: PITCH_RANGE }).map((_, i) => {
            const pitch = MAX_PITCH - i;
            const octave = Math.floor(pitch / 12) - 1;
            const pcIndex = pitch % 12;
            const names = [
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
            const label = `${names[pcIndex]}${octave}`;
            const isBlackKey = [1, 3, 6, 8, 10].includes(pcIndex);
            return (
              <div
                key={pitch}
                className={`pianoroll-key ${isBlackKey ? "pianoroll-key--black" : "pianoroll-key--white"}`}
                style={{ height: ROW_HEIGHT }}
              >
                <span>{label}</span>
              </div>
            );
          })}
        </div>
          <div
            className="pianoroll-grid"
            style={{ width, height }}
          onMouseDown={(e) => {
            if (e.button !== 0) return;
            if (!song) return;
            // если клик попал по ноте, её onMouseDown уже сработает и остановит всплытие
            const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
            const offsetX = e.clientX - rect.left;
            const offsetY = e.clientY - rect.top;
            const beat = Math.max(0, offsetX / BEAT_WIDTH);
            const pitchIndex = Math.floor(offsetY / ROW_HEIGHT);
            const pitch = Math.max(
              MIN_PITCH,
              Math.min(MAX_PITCH, MAX_PITCH - pitchIndex),
            );
            setCreateState({
              startBeat: beat,
              endBeat: beat + 0.25,
              pitch,
              clientX: e.clientX,
            });
          }}
          >
          {Array.from({ length: beats }).map((_, beat) => {
            const beatsPerBar = song.settings.grid.timeSignature.beatsPerBar;
            const isBarLine = beat % beatsPerBar === 0;
            const barNumber = Math.floor(beat / beatsPerBar) + 1;
            return (
              <React.Fragment key={beat}>
                <div
                  className={isBarLine ? "pianoroll-bar-line" : "pianoroll-beat-line"}
                  style={{ left: beat * BEAT_WIDTH }}
                />
                {isBarLine && (
                  <div
                    className="pianoroll-bar-number"
                    style={{
                      left: beat * BEAT_WIDTH + 4,
                      top: 2,
                    }}
                  >
                    {barNumber}
                  </div>
                )}
              </React.Fragment>
            );
          })}
          {/* Индикатор текущей позиции проигрывания */}
          {isPlaying && (
            <div
              className="pianoroll-playhead"
              style={{
                left: playbackPosition * BEAT_WIDTH,
                height,
              }}
            />
          )}
          {allNotesWithRole.map(({ note, role }) => {
            const isEditableRole = !activeRole || role === activeRole;
            const isMutedForView = soloRole
              ? role !== soloRole
              : mutedRoles.includes(role);
            return (
              <div
                key={note.id}
                style={{
                  ...getNoteStyle(
                    note,
                    role,
                    hoveredNote?.note.id === note.id,
                    BEAT_WIDTH,
                    ROW_HEIGHT,
                  ),
                  opacity:
                    isMutedForView || !isEditableRole ? 0.25 : undefined,
                  cursor: !isEditableRole
                    ? "not-allowed"
                    : resizeHoverId === note.id
                      ? "ew-resize"
                      : "pointer",
                }}
                onMouseDown={(e) => {
                  if (!isEditableRole) return;
                  if (e.button !== 0) return; // только левая кнопка
                  e.stopPropagation();
                  // обычный drag ноты (растягивание обрабатывается отдельной ручкой)
                  setDragState({
                    noteId: note.id,
                    originalStart: note.start,
                    originalPitch: note.pitch,
                    clientX: e.clientX,
                    clientY: e.clientY,
                  });
                }}
                onDoubleClick={(e) => {
                  if (!isEditableRole) return;
                  e.stopPropagation();
                  onDeleteNote(note.id);
                }}
                onMouseEnter={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setHoveredNote({
                    note,
                    role,
                    x: rect.left + rect.width / 2,
                    y: rect.top - 10,
                  });
                }}
                onMouseLeave={() => {
                  setHoveredNote(null);
                  if (resizeHoverId === note.id) {
                    setResizeHoverId(null);
                  }
                }}
              >
                {/* Ручка для изменения длины ноты */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: 6,
                    height: "100%",
                    cursor: "ew-resize",
                    background:
                      hoveredNote?.note.id === note.id
                        ? "rgba(255,255,255,0.35)"
                        : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    e.stopPropagation();
                    setResizeHoverId(note.id);
                  }}
                  onMouseLeave={(e) => {
                    e.stopPropagation();
                    setResizeHoverId((id) => (id === note.id ? null : id));
                  }}
                  onMouseDown={(e) => {
                    if (e.button !== 0) return;
                    e.stopPropagation();
                    setResizeState({
                      noteId: note.id,
                      originalDuration: note.duration,
                      clientX: e.clientX,
                    });
                  }}
                />
              </div>
            );
          })}
          {/* Tooltip для ноты */}
          {hoveredNote && (
            <div
              className="pianoroll-tooltip"
              style={{
                position: "fixed",
                left: hoveredNote.x,
                top: hoveredNote.y,
                transform: "translateX(-50%)",
                pointerEvents: "none",
                zIndex: 1000,
              }}
            >
              <div>
                <strong>{getNoteName(hoveredNote.note.pitch)}</strong>
              </div>
              <div>Start: {hoveredNote.note.start.toFixed(2)} beats</div>
              <div>Duration: {hoveredNote.note.duration.toFixed(2)} beats</div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span>
                  Velocity:{" "}
                  {(hoveredNote.note.velocity * 127).toFixed(0)} / 127
                </span>
                <button
                  style={{
                    fontSize: 9,
                    padding: "0 4px",
                    lineHeight: 1.2,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    const v = Math.max(0, hoveredNote.note.velocity - 0.1);
                    onUpdateNote(hoveredNote.note.id, {
                      velocity: v,
                    } as any);
                  }}
                >
                  -
                </button>
                <button
                  style={{
                    fontSize: 9,
                    padding: "0 4px",
                    lineHeight: 1.2,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    const v = Math.min(1, hoveredNote.note.velocity + 0.1);
                    onUpdateNote(hoveredNote.note.id, {
                      velocity: v,
                    } as any);
                  }}
                >
                  +
                </button>
              </div>
              <div>Role: <strong>{hoveredNote.role}</strong></div>
              <div style={{ marginTop: "4px", fontSize: "10px", opacity: 0.7, borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "4px" }}>
                Bar: {Math.floor(hoveredNote.note.start / song.settings.grid.timeSignature.beatsPerBar) + 1} |
                Beat: {(hoveredNote.note.start % song.settings.grid.timeSignature.beatsPerBar).toFixed(1)}
              </div>
            </div>
          )}
          </div>
        </div>
        {song && (
          <div className="pianoroll-track-sidebar">
            <div className="pianoroll-track-sidebar-header">
              <span>Tracks</span>
            </div>
            <div className="pianoroll-track-list">
              {song.tracks.map((track) => {
                const role = track.role as TrackRole;
                const isMuted = mutedRoles.includes(role);
                const isSolo = soloRole === role;
                const isActive = activeRole === role;
                const isDimmed = soloRole
                  ? !isSolo
                  : isMuted || (!!activeRole && !isActive);
                return (
                  <div
                    key={track.id}
                    className={
                      "pianoroll-legend-item" +
                      (isDimmed ? " pianoroll-legend-item--dimmed" : "") +
                      (isActive ? " pianoroll-legend-item--active" : "")
                    }
                    onClick={() =>
                      onActiveRoleChange(
                        activeRole === role ? null : (role as TrackRole),
                      )
                    }
                    title="Клик — выбрать дорожку для редактирования"
                  >
                    <div
                      className="pianoroll-legend-color"
                      style={{
                        backgroundColor:
                          role === "melody"
                            ? "#e91e63"
                            : role === "chords"
                              ? "#4caf50"
                              : "#2196f3",
                      }}
                    />
                    <span>
                      {track.name} ({track.notes.length})
                    </span>
                    <div className="pianoroll-legend-track-controls">
                      <button
                        type="button"
                        className={
                          "track-toggle-btn track-toggle-btn--mute" +
                          (isMuted && !soloRole
                            ? " track-toggle-btn--active"
                            : "")
                        }
                        title="Mute: отключить этот трек при воспроизведении"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleMute(role);
                        }}
                      >
                        M
                      </button>
                      <button
                        type="button"
                        className={
                          "track-toggle-btn track-toggle-btn--solo" +
                          (isSolo ? " track-toggle-btn--active" : "")
                        }
                        title="Solo: оставить только этот трек"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSolo(role);
                        }}
                      >
                        S
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={trackVolumes[role] ?? 1}
                        onChange={(e) => {
                          e.stopPropagation();
                          onTrackVolumeChange(
                            role,
                            Number(e.target.value) || 0,
                          );
                        }}
                        title="Громкость дорожки"
                        style={{ width: 60 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};



