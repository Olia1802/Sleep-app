const ADD_SLEEP = 'sleep/add';
const SET_WINDOW = 'sleep/setWindow';

export const addSleep = (dateISO, hours) => ({ type: ADD_SLEEP, payload: { dateISO, hours } });
export const setSleepWindow = (dateISO, startHHMM, endHHMM) => ({
  type: SET_WINDOW,
  payload: { dateISO, startHHMM, endHHMM }
});

const initial = { entries: [], windows: {} };

export default function reducer(state = initial, action) {
  switch (action.type) {
    case ADD_SLEEP: {
      const { dateISO, hours } = action.payload;
      const rest = state.entries.filter(e => e.dateISO !== dateISO);
      return {
        ...state,
        entries: [...rest, { dateISO, hours }].sort((a,b)=>a.dateISO.localeCompare(b.dateISO))
      };
    }
    case SET_WINDOW: {
      const { dateISO, startHHMM, endHHMM } = action.payload;
      return {
        ...state,
        windows: { ...state.windows, [dateISO]: { startHHMM, endHHMM } }
      };
    }
    default:
      return state;
  }
}
