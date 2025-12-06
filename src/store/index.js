import { createStore, combineReducers } from 'redux';
import sleepReducer from './sleepSlice';
import waterReducer from './waterSlice';
import profileReducer from './profileSlice';

const rootReducer = combineReducers({
  sleep: sleepReducer,
  water: waterReducer,
  profile: profileReducer,
});

const store = createStore(rootReducer);
export default store;
