<template>
  <div class="staff-manager-view">
    <header class="adm-h">
      <div>
        <h1>Nhân sự & vai trò</h1>
        <p>Danh sách nhân viên, bộ phận, ca làm và quyền truy cập hệ thống.</p>
      </div>
      <div class="acts">
        <button type="button" class="btn ghost sm" @click="fetchStaffList()">
          <i class="fa-solid fa-rotate" :class="{ 'fa-spin': loading }"></i> Làm mới
        </button>
        <button type="button" class="btn pri sm" @click="openAddStaffModal">
          <i class="fa-solid fa-user-plus"></i> Thêm nhân viên
        </button>
      </div>
    </header>

    <StaffKpiStrip :stats="staffStats" :users="users" />

    <div class="filters">
      <form class="srch" role="search" @submit.prevent="fetchStaffList()">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input v-model="filters.search" type="search" aria-label="Tìm nhân viên" placeholder="Tên, email hoặc SĐT…" />
      </form>
      <BaseSelect
        v-model="filters.role"
        size="sm"
        aria-label="Vai trò"
        :options="[
          { value: '', label: 'Mọi vai trò' },
          { value: 'staff', label: 'Nhân viên' },
          { value: 'manager', label: 'Quản lý' },
          { value: 'admin', label: 'Quản trị viên' },
        ]"
        @change="fetchStaffList()"
      />
      <BaseSelect
        v-model="filters.department"
        size="sm"
        aria-label="Bộ phận"
        :options="[
          { value: '', label: 'Mọi bộ phận' },
          { value: 'MANAGEMENT', label: 'Ban quản lý' },
          { value: 'SERVICE', label: 'Tiếp tân & phục vụ' },
          { value: 'KITCHEN', label: 'Bếp' },
          { value: 'CASHIER', label: 'Thu ngân' },
          { value: 'WAREHOUSE', label: 'Kho nguyên liệu' },
          { value: 'GENERAL', label: 'Chung' },
        ]"
        @change="fetchStaffList()"
      />
      <BaseSelect
        v-model="filters.shift"
        size="sm"
        aria-label="Ca làm"
        :options="[
          { value: '', label: 'Mọi ca' },
          { value: 'MORNING', label: 'Ca sáng (06–14h)' },
          { value: 'AFTERNOON', label: 'Ca chiều (14–22h)' },
          { value: 'EVENING', label: 'Ca tối (18–23h)' },
          { value: 'FULLTIME', label: 'Toàn thời gian' },
        ]"
        @change="fetchStaffList()"
      />
      <span class="ms-auto small text-muted">
        Đang xem <b>{{ users.length }}</b> / <b>{{ meta.total }}</b> người
      </span>
    </div>

    <!-- ═══ 4. BẢNG NHÂN SỰ ═══ -->
    <StaffTable
      :users="users"
      :loading="loading"
      :meta="meta"
      @edit="openEditModal"
      @reset-password="(u) => (resetUser = u)"
      @toggle-active="handleToggleActive"
      @delete="confirmDeleteUser"
      @page="goPage"
    />

    <StaffFormModal
      v-if="formModal"
      :user="formModal.user"
      :next-code="formModal.nextCode"
      @close="formModal = null"
      @saved="onSaved"
    />

    <StaffResetPasswordModal v-if="resetUser" :user="resetUser" @close="resetUser = null" />

    <!-- ═══ CONFIRM MODAL ═══ -->
    <ConfirmModal
      :show="showConfirmDialog"
      :title="confirmTitle"
      :message="confirmMessage"
      confirm-text="Xác nhận"
      cancel-text="Hủy"
      confirm-variant="danger"
      :loading="modalSaving"
      @cancel="showConfirmDialog = false"
      @confirm="executeConfirmedAction"
    />
  </div>
</template>

<script setup>
import BaseSelect from "@/components/common/BaseSelect.vue";
import { ref, reactive, onMounted } from "vue";
import { users as usersApi, errorMessage } from "@/api";
import { toast } from "@/composables/useToast";
import ConfirmModal from "@/components/common/ConfirmModal.vue";
import StaffKpiStrip from "@/components/admin/staff/StaffKpiStrip.vue";
import StaffTable from "@/components/admin/staff/StaffTable.vue";
import StaffFormModal from "@/components/admin/staff/StaffFormModal.vue";
import StaffResetPasswordModal from "@/components/admin/staff/StaffResetPasswordModal.vue";

const users = ref([]);
const loading = ref(false);
const meta = ref({ page: 1, limit: 15, total: 0, totalPages: 0 });
const staffStats = ref({ totalStaff: 0, activeStaff: 0, managers: 0, kitchenStaff: 0, serviceStaff: 0 });

const filters = reactive({
  search: "",
  role: "",
  department: "",
  shift: "",
});

// Modal: formModal = { user, nextCode } (user null = thêm mới); resetUser = nhân sự cần cấp lại mật khẩu
const formModal = ref(null);
const resetUser = ref(null);
const modalSaving = ref(false);

// Confirm Dialog State
const showConfirmDialog = ref(false);
const confirmTitle = ref("");
const confirmMessage = ref("");
const pendingAction = ref(null);

const fetchStaffStats = async () => {
  try {
    staffStats.value = await usersApi.staffStats();
  } catch (err) {
    console.warn("Lỗi lấy thống kê nhân sự:", err);
  }
};

const fetchStaffList = async (page = 1) => {
  loading.value = true;
  try {
    const params = { page, limit: 15 };
    if (filters.search) params.search = filters.search.trim();
    if (filters.role) params.role = filters.role;
    if (filters.department) params.department = filters.department;
    if (filters.shift) params.shift = filters.shift;

    const res = await usersApi.list(params);
    users.value = res.items;
    meta.value = { page: 1, limit: 15, total: 0, totalPages: 0, ...res.meta };
  } catch (err) {
    toast.error(errorMessage(err) || "Lỗi tải danh sách nhân viên");
  } finally {
    loading.value = false;
  }
};

const goPage = (p) => {
  if (p < 1 || p > meta.value.totalPages) return;
  fetchStaffList(p);
};

// ═══ THÊM / SỬA NHÂN SỰ ═══
const openAddStaffModal = () => {
  formModal.value = { user: null, nextCode: `NV-${String(users.value.length + 1).padStart(3, "0")}` };
};

const openEditModal = (u) => {
  formModal.value = { user: u, nextCode: "" };
};

const onSaved = async () => {
  formModal.value = null;
  await Promise.all([fetchStaffStats(), fetchStaffList(meta.value.page)]);
};

// ═══ KHÓA / MỞ KHÓA & XÓA ═══
const handleToggleActive = async (u) => {
  const newActive = u.isActive === false;
  try {
    await usersApi.update(u.id, { isActive: newActive });
    u.isActive = newActive;
    toast.success(`Đã ${newActive ? "MỞ KHÓA" : "KHÓA"} tài khoản của ${u.name}`);
    await fetchStaffStats();
  } catch (err) {
    toast.error(errorMessage(err) || "Lỗi cập nhật trạng thái");
  }
};

const confirmDeleteUser = (u) => {
  confirmTitle.value = "Xác nhận xóa nhân sự";
  confirmMessage.value = `Bạn có chắc chắn muốn xóa tài khoản nhân sự '${u.name}' (${u.email})?`;
  pendingAction.value = async () => {
    try {
      await usersApi.remove(u.id);
      toast.success("Đã xóa tài khoản nhân sự thành công");
      await Promise.all([fetchStaffStats(), fetchStaffList(meta.value.page)]);
    } catch (err) {
      toast.error(errorMessage(err) || "Lỗi xóa tài khoản");
    }
  };
  showConfirmDialog.value = true;
};

const executeConfirmedAction = async () => {
  if (pendingAction.value) {
    modalSaving.value = true;
    try {
      await pendingAction.value();
    } finally {
      modalSaving.value = false;
      pendingAction.value = null;
      showConfirmDialog.value = false;
    }
  }
};

onMounted(async () => {
  await Promise.all([fetchStaffStats(), fetchStaffList(1)]);
});
</script>
