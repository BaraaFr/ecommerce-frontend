import { createSlice } from "@reduxjs/toolkit";

export const appSlice = createSlice({
  name: "app",
  initialState: {
    appData: {},
  },
  reducers: {
    setAppData: (state, action) => {
      state.appData = action.payload;
    },
  },
});

// Action creators are generated for each case reducer function
export const { setAppData } = appSlice.actions;

export default appSlice.reducer;
