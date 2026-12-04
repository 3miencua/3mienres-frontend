<template>
  <div class="user-manager-view">
    <header class="adm-h">
      <div>
        <h1>Khách hàng & hội viên</h1>
        <p>Thông tin thực khách, hạng hội viên, tổng chi tiêu và khóa tài khoản khi cần.</p>
      </div>
      <div class="acts">
        <button type="button" class="btn ghost sm" @click="fetchCustomerList">
          <i class="fa-solid fa-rotate" :class="{ 'fa-spin': loading }"></i> Làm mới
        </button>
        <button type="button" class="btn dark sm" @click="exportCustomersExcel">
          <i class="fa-solid fa-download"></i> Xuất Excel
        </button>
      </div>
    </header>

    <div class="kpis">
      <div class="kpi">
        <small><i class="fa-solid fa-user-group"></i> Tổng khách hàng</small>
        <b class="num">{{ customerStats.totalCustomers || meta.total }}</b>
        <span class="d">tài khoản đã đăng ký</span>
      </div>
      <div class="kpi">
        <small><i class="fa-solid fa-user-check"></i> Đang hoạt động</small>
        <b class="num">{{ customerStats.activeCustomers || 0 }}</b>
        <span class="d u">đặt bàn & tích điểm được</span>
      </div>
      <div :class="['kpi', { al: customerStats.lockedCustomers > 0 }]">
        <small><i class="fa-solid fa-user-lock"></i> Đã khóa</small>
        <b class="num">{{ customerStats.lockedCustomers || 0 }}</b>
        <span class="d">không đăng nhập được</span>
      </div>
      <div class="kpi">
        <small><i class="fa-solid fa-coins"></i> Tổng chi tiêu</small>
        <b class="num">{{ (customerStats.totalCustomerSpent || 0).toLocaleString("vi-VN") }}đ</b>
        <span class="d">từ khách hội viên</span>
      </div>
    </div>

    <div class="filters">
      <form class="srch" role="search" @submit.prevent="fetchCustomerList()">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input v-model="filters.search" type="search" aria-label="Tìm khách hàng" placeholder="Tên, email hoặc số điện thoại…" />
      </form>
      <div class="seg" role="group" aria-label="Trạng thái tài khoản">
        <button
          v-for="o in activeOpts"
          :key="o.v"
          type="button"
          :class="{ on: filters.isActive === o.v }"
          :aria-pressed="filters.isActive === o.v"
          @click="setActiveFilter(o.v)"
        >
          {{ o.l }}
        </button>
      </div>
      <span class="ms-auto small text-muted">
        Đang xem <b>{{ customers.length }}</b> / <b>{{ meta.total }}</b> khách
      </span>
    </div>

    <div v-if="loading" class="t-empty"><span class="spinner-border spinner-border-sm"></span> Đang tải danh sách…</div>
    <div v-else-if="customers.length === 0" class="t-empty">
      <i class="fa-solid fa-user-slash"></i>
      <span><b>Không có khách nào khớp bộ lọc.</b> Thử bỏ bớt điều kiện tìm.</span>
    </div>
    <div v-else class="tw">
      <table class="tbl">
        <thead>
          <tr>
            <th>Khách hàng</th>
            <th>Hạng</th>
            <th class="r">Tổng chi tiêu</th>
            <th>Ngày đăng ký</th>
            <th>Trạng thái</th>
            <th class="r">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in customers" :key="c.id">
            <td>
              <div class="cell">
                <span class="av" aria-hidden="true">{{ (c.name || "?").trim().split(" ").pop().charAt(0).toUpperCase() }}</span>
                <span class="min-w-0">
                  <b class="d-block text-truncate">{{ c.name }}</b>
                  <small class="text-muted d-block text-truncate">
                    <a :href="'tel:' + c.phone" class="tel">{{ c.phone }}</a><template v-if="c.email"> · {{ c.email }}</template>
                  </small>
                </span>
              </div>
            </td>
            <td>
              <span v-if="c.rank" class="stat y"><i class="fa-solid fa-crown"></i> {{ c.rank?.name || "Hội viên" }}</span>
              <span v-else class="stat">Thành viên mới</span>
            </td>
            <td class="r num">
              <b>{{ (c.totalSpent || 0).toLocaleString("vi-VN") }}đ</b>
            </td>
            <td class="num">{{ new Date(c.createdAt).toLocaleDateString("vi-VN") }}</td>
            <td>
              <span :class="['stat', c.isActive !== false ? 'g' : 'r']">{{
                c.isActive !== false ? "Đang hoạt động" : "Đã khóa"
              }}</span>
            </td>
            <td class="r text-nowrap">
              <button
                type="button"
                :class="['btn sm', c.isActive !== false ? 'ghost' : 'dark']"
                :title="c.isActive !== false ? 'Khóa tài khoản này' : 'Mở khóa tài khoản'"
                @click="confirmToggleLock(c)"
              >
                <i :class="c.isActive !== false ? 'fa-solid fa-lock' : 'fa-solid fa-lock-open'"></i>
                {{ c.isActive !== false ? "Khóa" : "Mở khóa" }}
              </button>
              <button type="button" class="ib" title="Sửa thông tin" aria-label="Sửa thông tin" @click="openEditCustomerModal(c)">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button
                type="button"
                class="ib del"
                title="Xóa tài khoản"
                aria-label="Xóa tài khoản"
                @click="confirmDeleteCustomer(c)"
              >
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="meta.totalPages > 1" class="pg">
        <small class="text-muted">Trang {{ meta.page }} / {{ meta.totalPages }}</small>
        <button type="button" class="btn ghost sm" :disabled="meta.page <= 1" @click="goPage(meta.page - 1)">Trước</button>
        <button type="button" class="btn ghost sm" :disabled="meta.page >= meta.totalPages" @click="goPage(meta.page + 1)">
          Sau
        </button>
      </div>
    </div>

    <!-- ═══ MODAL CHỈNH SỬA THÔNG TIN & CHI TIÊU KHÁCH HÀNG ═══ -->
    <div v-if="showEditModal" class="modal d-block bg-dark bg-opacity-50" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered" style="max-width: 500px">
        <div class="modal-content rounded-5 p-3 p-md-4 shadow-lg border-0">
          <div class="modal-header border-0 pb-1">
            <h5 class="modal-title fw-bold brand-font text-danger mb-0">Sửa thông tin khách</h5>
            <button @click="showEditModal = false" type="button" class="btn-close" :disabled="modalSaving"></button>
          </div>

          <div class="modal-body py-3">
            <form @submit.prevent="submitEditCustomer">
              <div class="mb-3">
                <label class="form-label small fw-semibold text-dark mb-1">Họ và tên *</label>
                <input v-model="editForm.name" type="text" class="form-control form-control-sm rounded-3" required />
              </div>

              <div class="row g-2 mb-3">
                <div class="col-sm-6">
                  <label class="form-label small fw-semibold text-dark mb-1">Số điện thoại *</label>
                  <input v-model="editForm.phone" type="tel" class="form-control form-control-sm rounded-3" required />
                </div>
                <div class="col-sm-6">
                  <label class="form-label small fw-semibold text-dark mb-1">Tổng chi tiêu (đ)</label>
                  <input
                    v-model.number="editForm.totalSpent"
                    type="number"
                    min="0"
                    step="10000"
                    class="form-control form-control-sm rounded-3"
                  />
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label small fw-semibold text-dark mb-1">Ghi chú chăm sóc khách hàng</label>
                <textarea
                  v-model="editForm.notes"
                  class="form-control form-control-sm rounded-3"
                  rows="2"
                  placeholder="Ghi chú sở thích, khẩu vị hoặc lưu ý đặc biệt..."
                ></textarea>
              </div>

              <div v-if="modalError" class="alert alert-danger small py-2 rounded-3 mb-3">
                <i class="fa-solid fa-circle-exclamation me-1"></i>{{ modalError }}
              </div>

              <div class="d-flex justify-content-end gap-2 pt-2 border-top">
                <button
                  @click="showEditModal = false"
                  type="button"
                  class="btn btn-light rounded-pill px-4 btn-sm"
                  :disabled="modalSaving"
                >
                  Hủy
                </button>
                <button type="submit" class="btn btn-danger rounded-pill px-4 fw-bold btn-sm shadow-sm" :disabled="modalSaving">
                  <span v-if="modalSaving" class="spinner-border spinner-border-sm me-1.5"></span>
                  <i v-else class="fa-solid fa-floppy-disk me-1.5"></i>
                  Lưu Thay Đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══ CONFIRM DIALOG MODAL ═══ -->
    <ConfirmModal
      :show="showConfirmDialog"
      :title="confirmTitle"
      :message="confirmMessage"
      confirm-text="Xác nhận"
      cancel-text="Hủy"
      :confirm-variant="confirmVariant"
      :loading="modalSaving"
      @cancel="showConfirmDialog = false"
      @confirm="executeConfirmedAction"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { users as usersApi, errorMessage } from "@/api";
import { toast } from "../../composables/useToast";
import ConfirmModal from "../../components/common/ConfirmModal.vue";
import { exportToCSV } from "../../utils/excelExporter";

const exportCustomersExcel = () => {
  const columns = [
    { header: "Họ Và Tên", key: "name" },
    { header: "Số Điện Thoại", key: "phone" },
    { header: "Email", key: "email" },
    { header: "Hạng Thành Viên", key: (c) => c.rank?.name || "Mới" },
    { header: "Tổng Chi Tiêu (đ)", key: (c) => c.totalSpent || 0 },
    { header: "Trạng Thái", key: (c) => (c.isActive !== false ? "Hoạt động" : "Đã khóa") },
    { header: "Ngày Đăng Ký", key: (c) => new Date(c.createdAt).toLocaleDateString("vi-VN") },
  ];
  exportToCSV(columns, customers.value, `Danh-Sach-Khach-Hang-${new Date().toISOString().split("T")[0]}.csv`);
  toast.success("Đã xuất danh sách khách hàng ra Excel thành công!");
};

const customers = ref([]);
const loading = ref(false);
const meta = ref({ page: 1, limit: 15, total: 0, totalPages: 0 });
const customerStats = ref({ totalCustomers: 0, activeCustomers: 0, lockedCustomers: 0, totalCustomerSpent: 0 });

const activeOpts = [
  { v: "", l: "Tất cả" },
  { v: "true", l: "Đang hoạt động" },
  { v: "false", l: "Đã khóa" },
];
const setActiveFilter = (v) => {
  filters.isActive = v;
  fetchCustomerList();
};

const filters = reactive({
  search: "",
  isActive: "",
});

// Edit Modal State
const showEditModal = ref(false);
const modalSaving = ref(false);
const modalError = ref("");
const editingCustomer = ref(null);

const editForm = reactive({
  name: "",
  phone: "",
  totalSpent: 0,
  notes: "",
});

// Confirm Dialog State
const showConfirmDialog = ref(false);
const confirmTitle = ref("");
const confirmMessage = ref("");
const confirmVariant = ref("danger");
const pendingAction = ref(null);

const fetchCustomerStats = async () => {
  try {
    customerStats.value = await usersApi.customerStats();
  } catch (err) {
    console.warn("Lỗi lấy thống kê khách hàng:", err);
  }
};

const fetchCustomerList = async (page = 1) => {
  loading.value = true;
  try {
    const params = { page, limit: 15, role: "customer" };
    if (filters.search) params.search = filters.search.trim();
    if (filters.isActive !== "") params.isActive = filters.isActive;

    const res = await usersApi.list(params);
    customers.value = res.items;
    meta.value = { page: 1, limit: 15, total: 0, totalPages: 0, ...res.meta };
  } catch (err) {
    toast.error(errorMessage(err) || "Lỗi tải danh sách khách hàng");
  } finally {
    loading.value = false;
  }
};

const goPage = (p) => {
  if (p < 1 || p > meta.value.totalPages) return;
  fetchCustomerList(p);
};

// ═══ KHÓA / MỞ KHÓA TÀI KHOẢN KHÁCH HÀNG ═══
const confirmToggleLock = (c) => {
  const isLocking = c.isActive !== false;
  confirmTitle.value = isLocking ? "Xác nhận KHÓA tài khoản khách hàng" : "Xác nhận MỞ KHÓA tài khoản khách hàng";
  confirmMessage.value = isLocking
    ? `Bạn có chắc muốn KHÓA tài khoản của thực khách '${c.name}' (${c.phone})? Khách hàng sẽ bị chặn đăng nhập và không thể thực hiện đặt bàn.`
    : `Mở khóa lại tài khoản cho '${c.name}' (${c.phone}) để thực khách tiếp tục đặt bàn và tích điểm?`;
  confirmVariant.value = isLocking ? "danger" : "success";

  pendingAction.value = async () => {
    try {
      await usersApi.update(c.id, { isActive: !isLocking });
      c.isActive = !isLocking;
      toast.success(`Đã ${isLocking ? "KHÓA" : "MỞ KHÓA"} tài khoản '${c.name}' thành công!`);
      await fetchCustomerStats();
    } catch (err) {
      toast.error(errorMessage(err) || "Lỗi cập nhật trạng thái");
    }
  };
  showConfirmDialog.value = true;
};

// ═══ CHỈNH SỬA THÔNG TIN & CHI TIÊU ═══
const openEditCustomerModal = (c) => {
  editingCustomer.value = c;
  modalError.value = "";
  Object.assign(editForm, {
    name: c.name || "",
    phone: c.phone || "",
    totalSpent: c.totalSpent || 0,
    notes: c.notes || "",
  });
  showEditModal.value = true;
};

const submitEditCustomer = async () => {
  if (!editingCustomer.value) return;
  modalError.value = "";
  modalSaving.value = true;
  try {
    await usersApi.update(editingCustomer.value.id, {
      name: editForm.name,
      phone: editForm.phone,
      totalSpent: editForm.totalSpent,
      notes: editForm.notes,
    });
    toast.success("Cập nhật thông tin khách hàng thành công!");
    showEditModal.value = false;
    await Promise.all([fetchCustomerStats(), fetchCustomerList(meta.value.page)]);
  } catch (err) {
    modalError.value = errorMessage(err) || "Lỗi lưu thông tin khách hàng";
  } finally {
    modalSaving.value = false;
  }
};

// ═══ XÓA KHÁCH HÀNG ═══
const confirmDeleteCustomer = (c) => {
  confirmTitle.value = "Xác nhận xóa tài khoản";
  confirmMessage.value = `Bạn có chắc chắn muốn xóa vĩnh viễn tài khoản của khách hàng '${c.name}' (${c.phone})?`;
  confirmVariant.value = "danger";

  pendingAction.value = async () => {
    try {
      await usersApi.remove(c.id);
      toast.success("Đã xóa tài khoản khách hàng");
      await Promise.all([fetchCustomerStats(), fetchCustomerList(meta.value.page)]);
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
  await Promise.all([fetchCustomerStats(), fetchCustomerList(1)]);
});
</script>
