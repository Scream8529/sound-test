import React from "react";
import { Song } from "../core/musicTypes";

interface CompositionStatsProps {
  song: Song | null;
}

const TRACK_ROLE_LABEL: Record<string, string> = {
  melody: "Мелодия",
  chords: "Аккорды",
  bass: "Бас",
};

export const CompositionStats: React.FC<CompositionStatsProps> = ({ song }) => {
  if (!song) return null;

  const {
    grid: { bars, timeSignature },
    tempo,
  } = song.settings;

  const totalBeats = bars * timeSignature.beatsPerBar;
  const totalSeconds = (totalBeats * 60) / tempo;

  const totalNotes = song.tracks.reduce(
    (sum, t) => sum + t.notes.length,
    0,
  );

  const averageVelocity =
    totalNotes > 0
      ? (
          (song.tracks.reduce(
            (sum, t) =>
              sum +
              t.notes.reduce((s, n) => s + n.velocity, 0),
            0,
          ) /
            totalNotes) *
          127
        ).toFixed(0)
      : "0";

  return (
    <div className="composition-stats">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "12px",
        }}
      >
        <h3>Статистика композиции</h3>
        <button
          onClick={() => {
            const lines: string[] = [];
            lines.push(`Общее время: ${totalSeconds.toFixed(2)}s`);
            lines.push(`Всего нот: ${totalNotes}`);
            (["melody", "chords", "bass"] as const).forEach((role) => {
              const count = song.tracks
                .filter((t) => t.role === role)
                .reduce((sum, t) => sum + t.notes.length, 0);
              lines.push(`${TRACK_ROLE_LABEL[role]}: ${count} нот`);
            });
            lines.push(`Средняя velocity: ${averageVelocity} / 127`);
            const statsText = lines.join("\n");
            navigator.clipboard.writeText(statsText).catch(() => {});
            alert("Статистика скопирована в буфер обмена!");
          }}
          style={{
            background: "#374151",
            fontSize: "11px",
            padding: "4px 8px",
          }}
          title="Копировать статистику"
        >
          📋 Копировать
        </button>
      </div>
      <div className="stats-grid">
        <div className="stat-item">
          <span className="stat-label">Общее время:</span>
          <span className="stat-value">{totalSeconds.toFixed(2)}s</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Всего нот:</span>
          <span className="stat-value">{totalNotes}</span>
        </div>
        {(["melody", "chords", "bass"] as const).map((role) => {
          const count = song.tracks
            .filter((t) => t.role === role)
            .reduce((sum, t) => sum + t.notes.length, 0);
          return (
            <div key={role} className="stat-item">
              <span className="stat-label">{TRACK_ROLE_LABEL[role]}:</span>
              <span className="stat-value">{count} нот</span>
            </div>
          );
        })}
        <div className="stat-item">
          <span className="stat-label">Средняя velocity:</span>
          <span className="stat-value">{averageVelocity} / 127</span>
        </div>
      </div>
    </div>
  );
};



