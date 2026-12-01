<template>
  <div class="card border-0 rounded-4 shadow-2xs bg-white overflow-hidden mb-3">
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-danger" role="status"></div>
    </div>

    <div v-else-if="users.length === 0" class="text-center py-5 text-muted">
      <i class="fa-solid fa-users-slash fs-1 opacity-40 mb-2 d-block"></i>
      Không tìm thấy nhân sự nào phù hợp với bộ lọc.
    </div>

    <div v-else class="table-responsive">
      <table class="table table-hover align-middle mb-0" style="font-size: 0.82rem">
        <thead class="bg-light text-secondary">
          <tr>
            <th style="width: 220px">Nhân Sự</th>
            <th style="width: 150px">Bộ Phận</th>
            <th style="width: 140px">Ca Làm Việc</th>
            <th style="width: 130px">Vai Trò Phân Quyền</th>
            <th style="width: 120px">Lương & Ngày Vào</th>
            <th style="width: 100px" class="text-center">Trạng Thái</th>
            <th style="width: 140px" class="text-center">Hành Động</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u.id">
            <td>
              <div class="d-flex align-items-center gap-2.5">
                <div
                  class="p-2 rounded-circle bg-danger bg-opacity-10 text-danger d-flex align-items-center justify-content-center flex-shrink-0"
                  style="width: 38px; height: 38px"
                >
                  <i class="fa-solid fa-user fs-7"></i>
                </div>
                <div class="min-w-0">
                  <strong class="text-dark d-block text-truncate">{{ u.name }}</strong>
                  <small class="text-muted fs-9 d-block">{{ u.phone }} · {{ u.email }}</small>
                  <span v-if="u.employeeCode" class="badge bg-light text-dark border fs-9 px-1.5 py-0.5">
                    {{ u.employeeCode }}
                  </span>
                </div>
              </div>
            </td>

            <td>
              <span :class="['badge rounded-pill px-2.5 py-1 fs-9 fw-bold', departmentBadgeClass(u.department)]">
                {{ departmentLabel(u.department) }}
              </span>
            </td>

            <td>
              <span class="badge bg-light text-dark border rounded-pill px-2.5 py-1 fs-9">
                <i class="fa-solid fa-clock text-warning me-1"></i>{{ shiftLabel(u.shift) }}
              </span>
            </td>

            <td>
              <span :class="['badge rounded-pill px-2.5 py-1 fs-9 fw-bold', roleBadgeClass(u.role)]">
                {{ roleLabel(u.role) }}
              </span>
            </td>

            <td>
              <strong class="text-danger d-block fs-8">
                {{ u.salary ? u.salary.toLocaleString("vi-VN") + "đ" : "Thỏa thuận" }}
              </strong>
              <small class="text-muted fs-9">
                {{ u.hireDate ? new Date(u.hireDate).toLocaleDateString("vi-VN") : "—" }}
              </small>
            </td>

            <td class="text-center">
              <span
                :class="[
                  'badge rounded-pill px-2.5 py-1 fs-9 fw-bold',
                  u.isActive !== false ? 'bg-success bg-opacity-15 text-success' : 'bg-danger bg-opacity-15 text-danger',
                ]"
              >
                {{ u.isActive !== false ? "Hoạt động" : "Đã khóa" }}
              </span>
            </td>

            <td class="text-center">
              <div class="btn-group btn-group-sm">
                <button
                  @click="$emit('edit', u)"
                  class="btn btn-outline-secondary btn-sm rounded-circle me-1"
                  title="Sửa thông tin nhân sự"
                >
                  <i class="fa-solid fa-pen-to-square"></i>
                </button>
                <button
                  @click="$emit('reset-password', u)"
                  class="btn btn-outline-warning text-dark btn-sm rounded-circle me-1"
                  title="Đặt lại mật khẩu"
                >
                  <i class="fa-solid fa-key"></i>
                </button>
                <button
                  @click="$emit('toggle-active', u)"
                  class="btn btn-light btn-sm rounded-circle me-1"
                  :title="u.isActive !== false ? 'Khóa tài khoản' : 'Kích hoạt tài khoản'"
                >
                  <i :class="u.isActive !== false ? 'fa-solid fa-lock text-secondary' : 'fa-solid fa-lock-open text-success'"></i>
                </button>
                <button @click="$emit('delete', u)" class="btn btn-light btn-sm rounded-circle text-danger" title="Xóa tài khoản">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="meta.totalPages > 1" class="d-flex justify-content-between align-items-center p-3 border-top">
      <small class="text-muted">Trang {{ meta.page }} / {{ meta.totalPages }}</small>
      <div class="d-flex gap-1">
        <button @click="$emit('page', meta.page - 1)" :disabled="meta.page <= 1" class="btn btn-sm btn-light rounded-pill px-3">
          Trước
        </button>
        <button
          @click="$emit('page', meta.page + 1)"
          :disabled="meta.page >= meta.totalPages"
          class="btn btn-sm btn-light rounded-pill px-3"
        >
          Sau
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { departmentBadgeClass, departmentLabel, roleBadgeClass, roleLabel, shiftLabel } from "@/utils/staff";

defineProps({
  users: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  meta: { type: Object, required: true },
});
defineEmits(["edit", "reset-password", "toggle-active", "delete", "page"]);
</script>

<style scoped>
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
</style>
