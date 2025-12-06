export function calcWaterMl({ weight, weightKg, age = 25, gender = 'female' } = {}) {
  const w = Number.isFinite(weight) ? Number(weight)
        : Number.isFinite(weightKg) ? Number(weightKg)
        : 0;

  let mlPerKg = 35;
  const g = String(gender || 'female').toLowerCase();
  if (g === 'male' || g === 'm') mlPerKg += 5;

  let total = w * mlPerKg;

  if (Number(age) >= 55) total *= 0.9;

  const round5 = v => Math.round(v / 5) * 5;
  return Math.max(0, round5(total));
}


const initialWeight = 60;

const initialState = {
  gender: 'female',
  age: 25,
  weight: initialWeight,
  weightKg: initialWeight,

  waterTargetMl: calcWaterMl({ weight: initialWeight, age: 25, gender: 'female' }),
  avgSleepTargetH: 8,
};


export const SET_PROFILE        = 'profile/SET_PROFILE';
export const UPDATE_PROFILE     = 'profile/UPDATE_PROFILE';
export const RECALC_WATER       = 'profile/RECALC_WATER';
export const UPDATE_AND_RECALC  = 'profile/UPDATE_AND_RECALC';


function pickNextWeight(state, payload = {}) {
  if (payload.weight   != null) return Number(payload.weight)   || 0;
  if (payload.weightKg != null) return Number(payload.weightKg) || 0;
  return state.weight;
}

export default function profileReducer(state = initialState, action) {
  switch (action.type) {
    case SET_PROFILE: {
      const nextW = pickNextWeight(state, action.payload);
      const merged = { ...state, ...action.payload };
      if (nextW !== state.weight) {
        merged.weight   = nextW;
        merged.weightKg = nextW;
      }
      return merged;
    }

    case UPDATE_PROFILE: {
      const nextW = pickNextWeight(state, action.payload);
      const merged = { ...state, ...action.payload };
      if (nextW !== state.weight) {
        merged.weight   = nextW;
        merged.weightKg = nextW;
      }
      return merged;
    }

    case RECALC_WATER: {
      const ml = calcWaterMl({
        weight: state.weight,
        weightKg: state.weightKg,
        age: state.age,
        gender: state.gender,
      });
      return { ...state, waterTargetMl: ml };
    }

    case UPDATE_AND_RECALC: {
      const nextW = pickNextWeight(state, action.payload);
      const next = { ...state, ...action.payload };
      if (nextW !== state.weight) {
        next.weight   = nextW;
        next.weightKg = nextW;
      }
      next.waterTargetMl = calcWaterMl({
        weight: next.weight,
        weightKg: next.weightKg,
        age: next.age,
        gender: next.gender,
      });
      return next;
    }

    default:
      return state;
  }
}


export const setProfile       = (payload) => ({ type: SET_PROFILE, payload });
export const updateProfile    = (payload) => ({ type: UPDATE_PROFILE, payload });
export const recalcWater      = () => ({ type: RECALC_WATER });
export const updateAndRecalc  = (payload) => ({ type: UPDATE_AND_RECALC, payload });
