import { configureStore } from '@reduxjs/toolkit';
import { reportingApi } from './shared/infrastructure/query';
export const createStore = () =>
  configureStore({
    reducer: { [reportingApi.reducerPath]: reportingApi.reducer },
    middleware: (g) => g().concat(reportingApi.middleware),
  });
export type AppDispatch = ReturnType<typeof createStore>['dispatch'];
