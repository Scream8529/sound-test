import React from "react";

interface PresetModalProps {
  isOpen: boolean;
  presetName: string;
  editingPresetId: string | null;
  onChangeName: (name: string) => void;
  onSave: () => void;
  onClose: () => void;
}

export const PresetModal: React.FC<PresetModalProps> = ({
  isOpen,
  presetName,
  editingPresetId,
  onChangeName,
  onSave,
  onClose,
}) => {
  if (!isOpen) return null;

  const handleClose = () => {
    onClose();
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === "Enter") {
      onSave();
    }
    if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={handleClose}
    >
      <div
        style={{
          backgroundColor: "white",
          padding: "2rem",
          borderRadius: "8px",
          minWidth: "300px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3>{editingPresetId ? "Редактировать пресет" : "Сохранить пресет"}</h3>
        <div style={{ marginTop: "1rem" }}>
          <label>
            Название:
            <input
              type="text"
              value={presetName}
              onChange={(e) => onChangeName(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              style={{ width: "100%", marginTop: "0.5rem", padding: "0.5rem" }}
            />
          </label>
        </div>
        <div
          style={{
            marginTop: "1.5rem",
            display: "flex",
            gap: "0.5rem",
            justifyContent: "flex-end",
          }}
        >
          <button onClick={handleClose}>Отмена</button>
          <button onClick={onSave} disabled={!presetName.trim()}>
            {editingPresetId ? "Сохранить" : "Создать"}
          </button>
        </div>
      </div>
    </div>
  );
};



