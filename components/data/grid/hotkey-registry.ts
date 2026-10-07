export const DATA_GRID_HOTKEYS = {
  redo: "Mod+Shift+Z",
  redoAlt: "Mod+Y",
  search: "Mod+F",
  showHelp: "Mod+/",
  undo: "Mod+Z",
} as const;

export type DataGridHotkeyId = keyof typeof DATA_GRID_HOTKEYS;
