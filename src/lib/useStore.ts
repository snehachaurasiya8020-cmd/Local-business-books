import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AppState, Business, BusinessData, Settings, SummaryNote } from '../types';
import {
  createBusiness,
  dataFromTemplate,
  emptyBusinessData,
  makeDue,
  makeStockItem,
  type NewBusinessInput,
} from '../data/seed';
import { makeCredit, makePayment } from './dues';
import { newId } from './format';
import { clearState, loadState, saveState } from './storage';
import { buildSeedState } from '../data/seed';

export interface NewDueInput {
  name: string;
  phone: string;
  amount: number;
  note?: string;
}

export interface NewStockInput {
  name: string;
  unit: string;
  qty: number;
  threshold: number;
}

export interface StoreApi {
  state: AppState;
  active: Business;
  activeData: BusinessData;
  setActive: (id: string) => void;
  addBusiness: (input: NewBusinessInput) => Business;
  removeBusiness: (id: string) => void;
  toggleNoteVisible: (id: string) => void;
  addDue: (businessId: string, input: NewDueInput) => void;
  addEntry: (businessId: string, dueId: string, kind: 'credit' | 'payment', amount: number, note?: string) => void;
  removeDue: (businessId: string, dueId: string) => void;
  addStockItem: (businessId: string, input: NewStockInput) => void;
  adjustStock: (businessId: string, itemId: string, delta: number) => void;
  removeStockItem: (businessId: string, itemId: string) => void;
  setSummary: (businessId: string, summary: SummaryNote) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;
}

function dataFor(state: AppState, businessId: string): BusinessData {
  return state.data[businessId] ?? emptyBusinessData();
}

function withData(
  state: AppState,
  businessId: string,
  updater: (data: BusinessData) => BusinessData,
): AppState {
  return {
    ...state,
    data: { ...state.data, [businessId]: updater(dataFor(state, businessId)) },
  };
}

export function useStore(): StoreApi {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  const active = useMemo(
    () => state.businesses.find((business) => business.id === state.activeId) ?? state.businesses[0],
    [state.businesses, state.activeId],
  );

  const activeData = useMemo(() => dataFor(state, active.id), [state, active.id]);

  const setActive = useCallback((id: string) => {
    setState((prev) =>
      prev.businesses.some((business) => business.id === id) ? { ...prev, activeId: id } : prev,
    );
  }, []);

  const addBusiness = useCallback((input: NewBusinessInput) => {
    const business = createBusiness(input);
    const data = input.withSampleData ? dataFromTemplate(input.template) : emptyBusinessData();
    setState((prev) => ({
      ...prev,
      activeId: business.id,
      businesses: [...prev.businesses, business],
      data: { ...prev.data, [business.id]: data },
    }));
    return business;
  }, []);

  const removeBusiness = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.businesses.find((business) => business.id === id);
      if (!target || target.kind !== 'custom') return prev;
      const businesses = prev.businesses.filter((business) => business.id !== id);
      if (businesses.length === 0) return prev;
      const data = { ...prev.data };
      delete data[id];
      return {
        ...prev,
        businesses,
        data,
        activeId: prev.activeId === id ? businesses[0].id : prev.activeId,
      };
    });
  }, []);

  const toggleNoteVisible = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((business) =>
        business.id === id ? { ...business, noteVisible: !business.noteVisible } : business,
      ),
    }));
  }, []);

  const addDue = useCallback((businessId: string, input: NewDueInput) => {
    const due = makeDue(input.name, input.phone, input.amount, 0);
    if (input.note && due.entries[0]) {
      due.entries[0].note = input.note;
    }
    setState((prev) =>
      withData(prev, businessId, (data) => ({ ...data, dues: [due, ...data.dues] })),
    );
  }, []);

  const addEntry = useCallback(
    (businessId: string, dueId: string, kind: 'credit' | 'payment', amount: number, note?: string) => {
      if (!Number.isFinite(amount) || amount <= 0) return;
      const entry = kind === 'credit' ? makeCredit(amount, note) : makePayment(amount, note);
      setState((prev) =>
        withData(prev, businessId, (data) => ({
          ...data,
          dues: data.dues.map((due) =>
            due.id === dueId ? { ...due, entries: [...due.entries, entry] } : due,
          ),
        })),
      );
    },
    [],
  );

  const removeDue = useCallback((businessId: string, dueId: string) => {
    setState((prev) =>
      withData(prev, businessId, (data) => ({
        ...data,
        dues: data.dues.filter((due) => due.id !== dueId),
      })),
    );
  }, []);

  const addStockItem = useCallback((businessId: string, input: NewStockInput) => {
    const item = makeStockItem(input.name, input.unit, input.qty, input.threshold);
    setState((prev) =>
      withData(prev, businessId, (data) => ({ ...data, stock: [item, ...data.stock] })),
    );
  }, []);

  const adjustStock = useCallback((businessId: string, itemId: string, delta: number) => {
    setState((prev) =>
      withData(prev, businessId, (data) => ({
        ...data,
        stock: data.stock.map((item) =>
          item.id === itemId
            ? {
                ...item,
                qty: Math.max(0, Math.round((item.qty + delta) * 100) / 100),
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      })),
    );
  }, []);

  const removeStockItem = useCallback((businessId: string, itemId: string) => {
    setState((prev) =>
      withData(prev, businessId, (data) => ({
        ...data,
        stock: data.stock.filter((item) => item.id !== itemId),
      })),
    );
  }, []);

  const setSummary = useCallback((businessId: string, summary: SummaryNote) => {
    setState((prev) =>
      withData(prev, businessId, (data) => ({ ...data, summary })),
    );
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const resetAll = useCallback(() => {
    clearState();
    setState(buildSeedState());
  }, []);

  return {
    state,
    active,
    activeData,
    setActive,
    addBusiness,
    removeBusiness,
    toggleNoteVisible,
    addDue,
    addEntry,
    removeDue,
    addStockItem,
    adjustStock,
    removeStockItem,
    setSummary,
    updateSettings,
    resetAll,
  };
}

export function createDraftId(): string {
  return newId('draft');
}
