import { createSlice } from '@reduxjs/toolkit'

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: {
    activeHouseholdId: typeof localStorage === 'undefined' ? null : localStorage.getItem('smart-split-household-id'),
  },
  reducers: {
    setActiveHousehold(state, action) { state.activeHouseholdId = action.payload },
  },
})
export const { setActiveHousehold } = preferencesSlice.actions
export default preferencesSlice.reducer
