<template>
  <div class="staff-manager-view">
    <!-- ═══ 1. HEADER ═══ -->
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
      <div>
        <h4 class="fw-bold brand-font text-dark mb-1">
          <i class="fa-solid fa-users-gear text-danger me-2"></i>Quản Lý Nhân Sự & Phân Quyền
        </h4>
        <p class="text-secondary small mb-0">
          Quản lý danh sách nhân viên, phân công bộ phận, ca làm việc và cấp quyền truy cập hệ thống.
        </p>
      </div>

      <div class="d-flex gap-2">
        <button @click="openAddStaffModal" class="btn btn-danger btn-sm rounded-pill px-3 fw-bold shadow-sm">
          <i class="fa-solid fa-user-plus me-1"></i> Thêm Nhân Sự Mới
        </button>
        <button @click="fetchStaffList" class="btn btn-outline-secondary btn-sm rounded-pill px-3">
          <i class="fa-solid fa-rotate me-1" :class="{ 'fa-spin': loading }"></i> Làm mới
        </button>
      </div>
    </div>

    <!-- ═══ 2. KPI ═══ -->
    <StaffKpiStrip :stats="staffStats" :users="users" />

    <!-- ═══ 3. FILTER BAR ═══ -->
    <div class="card border-0 rounded-4 shadow-2xs p-3 bg-white mb-3">
      <div class="row g-2 align-items-center">
        <div class="col-md-3">
          <div class="input-group input-group-sm">
            <span class="input-group-text bg-light border-0"><i class="fa-solid fa-magnifying-glass text-muted"></i></span>
            <input
              v-model="filters.search"
              @keyup.enter="fetchStaffList"
              type="text"
              class="form-control bg-light border-0"
              placeholder="Tìm theo tên, email, sđt..."
            />
          </div>
        </div>

        <div class="col-md-2">
          <select v-model="filters.role" @change="fetchStaffList" class="form-select form-select-sm rounded-3">
            <option value="">-- Tất cả vai trò --</option>
            <option value="staff">Nhân viên (Staff)</option>
            <option value="manager">Quản lý (Manager)</option>
            <option value="admin">Quản trị viên (Admin)</option>
          </select>
        </div>

        <div class="col-md-2">
          <select v-model="filters.department" @change="fetchStaffList" class="form-select form-select-sm rounded-3">
            <option value="">-- Tất cả bộ phận --</option>
            <option value="MANAGEMENT">Ban Quản Lý</option>
            <option value="SERVICE">Tiếp Tân & Phục Vụ</option>
            <option value="KITCHEN">Nhà Bếp (Kitchen)</option>
            <option value="CASHIER">Thu Ngân</option>
            <option value="WAREHOUSE">Thủ Kho Nguyên Liệu</option>
            <option value="GENERAL">Chung / Toàn diện</option>
          </select>
        </div>

        <div class="col-md-2">
          <select v-model="filters.shift" @change="fetchStaffList" class="form-select form-select-sm rounded-3">
            <option value="">-- Tất cả ca làm --</option>
            <option value="MORNING">Ca Sáng (06h - 14h)</option>
            <option value="AFTERNOON">Ca Chiều (14h - 22h)</option>
            <option value="EVENING">Ca Tối (18h - 23h)</option>
            <option value="FULLTIME">Toàn thời gian (Full-time)</option>
          </select>
        </div>

        <div class="col-md-3 text-md-end">
          <span class="text-muted small">
            Hiển thị <strong>{{ users.length }}</strong> / <strong>{{ meta.total }}</strong> nhân sự
          </span>
        </div>
      </div>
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

<style scoped>
.shadow-2xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
</style>
