import { createStore, combineReducers, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';

const STORAGE_KEY = 'expense-ledger';

function transactions(state = [], action) {
  switch (action.type) {
    case 'LOADED':
      return action.payload;
    case 'ADDED':
      return [...state, action.payload];
    case 'REMOVED':
      return state.filter(t => t.id !== action.payload);
    default:
      return state;
  }
}

function filter(state = 'all', action) {
  return action.type === 'FILTER' ? action.payload : state;
}

function persist(getState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(getState().transactions));
}

export const load = () => dispatch => {
  try {
    dispatch({ type: 'LOADED', payload: JSON.parse(localStorage.getItem(STORAGE_KEY)) || [] });
  } catch (err) {
    dispatch({ type: 'LOADED', payload: [] });
  }
};

export const addTransaction = entry => (dispatch, getState) => {
  dispatch({ type: 'ADDED', payload: { ...entry, id: Date.now() } });
  persist(getState);
};

export const removeTransaction = id => (dispatch, getState) => {
  dispatch({ type: 'REMOVED', payload: id });
  persist(getState);
};

export const setFilter = value => ({ type: 'FILTER', payload: value });

export default createStore(combineReducers({ transactions, filter }), applyMiddleware(thunk));
