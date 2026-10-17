import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type SaveStatus =
  | "checking"
  | "saving"
  | "saved-locally"
  | "syncing"
  | "synced"
  | "local-error"
  | "sync-error";

interface EditorState {
  statusByNoteId: Record<number, SaveStatus>;
}

const initialState: EditorState = {
  statusByNoteId: {},
};

const editorSlice = createSlice({
  name: "editor",
  initialState,
  reducers: {
    setNoteSaveStatus: (
      state,
      action: PayloadAction<{
        noteId: number;
        status: SaveStatus;
      }>,
    ) => {
      state.statusByNoteId[action.payload.noteId] = action.payload.status;
    },
  },
});

export const { setNoteSaveStatus } = editorSlice.actions;
export default editorSlice.reducer;
