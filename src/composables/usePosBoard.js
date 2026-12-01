// Sơ đồ bàn của POS: gom bàn theo khu, gắn lượt ăn + trạng thái cho từng ô.
import { computed, ref } from "vue";
import { useSessionStore } from "@/stores/sessionStore";
import { useTableStore } from "@/stores/tableStore";
import { timingOf as timingAt, timeOf, idOf } from "@/utils/posTiming";

/** @param {import('vue').Ref<number>} now đồng hồ dùng để tính thời gian ngồi */
export function usePosBoard(now) {
  const sessionStore = useSessionStore();
  const tableStore = useTableStore();

  const timingOf = (s) => timingAt(s, now.value);

  // Bàn nào đang thuộc lượt ăn nào
  const sessionByTable = computed(() => {
    const map = new Map();
    for (const s of sessionStore.activeSessions) {
      for (const t of s.tables || []) {
        const id = idOf(t);
        if (id) map.set(String(id), s);
      }
    }
    return map;
  });

  const overtimeCount = computed(() => sessionStore.activeSessions.filter((s) => timingOf(s).over).length);

  const availableTables = computed(() => tableStore.tables.filter((t) => t.status === "AVAILABLE"));

  const freeCount = computed(
    () => tableStore.tables.filter((t) => t.status === "AVAILABLE" && !sessionByTable.value.has(String(t.id))).length,
  );

  // ---------- Sơ đồ bàn theo khu ----------
  const areaFilter = ref("all");

  const areaInfo = (t) => {
    const a = t.area;
    if (!a) return { id: "none", name: "Chưa xếp khu" };
    if (typeof a === "object") return { id: String(a.id || a.name), name: a.name || "Khu" };
    const found = tableStore.areas.find((x) => String(x.id) === String(a));
    return { id: String(a), name: found?.name || "Khu" };
  };

  const areaOptions = computed(() => {
    const seen = new Map();
    for (const t of tableStore.tables) {
      const a = areaInfo(t);
      if (!seen.has(a.id)) seen.set(a.id, a);
    }
    return [{ id: "all", name: "Mọi khu" }, ...seen.values()];
  });

  const tileOf = (t) => {
    const session = sessionByTable.value.get(String(t.id)) || null;
    let state = "free";
    if (session) state = timingOf(session).over ? "over" : "busy";
    else if (t.status === "MAINTENANCE") state = "off";
    else if (t.status === "RESERVED" || t.status === "OCCUPIED") state = "held";
    else if (t.upcomingReservation) state = "soon";

    const others = session ? (session.tables || []).filter((x) => String(idOf(x)) !== String(t.id)) : [];
    const held = t.upcomingReservation?.startAt ? timeOf(t.upcomingReservation.startAt) : "";
    return {
      id: t.id,
      number: t.tableNumber,
      capacity: t.capacity,
      state: state === "soon" ? "free" : state,
      heldAt: state === "held" || state === "soon" ? held : "",
      raw: t,
      session,
      timing: session ? timingOf(session) : null,
      joined: others
        .map((x) => x.tableNumber || "")
        .filter(Boolean)
        .join(", "),
    };
  };

  const byNumber = (a, b) => String(a.number).localeCompare(String(b.number), "vi", { numeric: true });

  const boardGroups = computed(() => {
    const groups = new Map();
    for (const t of tableStore.tables) {
      const a = areaInfo(t);
      if (areaFilter.value !== "all" && a.id !== areaFilter.value) continue;
      if (!groups.has(a.id)) groups.set(a.id, { id: a.id, name: a.name, tables: [] });
      groups.get(a.id).tables.push(tileOf(t));
    }
    return [...groups.values()].map((g) => {
      g.tables.sort(byNumber);
      g.busy = g.tables.filter((x) => x.session).length;
      return g;
    });
  });

  const orphanSessions = computed(() => {
    if (!tableStore.tables.length) return sessionStore.activeSessions;
    const known = new Set(tableStore.tables.map((t) => String(t.id)));
    return sessionStore.activeSessions.filter((s) => !(s.tables || []).some((t) => known.has(String(idOf(t)))));
  });

  const sessionsByUrgency = computed(() =>
    [...sessionStore.activeSessions].sort((a, b) => {
      const ta = timingOf(a);
      const tb = timingOf(b);
      if (ta.over !== tb.over) return ta.over ? -1 : 1;
      return tb.pct - ta.pct;
    }),
  );

  return {
    timingOf,
    overtimeCount,
    availableTables,
    freeCount,
    areaFilter,
    areaOptions,
    boardGroups,
    orphanSessions,
    sessionsByUrgency,
  };
}
