import {
  ChordType,
  GenerationSettings,
  MelodyContour,
  PitchClass,
  Preset,
  Song,
  TrackRole,
} from "./core/musicTypes";
import {
  deletePreset,
  initDefaultPresetsIfEmpty,
  loadAllPresets,
  savePreset,
  updatePreset,
} from "./utils/presets";
import React, { useCallback, useEffect, useState } from "react";
import { playSong, stopSong } from "./audio/player";

import { CompositionStats } from "./components/CompositionStats";
import { PianoRoll } from "./components/PianoRoll";
import { PresetModal } from "./components/PresetModal";
import { SettingsTabs } from "./components/SettingsTabs";
import { BasicSettingsTab } from "./components/settings/BasicSettingsTab";
import { HarmonySettingsTab } from "./components/settings/HarmonySettingsTab";
import { RhythmSettingsTab } from "./components/settings/RhythmSettingsTab";
import { MelodySettingsTab } from "./components/settings/MelodySettingsTab";
import { AdvancedSettingsTab } from "./components/settings/AdvancedSettingsTab";
import { downloadSongAsMidi } from "./export/midiExport";
import { generateSong } from "./generator/basicGenerator";
import {
  CHORD_PROGRESSION_PATTERNS,
  ROOTS,
  SCALE_TYPES,
} from "./config/musicOptions";

const defaultSettings: GenerationSettings = {
  scale: { root: "C", type: "natural_minor" },
  tempo: 140,
  grid: {
    timeSignature: { beatsPerBar: 4, beatUnit: 4 },
    bars: 4,
    subdivision: 4,
  },
  timeSignaturePreset: "4/4",
  noteLengthPreset: "mixed",
  density: {
    melody: 0.65,
    chords: 0.6,
    bass: 0.5,
  },
  ranges: {
    melody: { useCustom: false, minPitch: 60, maxPitch: 84 }, // C4–C6
    chords: { useCustom: false, minPitch: 48, maxPitch: 72 }, // C3–C5
    bass: { useCustom: false, minPitch: 36, maxPitch: 55 }, // C2–G3
  },
  velocity: {
    melody: 0.8,
    chords: 0.75,
    bass: 0.85,
  },
  chordProgressionPattern: "i-v-vi-iv",
  chordType: "triads",
  bassRhythmPattern: "simple",
  chordRhythmPattern: "whole",
  rhythm: {
    swing: 0,
    syncopation: 0,
  },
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
    timingIntensity: 0.5,
    velocityIntensity: 0.5,
  },
};

export const App: React.FC = () => {
  const [settings, setSettings] =
    useState<GenerationSettings>(defaultSettings);
  const [song, setSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [presets, setPresets] = useState<Preset[]>([]);
  const [showPresetModal, setShowPresetModal] = useState(false);
  const [presetName, setPresetName] = useState("");
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("basic");
  const [isGenerating, setIsGenerating] = useState(false);
  const [mutedRoles, setMutedRoles] = useState<TrackRole[]>([]);
  const [soloRole, setSoloRole] = useState<TrackRole | null>(null);
  const [quickRoot, setQuickRoot] = useState<PitchClass>("C");
  const [quickMood, setQuickMood] = useState<
    "neutral" | "happy" | "sad" | "dark" | "ethnic"
  >("neutral");
  const [quickSpeed, setQuickSpeed] = useState<"slow" | "medium" | "fast">(
    "medium",
  );
  const [history, setHistory] = useState<{ past: Song[]; future: Song[] }>({
    past: [],
    future: [],
  });
  const [activeEditRole, setActiveEditRole] = useState<TrackRole | null>(null);
  const [trackVolumes, setTrackVolumes] = useState<
    Record<TrackRole, number>
  >({
    melody: 1,
    chords: 0.9,
    bass: 1,
  });

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  useEffect(() => {
    const initialized = initDefaultPresetsIfEmpty();
    setPresets(initialized);
  }, []);

  const handleGenerate = useCallback(() => {
    setIsGenerating(true);
    // Используем setTimeout для показа индикатора загрузки
    setTimeout(() => {
      setSong((prev) => {
        const generated = generateSong(settings);
        if (prev) {
          setHistory((h) => ({
            past: [...h.past, prev],
            future: [],
          }));
        }
        return generated;
      });
      setIsGenerating(false);
    }, 10);
  }, [settings]);

  const handlePlay = useCallback(async () => {
    if (!song) return;

    const effectiveTracks = song.tracks.filter((t) => {
      const role = t.role as TrackRole;
      if (soloRole) {
        return role === soloRole;
      }
      return !mutedRoles.includes(role);
    });

    if (effectiveTracks.length === 0) {
      return;
    }

    const songForPlay: Song = {
      ...song,
      tracks: effectiveTracks,
    };

    setIsPlaying(true);
    try {
      await playSong(songForPlay, trackVolumes);
    } finally {
      // we не знаем, когда закончится Transport, поэтому оставляем ручную остановку
    }
  }, [song, mutedRoles, soloRole, trackVolumes]);

  const handleStop = useCallback(() => {
    stopSong();
    setIsPlaying(false);
  }, []);

  const handleExportMidi = useCallback(() => {
    if (!song) return;
    downloadSongAsMidi(song);
  }, [song]);

  const handleToggleMute = useCallback((role: TrackRole) => {
    setMutedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role],
    );
  }, []);

  const handleToggleSolo = useCallback((role: TrackRole) => {
    setSoloRole((prev) => (prev === role ? null : role));
  }, []);

  const handleDeleteNote = useCallback((noteId: string) => {
    setSong((prev) => {
      if (!prev) return prev;
      setHistory((h) => ({
        past: [...h.past, prev],
        future: [],
      }));
      const newTracks = prev.tracks.map((t) => ({
        ...t,
        notes: t.notes.filter((n) => n.id !== noteId),
      }));
      return { ...prev, tracks: newTracks };
    });
  }, []);

  const handleUpdateNote = useCallback(
    (
      noteId: string,
      changes: Partial<
        Pick<
          import("./core/musicTypes").Note,
          "start" | "pitch" | "duration" | "velocity"
        >
      >,
    ) => {
      setSong((prev) => {
        if (!prev) return prev;
        setHistory((h) => ({
          past: [...h.past, prev],
          future: [],
        }));
        const newTracks = prev.tracks.map((t) => ({
          ...t,
          notes: t.notes.map((n) =>
            n.id === noteId ? { ...n, ...changes } : n,
          ),
        }));
        return { ...prev, tracks: newTracks };
      });
    },
    [],
  );

  const handleAddNote = useCallback(
    (
      payload: Pick<
        import("./core/musicTypes").Note,
        "start" | "duration" | "pitch" | "velocity"
      >,
      role: TrackRole,
    ) => {
      setSong((prev) => {
        if (!prev) return prev;
        const targetIndex = prev.tracks.findIndex((t) => t.role === role);
        const idx = targetIndex >= 0 ? targetIndex : 0;
        const id =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `n_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        const newTracks = prev.tracks.map((t, i) =>
          i === idx
            ? {
              ...t,
              notes: [
                ...t.notes,
                {
                  id,
                  trackId: t.id,
                  ...payload,
                },
              ],
            }
            : t,
        );
        setHistory((h) => ({
          past: [...h.past, prev],
          future: [],
        }));
        return { ...prev, tracks: newTracks };
      });
    },
    [],
  );

  const handleRandomizeSettings = useCallback(() => {
    setSettings((prev) => {
      const randomFrom = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

      const randomTempo = Math.round(60 + Math.random() * 120); // 60–180 BPM
      const randomBars = Math.max(2, Math.min(16, Math.round(2 + Math.random() * 6))); // 2–8 тактов

      return {
        ...prev,
        scale: {
          root: randomFrom(ROOTS),
          type: randomFrom(SCALE_TYPES).id,
        },
        tempo: randomTempo,
        grid: {
          ...prev.grid,
          bars: randomBars,
        },
        chordProgressionPattern: randomFrom(
          CHORD_PROGRESSION_PATTERNS,
        ).id as GenerationSettings["chordProgressionPattern"],
        chordType: randomFrom<ChordType>(["triads", "sevenths", "extended"]),
        density: {
          melody: +(0.4 + Math.random() * 0.5).toFixed(2),
          chords: +(0.4 + Math.random() * 0.4).toFixed(2),
          bass: +(0.3 + Math.random() * 0.4).toFixed(2),
        },
        rhythm: {
          swing: +(Math.random() * 0.4).toFixed(2),
          syncopation: +(Math.random() * 0.7).toFixed(2),
        },
        melodyContour: randomFrom<MelodyContour>([
          "stepwise",
          "leapy",
          "mixed",
        ]),
      };
    });
  }, []);

  const handleApplyQuickSettings = useCallback(() => {
    setSettings((prev) => {
      // Базируемся на defaultSettings, но сохраняем включенность дорожек
      let next: GenerationSettings = {
        ...defaultSettings,
        includeMelody: prev.includeMelody,
        includeChords: prev.includeChords,
        includeBass: prev.includeBass,
        scale: {
          ...defaultSettings.scale,
          root: quickRoot,
        },
      };

      // Настроение
      switch (quickMood) {
        case "happy":
          next = {
            ...next,
            scale: { ...next.scale, type: "major" },
            chordProgressionPattern: "i-v-vi-iv",
            melodyContour: "mixed",
            rhythm: { swing: 0.05, syncopation: 0.2 },
          };
          break;
        case "sad":
          next = {
            ...next,
            scale: { ...next.scale, type: "natural_minor" },
            chordProgressionPattern: "i-vi-iv-v",
            melodyContour: "stepwise",
            rhythm: { swing: 0, syncopation: 0.15 },
          };
          break;
        case "dark":
          next = {
            ...next,
            scale: { ...next.scale, type: "phrygian" },
            chordProgressionPattern: "i-iii-iv-v",
            melodyContour: "leapy",
            rhythm: { swing: 0, syncopation: 0.4 },
          };
          break;
        case "ethnic":
          next = {
            ...next,
            scale: { ...next.scale, type: "harmonic_minor" },
            chordProgressionPattern: "i-iv-i-v",
            melodyContour: "mixed",
            rhythm: { swing: 0, syncopation: 0.6 },
          };
          break;
        case "neutral":
        default:
          break;
      }

      // Скорость
      if (quickSpeed === "slow") {
        next = { ...next, tempo: 70 };
      } else if (quickSpeed === "medium") {
        next = { ...next, tempo: 110 };
      } else if (quickSpeed === "fast") {
        next = { ...next, tempo: 140 };
      }

      return next;
    });
  }, [quickMood, quickSpeed, quickRoot]);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.past.length === 0 || !song) return h;
      const previous = h.past[h.past.length - 1];
      const newPast = h.past.slice(0, -1);
      const newFuture = [song, ...h.future];
      setSong(previous);
      return { past: newPast, future: newFuture };
    });
  }, [song]);

  const handleRedo = useCallback(() => {
    setHistory((h) => {
      if (h.future.length === 0 || !song) return h;
      const [next, ...rest] = h.future;
      const newPast = [...h.past, song];
      setSong(next);
      return { past: newPast, future: rest };
    });
  }, [song]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Игнорируем, если пользователь вводит текст
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      // Space - Play/Pause
      if (e.code === "Space" && !e.repeat) {
        e.preventDefault();
        if (isPlaying) {
          handleStop();
        } else if (song) {
          handlePlay();
        }
      }
      // Ctrl+G / Cmd+G - Generate
      else if (e.code === "KeyG" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleGenerate();
      }
      // S - Stop
      else if (e.code === "KeyS" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        if (isPlaying) {
          handleStop();
        }
      }
      // Ctrl+E / Cmd+E - Export
      else if (e.code === "KeyE" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (song) {
          handleExportMidi();
        }
      }
      // Ctrl+Z / Cmd+Z - Undo
      else if (e.code === "KeyZ" && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
        e.preventDefault();
        if (canUndo) {
          handleUndo();
        }
      }
      // Ctrl+Y или Ctrl+Shift+Z / Cmd+Shift+Z - Redo
      else if (
        (e.code === "KeyY" && (e.ctrlKey || e.metaKey)) ||
        (e.code === "KeyZ" && (e.ctrlKey || e.metaKey) && e.shiftKey)
      ) {
        e.preventDefault();
        if (canRedo) {
          handleRedo();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    song,
    isPlaying,
    handleGenerate,
    handlePlay,
    handleStop,
    handleExportMidi,
    handleUndo,
    handleRedo,
    canUndo,
    canRedo,
  ]);

  const handleSavePreset = () => {
    if (!presetName.trim()) return;
    if (editingPresetId) {
      updatePreset(editingPresetId, presetName.trim(), settings);
    } else {
      savePreset(presetName.trim(), settings);
    }
    setPresets(loadAllPresets());
    setShowPresetModal(false);
    setPresetName("");
    setEditingPresetId(null);
  };

  const handleLoadPreset = (preset: Preset) => {
    setSettings(preset.settings);
    setShowPresetModal(false);
  };

  const handleDeletePreset = (presetId: string) => {
    if (confirm("Удалить этот пресет?")) {
      deletePreset(presetId);
      setPresets(loadAllPresets());
    }
  };

  const handleEditPreset = (preset: Preset) => {
    setPresetName(preset.name);
    setEditingPresetId(preset.id);
    setShowPresetModal(true);
  };

  const tabs = [
    {
      id: "basic",
      label: "Основные",
      content: (
        <BasicSettingsTab settings={settings} setSettings={setSettings} />
      ),
    },
    {
      id: "harmony",
      label: "Гармония",
      content: (
        <HarmonySettingsTab settings={settings} setSettings={setSettings} />
      ),
    },
    {
      id: "rhythm",
      label: "Ритм",
      content: (
        <RhythmSettingsTab settings={settings} setSettings={setSettings} />
      ),
    },
    {
      id: "melody",
      label: "Мелодия",
      content: (
        <MelodySettingsTab settings={settings} setSettings={setSettings} />
      ),
    },
    {
      id: "advanced",
      label: "Дополнительно",
      content: (
        <AdvancedSettingsTab
          settings={settings}
          setSettings={setSettings}
          presets={presets}
          onLoadPreset={handleLoadPreset}
          onEditPreset={handleEditPreset}
          onDeletePreset={handleDeletePreset}
          onOpenSavePreset={() => {
            setPresetName("");
            setEditingPresetId(null);
            setShowPresetModal(true);
          }}
        />
      ),
    },
  ];

  const currentSetupSummary = React.useMemo(() => {
    const scaleLabel = SCALE_TYPES.find((t) => t.id === settings.scale.type)?.label ?? settings.scale.type;
    const modeLabel =
      settings.generationMode === "harmony-first"
        ? "Сначала аккорды, потом мелодия"
        : "Сначала мелодия, потом аккорды";

    const totalBars = settings.grid.bars;
    const ts = settings.grid.timeSignature;
    const totalBeats = totalBars * ts.beatsPerBar;
    const totalSeconds = (totalBeats * 60) / settings.tempo;

    const melodyDensity = settings.density.melody;
    const chordsDensity = settings.density.chords;
    const bassDensity = settings.density.bass;

    let densityComment = "умеренная плотность";
    const avgDensity = (melodyDensity + chordsDensity + bassDensity) / 3;
    if (avgDensity < 0.35) densityComment = "редкая, больше воздуха";
    else if (avgDensity > 0.75) densityComment = "плотная и насыщенная";

    return {
      title: `${settings.scale.root} ${scaleLabel}, ${settings.tempo} BPM, ${ts.beatsPerBar}/${ts.beatUnit}`,
      mode: modeLabel,
      length: `${totalBars} такт(ов) ≈ ${totalSeconds.toFixed(1)}s`,
      density: densityComment,
    };
  }, [settings]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Random Melody & Accompaniment Generator</h1>
        <p>
          Генератор рандомных паттернов для FL Studio (экспорт в MIDI,
          превью в браузере).
        </p>
        <div className="keyboard-shortcuts-hint">
          <span className="shortcut-hint">Space</span> Play/Pause •
          <span className="shortcut-hint">Ctrl+G</span> Generate •
          <span className="shortcut-hint">S</span> Stop •
          <span className="shortcut-hint">Ctrl+E</span> Export •
          <span className="shortcut-hint">Ctrl+/-</span> Zoom
        </div>
      </header>
      <div className="app-content">
        <section className="panel panel--controls">
          <h2>Настройки генерации</h2>
          <div className="buttons-row" style={{ marginTop: 4, marginBottom: 6 }}>
            <button onClick={handleRandomizeSettings}>
              🎲 Случайные настройки
            </button>
          </div>
          <div
            className="quick-mode"
            style={{
              marginBottom: 8,
              padding: "6px 8px",
              borderRadius: 6,
              background: "rgba(15,23,42,0.85)",
              border: "1px solid rgba(148,163,184,0.35)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 4,
              }}
            >
              <span style={{ fontSize: 12, opacity: 0.9 }}>
                Быстрый режим: выбери настроение и скорость, остальное настроится
                автоматически
              </span>
            </div>
            <div
              style={{
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <label style={{ fontSize: 12, display: "flex", gap: 4 }}>
                Тональность:
                <select
                  value={quickRoot}
                  onChange={(e) =>
                    setQuickRoot(e.target.value as PitchClass)
                  }
                  style={{ fontSize: 12 }}
                >
                  {ROOTS.map((root) => (
                    <option key={root} value={root}>
                      {root}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ fontSize: 12, display: "flex", gap: 4 }}>
                Настроение:
                <select
                  value={quickMood}
                  onChange={(e) =>
                    setQuickMood(e.target.value as typeof quickMood)
                  }
                  style={{ fontSize: 12 }}
                >
                  <option value="neutral">Нейтральное</option>
                  <option value="happy">Весёлое</option>
                  <option value="sad">Грустное</option>
                  <option value="dark">Тёмное</option>
                  <option value="ethnic">Этника</option>
                </select>
              </label>
              <label style={{ fontSize: 12, display: "flex", gap: 4 }}>
                Скорость:
                <select
                  value={quickSpeed}
                  onChange={(e) =>
                    setQuickSpeed(e.target.value as typeof quickSpeed)
                  }
                  style={{ fontSize: 12 }}
                >
                  <option value="slow">Медленно</option>
                  <option value="medium">Средне</option>
                  <option value="fast">Быстро</option>
                </select>
              </label>
              <button
                onClick={handleApplyQuickSettings}
                style={{
                  marginLeft: "auto",
                  fontSize: 12,
                  padding: "4px 8px",
                  background: "#2563eb",
                }}
              >
                ⚡ Применить быстрые настройки
              </button>
            </div>
          </div>
          <div className="current-setup">
            <div className="current-setup-row">
              <span className="current-setup-label">Тональность:</span>
              <span className="current-setup-value">{currentSetupSummary.title}</span>
            </div>
            <div className="current-setup-row">
              <span className="current-setup-label">Режим:</span>
              <span className="current-setup-value">{currentSetupSummary.mode}</span>
            </div>
            <div className="current-setup-row">
              <span className="current-setup-label">Длина:</span>
              <span className="current-setup-value">{currentSetupSummary.length}</span>
            </div>
            <div className="current-setup-row">
              <span className="current-setup-label">Общая плотность:</span>
              <span className="current-setup-value">{currentSetupSummary.density}</span>
            </div>
          </div>
          <SettingsTabs
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        </section>
        <section className="panel panel--pianoroll">
          <PianoRoll
            song={song}
            onGenerate={handleGenerate}
            onPlay={handlePlay}
            onStop={handleStop}
            onExport={handleExportMidi}
            isPlaying={isPlaying}
            isGenerating={isGenerating}
            canUndo={canUndo}
            canRedo={canRedo}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onAddNote={handleAddNote}
            activeRole={activeEditRole}
            onActiveRoleChange={setActiveEditRole}
            trackVolumes={trackVolumes}
            onTrackVolumeChange={(role, value) =>
              setTrackVolumes((prev) => ({
                ...prev,
                [role]: Math.max(0, Math.min(1, value)),
              }))
            }
            mutedRoles={mutedRoles}
            soloRole={soloRole}
            onToggleMute={handleToggleMute}
            onToggleSolo={handleToggleSolo}
            onDeleteNote={handleDeleteNote}
            onUpdateNote={handleUpdateNote}
          />
          <CompositionStats song={song} />
        </section>
      </div>
      <PresetModal
        isOpen={showPresetModal}
        presetName={presetName}
        editingPresetId={editingPresetId}
        onChangeName={setPresetName}
        onSave={handleSavePreset}
        onClose={() => {
          setShowPresetModal(false);
          setPresetName("");
          setEditingPresetId(null);
        }}
      />
    </div>
  );
};
