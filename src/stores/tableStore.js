import { defineStore } from "pinia";
import { tables as tablesApi, errorMessage } from "@/api";

export const useTableStore = defineStore("table", {
  state: () => ({
    tables: [],
    areas: [],
    connections: [],
    availabilityResult: null,
    loading: false,
    error: null,
  }),
  actions: {
    async fetchAreas() {
      try {
        this.areas = await tablesApi.areas();
      } catch (err) {
        console.error("Lỗi lấy danh sách khu vực:", err);
      }
      return this.areas;
    },
    async fetchTables(params = {}) {
      this.loading = true;
      this.error = null;
      try {
        this.tables = await tablesApi.listAll(params);
      } catch (err) {
        this.error = errorMessage(err) || "Lỗi tải sơ đồ bàn";
      } finally {
        this.loading = false;
      }
      return this.tables;
    },
    async fetchConnections() {
      try {
        this.connections = await tablesApi.connections();
      } catch (err) {
        console.error("Lỗi lấy danh sách liên kết ghép bàn:", err);
      }
      return this.connections;
    },
    async checkAvailability(startAt, endAt, guestsCount) {
      this.loading = true;
      try {
        this.availabilityResult = await tablesApi.availability({ startAt, endAt, guestsCount });
        return this.availabilityResult;
      } catch (err) {
        this.error = errorMessage(err);
        throw err;
      } finally {
        this.loading = false;
      }
    },
    async createTable(tableData) {
      const res = await tablesApi.create(tableData);
      await this.fetchTables();
      return res;
    },
    async updateTable(tableId, tableData) {
      const res = await tablesApi.update(tableId, tableData);
      await this.fetchTables();
      return res;
    },
    async deleteTable(tableId) {
      const res = await tablesApi.remove(tableId);
      await Promise.all([this.fetchTables(), this.fetchConnections()]);
      return res;
    },
    async createConnection(tableA, tableB, note) {
      const res = await tablesApi.createConnection({ tableA, tableB, note });
      await this.fetchConnections();
      return res;
    },
    async updateConnection(connectionId, payload) {
      const res = await tablesApi.updateConnection(connectionId, payload);
      const idx = this.connections.findIndex((c) => c.id === connectionId);
      if (idx !== -1) this.connections[idx] = res.data;
      return res;
    },
    async deleteConnection(connectionId) {
      const res = await tablesApi.removeConnection(connectionId);
      await this.fetchConnections();
      return res;
    },
  },
});
