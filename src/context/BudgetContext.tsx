"use client";

import {
  createContext,
  Dispatch,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import { STORAGE_SAVE_DEBOUNCE_MS } from "@/lib/constants";
import { BudgetAction, budgetReducer, createInitialAppState } from "@/lib/reducer";
import { loadPersistedState, savePersistedState } from "@/lib/storage";
import { AppState } from "@/types/budget";

interface BudgetContextValue {
  state: AppState;
  dispatch: Dispatch<BudgetAction>;
  hydrationNotice: string | null;
}

interface HydrationMetaState {
  hydrated: boolean;
  notice: string | null;
}

type HydrationMetaAction = { type: "COMPLETE"; notice: string | null };

function hydrationMetaReducer(
  _state: HydrationMetaState,
  action: HydrationMetaAction,
): HydrationMetaState {
  switch (action.type) {
    case "COMPLETE":
      return {
        hydrated: true,
        notice: action.notice,
      };
    default:
      return _state;
  }
}

const BudgetContext = createContext<BudgetContextValue | null>(null);

export function BudgetProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(budgetReducer, undefined, () => createInitialAppState());
  const [hydrationMeta, setHydrationMeta] = useReducer(hydrationMetaReducer, {
    hydrated: false,
    notice: null,
  });

  useEffect(() => {
    const { state: persistedState, notice } = loadPersistedState();
    if (persistedState) {
      dispatch({ type: "HYDRATE_STATE", payload: persistedState });
    }
    setHydrationMeta({ type: "COMPLETE", notice });
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  useEffect(() => {
    if (!hydrationMeta.hydrated) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      savePersistedState(state);
    }, STORAGE_SAVE_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [hydrationMeta.hydrated, state]);

  const value = useMemo(
    () => ({
      state,
      dispatch,
      hydrationNotice: hydrationMeta.notice,
    }),
    [state, hydrationMeta.notice],
  );

  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
}

export function useBudgetContext() {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error("useBudgetContext must be used within BudgetProvider");
  }
  return context;
}
