const todayISO = () => new Date().toISOString().slice(0, 10);

const initialState = { byDate: {} };

export const ADD_WATER = 'water/ADD_WATER';
export const SET_WATER_FOR_DAY = 'water/SET_WATER_FOR_DAY';
export const RESET_DAY = 'water/RESET_DAY';

export default function waterReducer(state = initialState, action) {
  switch (action.type) {
    case ADD_WATER: {
      const date = action.dateISO || todayISO();
      const prev = state.byDate[date] || 0;
      return {
        ...state,
        byDate: { ...state.byDate, [date]: Math.max(0, prev + (action.amount || 0)) },
      };
    }
    case SET_WATER_FOR_DAY: {
      const date = action.dateISO || todayISO();
      return {
        ...state,
        byDate: { ...state.byDate, [date]: Math.max(0, action.amount || 0) },
      };
    }
    case RESET_DAY: {
      const date = action.dateISO || todayISO();
      return {
        ...state,
        byDate: { ...state.byDate, [date]: 0 },
      };
    }
    default:
      return state;
  }
}


export const addWater = (amount, dateISO) => ({ type: ADD_WATER, amount, dateISO });
export const setWaterForDay = (amount, dateISO) => ({ type: SET_WATER_FOR_DAY, amount, dateISO });
export const resetDay = (dateISO) => ({ type: RESET_DAY, dateISO });
