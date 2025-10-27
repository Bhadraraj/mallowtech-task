import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import userReducer from './slices/userSlice';

// Redux Toolkit includes redux-thunk by default
export const store = configureStore({
  reducer: {
    auth: authReducer,
    users: userReducer,
  },
  devTools: process.env.NODE_ENV !== 'production',
});

export type AppDispatch = typeof store.dispatch;
export default store;