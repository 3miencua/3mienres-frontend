<template>
  <div v-if="loading" class="t-empty"><span class="spinner-border spinner-border-sm"></span> Đang tải danh sách…</div>

  <div v-else-if="users.length === 0" class="t-empty">
    <i class="fa-solid fa-users-slash"></i>
    <span><b>Không có ai khớp bộ lọc.</b> Thử bỏ bớt điều kiện tìm.</span>
  </div>

  <div v-else class="tw">
    <table class="tbl">
      <thead>
        <tr>
          <th>Nhân viên</th>
          <th>Bộ phận</th>
          <th>Ca làm</th>
          <th>Vai trò</th>
          <th class="r">Lương</th>
          <th>Trạng thái</th>
          <th class="r">Thao tác</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="u in users" :key="u.id">
          <td>
            <div class="cell">
              <span class="av" aria-hidden="true">{{ initial(u.name) }}</span>
              <span class="min-w-0">
                <b class="d-block text-truncate">
                  {{ u.name }} <span v-if="u.employeeCode" class="code-b">{{ u.employeeCode }}</span>
                </b>
                <small class="text-muted d-block text-truncate"
                  >{{ u.phone }}<template v-if="u.email"> · {{ u.email }}</template></small
                >
              </span>
            </div>
          </td>
          <td>
            <span :class="['stat', deptTone(u.department)]">{{ departmentLabel(u.department) }}</span>
          </td>
          <td class="text-nowrap"><i class="fa-regular fa-clock text-muted"></i> {{ shiftLabel(u.shift) }}</td>
          <td>
            <span :class="['stat', roleTone(u.role)]">{{ roleLabel(u.role) }}</span>
          </td>
          <td class="r num">
            <b>{{ u.salary ? u.salary.toLocaleString("vi-VN") + "đ" : "Thỏa thuận" }}</b>
            <small class="d-block text-muted"
              >vào {{ u.hireDate ? new Date(u.hireDate).toLocaleDateString("vi-VN") : "—" }}</small
            >
          </td>
          <td>
            <span :class="['stat', u.isActive !== false ? 'g' : 'r']">{{ u.isActive !== false ? "Đang làm" : "Đã khóa" }}</span>
          </td>
          <td class="r text-nowrap">
            <button type="button" class="ib" title="Sửa thông tin" aria-label="Sửa thông tin" @click="$emit('edit', u)">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button
              type="button"
              class="ib"
              title="Đặt lại mật khẩu"
              aria-label="Đặt lại mật khẩu"
              @click="$emit('reset-password', u)"
            >
              <i class="fa-solid fa-key"></i>
            </button>
            <button
              type="button"
              class="ib"
              :title="u.isActive !== false ? 'Khóa tài khoản' : 'Mở khóa tài khoản'"
              :aria-label="u.isActive !== false ? 'Khóa tài khoản' : 'Mở khóa tài khoản'"
              @click="$emit('toggle-active', u)"
            >
              <i :class="u.isActive !== false ? 'fa-solid fa-lock' : 'fa-solid fa-lock-open'"></i>
            </button>
            <button type="button" class="ib del" title="Xóa tài khoản" aria-label="Xóa tài khoản" @click="$emit('delete', u)">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="meta.totalPages > 1" class="pg">
      <small class="text-muted">Trang {{ meta.page }} / {{ meta.totalPages }}</small>
      <button type="button" class="btn ghost sm" :disabled="meta.page <= 1" @click="$emit('page', meta.page - 1)">Trước</button>
      <button type="button" class="btn ghost sm" :disabled="meta.page >= meta.totalPages" @click="$emit('page', meta.page + 1)">
        Sau
      </button>
    </div>
  </div>
</template>

<script setup>
import { departmentLabel, roleLabel, shiftLabel } from "@/utils/staff";

defineProps({
  users: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  meta: { type: Object, required: true },
});
defineEmits(["edit", "reset-password", "toggle-active", "delete", "page"]);

const initial = (name) => (name || "?").trim().split(" ").pop().charAt(0).toUpperCase();
const roleTone = (r) => ({ admin: "r", manager: "b" })[r] || "";
const deptTone = (d) => ({ KITCHEN: "y", SERVICE: "g", CASHIER: "b", MANAGEMENT: "r" })[d] || "";
</script>
