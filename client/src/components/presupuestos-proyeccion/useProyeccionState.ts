import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { savePresupuestoProyeccionMia } from "../../api";
import { RUBRO_COLORS } from "./constants";
import { loadProyeccionStore, saveProyeccionStore } from "./storage";
import type {
  MesStatus,
  ProyeccionItem,
  ProyeccionRubro,
  ProyeccionStore,
  ProyeccionVista,
} from "./types";
import {
  cloneStore,
  emptyMonth,
  getMonth,
  nextYM,
  pickInitialMonth,
  uid,
} from "./utils";

export type SaveState = "idle" | "saving" | "saved" | "error";

export function useProyeccionState(
  userId: number,
  empresaNombre: string,
  options?: { syncServer?: boolean }
) {
  const syncServer = options?.syncServer === true;
  const [store, setStore] = useState<ProyeccionStore>(() =>
    loadProyeccionStore(userId, empresaNombre)
  );
  const [vista, setVista] = useState<ProyeccionVista>("mes");
  const [cur, setCur] = useState<string>(() =>
    pickInitialMonth(loadProyeccionStore(userId, empresaNombre).config.months)
  );
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [lastDeleted, setLastDeleted] = useState<{
    ym: string;
    item: ProyeccionItem;
    idx: number;
  } | null>(null);

  const storeRef = useRef(store);
  storeRef.current = store;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const syncServerRef = useRef(syncServer);
  syncServerRef.current = syncServer;

  const persist = useCallback(
    (next: ProyeccionStore) => {
      setSaveState("saving");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        const ok = saveProyeccionStore(userId, next);
        if (!ok) {
          setSaveState("error");
          return;
        }
        if (!syncServerRef.current) {
          setSaveState("saved");
          return;
        }
        void savePresupuestoProyeccionMia(
          { config: next.config, months: next.months },
          next.config.empresa
        )
          .then(() => setSaveState("saved"))
          .catch(() => setSaveState("error"));
      }, 350);
    },
    [userId]
  );

  const replaceStore = useCallback(
    (next: ProyeccionStore, opts?: { persist?: boolean }) => {
      setStore(next);
      storeRef.current = next;
      setCur(pickInitialMonth(next.config.months));
      if (opts?.persist !== false) {
        persist(next);
      } else {
        saveProyeccionStore(userId, next);
        setSaveState("saved");
      }
    },
    [persist, userId]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      saveProyeccionStore(userId, storeRef.current);
    };
  }, [userId]);

  const updateStore = useCallback(
    (updater: (draft: ProyeccionStore) => void) => {
      setStore((prev) => {
        const draft = cloneStore(prev);
        updater(draft);
        persist(draft);
        return draft;
      });
    },
    [persist]
  );

  const setEmpresa = useCallback(
    (nombre: string) => {
      updateStore((d) => {
        d.config.empresa = nombre.trim() || "Mi proyección";
      });
    },
    [updateStore]
  );

  const setMonthStatus = useCallback(
    (ym: string, status: MesStatus) => {
      updateStore((d) => {
        getMonth(d, ym).status = status;
      });
    },
    [updateStore]
  );

  const patchMonth = useCallback(
    (
      ym: string,
      patch: Partial<
        Pick<
          ReturnType<typeof emptyMonth>,
          "tc_uyu" | "tc_brl" | "tc_uyu_fecha" | "tc_brl_fecha" | "fondos" | "notas"
        >
      >
    ) => {
      updateStore((d) => {
        Object.assign(getMonth(d, ym), patch);
      });
    },
    [updateStore]
  );

  const addMonth = useCallback(() => {
    let added = "";
    updateStore((d) => {
      const last = d.config.months[d.config.months.length - 1];
      added = nextYM(last);
      if (!d.config.months.includes(added)) d.config.months.push(added);
    });
    if (added) {
      setCur(added);
      setVista("mes");
    }
    return added;
  }, [updateStore]);

  const removeMonth = useCallback(
    (ym: string) => {
      updateStore((d) => {
        d.config.months = d.config.months.filter((x) => x !== ym);
        delete d.months[ym];
      });
      setCur((prev) => {
        if (prev !== ym) return prev;
        const ms = storeRef.current.config.months.filter((x) => x !== ym);
        return ms[ms.length - 1] || ms[0];
      });
    },
    [updateStore]
  );

  const addItem = useCallback(
    (ym: string, defaults?: { empresa?: string }) => {
      const it: ProyeccionItem = {
        id: uid(),
        empresa: defaults?.empresa?.trim() || "",
        rubro: "",
        concepto: "",
        monto: null,
        moneda: "USD",
        real: null,
        pagado: false,
        cuenta: "",
        fecha: { m: "exacta", d1: null },
      };
      updateStore((d) => {
        getMonth(d, ym).items.push(it);
      });
      return it.id;
    },
    [updateStore]
  );

  const updateItem = useCallback(
    (ym: string, id: string, patch: Partial<ProyeccionItem>) => {
      updateStore((d) => {
        const m = getMonth(d, ym);
        const it = m.items.find((x) => x.id === id);
        if (it) Object.assign(it, patch);
      });
    },
    [updateStore]
  );

  const deleteItem = useCallback(
    (ym: string, id: string) => {
      let removed: { ym: string; item: ProyeccionItem; idx: number } | null = null;
      updateStore((d) => {
        const m = getMonth(d, ym);
        const idx = m.items.findIndex((x) => x.id === id);
        if (idx < 0) return;
        const [item] = m.items.splice(idx, 1);
        removed = { ym, item, idx };
      });
      if (removed) setLastDeleted(removed);
    },
    [updateStore]
  );

  const undoDelete = useCallback(() => {
    const snap = lastDeleted;
    if (!snap) return;
    updateStore((d) => {
      const m = getMonth(d, snap.ym);
      m.items.splice(snap.idx, 0, snap.item);
    });
    setLastDeleted(null);
  }, [lastDeleted, updateStore]);

  const sortItems = useCallback(
    (ym: string, compare: (a: ProyeccionItem, b: ProyeccionItem) => number) => {
      updateStore((d) => {
        getMonth(d, ym).items.sort(compare);
      });
    },
    [updateStore]
  );

  const copyFromMonth = useCallback(
    (ym: string, fromYm: string) => {
      updateStore((d) => {
        const src = d.months[fromYm];
        if (!src?.items?.length) return;
        const m = getMonth(d, ym);
        const cloned = JSON.parse(JSON.stringify(src.items)) as ProyeccionItem[];
        m.items = m.items.concat(
          cloned.map((it) => ({ ...it, id: uid(), real: null, pagado: false }))
        );
        if (m.tc_uyu == null && src.tc_uyu) m.tc_uyu = src.tc_uyu;
        if (m.tc_brl == null && src.tc_brl) m.tc_brl = src.tc_brl;
        if (!m.tc_uyu_fecha && src.tc_uyu_fecha) m.tc_uyu_fecha = src.tc_uyu_fecha;
        if (!m.tc_brl_fecha && src.tc_brl_fecha) m.tc_brl_fecha = src.tc_brl_fecha;
      });
    },
    [updateStore]
  );

  const addRubro = useCallback(
    (name: string): string => {
      let id = "";
      updateStore((d) => {
        const exists = d.config.rubros.find(
          (r) => r.name.toLowerCase() === name.toLowerCase()
        );
        if (exists) {
          exists.archived = false;
          id = exists.id;
          return;
        }
        const r: ProyeccionRubro = {
          id: `r-${uid()}`,
          name,
          color: RUBRO_COLORS[d.config.rubros.length % RUBRO_COLORS.length],
          archived: false,
        };
        d.config.rubros.push(r);
        id = r.id;
      });
      return id;
    },
    [updateStore]
  );

  const patchRubro = useCallback(
    (id: string, patch: Partial<ProyeccionRubro>) => {
      updateStore((d) => {
        const r = d.config.rubros.find((x) => x.id === id);
        if (r) Object.assign(r, patch);
      });
    },
    [updateStore]
  );

  const moveRubroUp = useCallback(
    (id: string) => {
      updateStore((d) => {
        const a = d.config.rubros;
        const i = a.findIndex((x) => x.id === id);
        if (i > 0) {
          const [r] = a.splice(i, 1);
          a.splice(i - 1, 0, r);
        }
      });
    },
    [updateStore]
  );

  const deleteRubro = useCallback(
    (id: string) => {
      updateStore((d) => {
        d.config.rubros = d.config.rubros.filter((x) => x.id !== id);
      });
    },
    [updateStore]
  );

  const cycleRubroColor = useCallback(
    (id: string) => {
      updateStore((d) => {
        const r = d.config.rubros.find((x) => x.id === id);
        if (!r) return;
        const i = RUBRO_COLORS.indexOf(r.color as (typeof RUBRO_COLORS)[number]);
        r.color = RUBRO_COLORS[(i + 1) % RUBRO_COLORS.length];
      });
    },
    [updateStore]
  );

  const openMonth = useCallback((ym: string) => {
    setCur(ym);
    setVista("mes");
  }, []);

  const rubroById = useMemo(() => {
    const map = new Map(store.config.rubros.map((r) => [r.id, r]));
    return (id: string) => map.get(id);
  }, [store.config.rubros]);

  return {
    store,
    vista,
    setVista,
    cur,
    setCur,
    openMonth,
    saveState,
    lastDeleted,
    replaceStore,
    setEmpresa,
    setMonthStatus,
    patchMonth,
    addMonth,
    removeMonth,
    addItem,
    updateItem,
    deleteItem,
    undoDelete,
    sortItems,
    copyFromMonth,
    addRubro,
    patchRubro,
    moveRubroUp,
    deleteRubro,
    cycleRubroColor,
    rubroById,
  };
}
