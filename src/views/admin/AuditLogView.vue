<template>
  <div>
    <header class="adm-h">
      <div>
        <h1>Nhật ký thao tác</h1>
        <p>Ai đã làm gì, lúc nào: các thao tác quan trọng của nhân viên trên hệ thống.</p>
      </div>
      <div class="acts">
        <button type="button" class="btn ghost sm" @click="fetchLogs"><i class="fa-solid fa-rotate"></i> Làm mới</button>
      </div>
    </header>

    <div v-if="logs.length === 0" class="t-empty">
      <i class="fa-solid fa-list"></i>
      <span><b>Chưa có nhật ký nào.</b> Thao tác mới sẽ được ghi lại ở đây.</span>
    </div>
    <div v-else class="tw">
      <table class="tbl">
        <thead>
          <tr>
            <th>Thời gian</th>
            <th>Người thực hiện</th>
            <th>Hành động</th>
            <th>Đối tượng</th>
            <th>Chi tiết</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="log in logs" :key="log.id">
            <td class="num text-nowrap">{{ new Date(log.createdAt).toLocaleString("vi-VN") }}</td>
            <td>
              <b>{{ log.userName || "Hệ thống" }}</b>
              <small class="d-block text-muted">{{ roleName(log.userRole) }}</small>
            </td>
            <td>
              <span class="code-b">{{ log.action }}</span>
            </td>
            <td>
              {{ log.entity }} <small class="text-muted">{{ log.entityId }}</small>
            </td>
            <td class="text-muted small">{{ formatDetails(log.details) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { auditLogs } from "@/api";
import { toast } from "../../composables/useToast";

const logs = ref([]);

const roleName = (r) => ({ admin: "Quản trị viên", manager: "Quản lý", staff: "Nhân viên" })[r] || r || "—";

const formatDetails = (details) => {
  if (!details) return "";
  return Object.entries(details)
    .map(([k, v]) => `${k}: ${v}`)
    .join(" · ");
};

const fetchLogs = async () => {
  try {
    logs.value = (await auditLogs.list()).items;
  } catch (err) {
    toast.error("Lỗi lấy nhật ký thao tác");
  }
};

onMounted(() => {
  fetchLogs();
});
</script>
