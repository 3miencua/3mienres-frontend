<template>
  <div class="menu-manager-view">
    <header class="adm-h">
      <div>
        <h1>Món ăn</h1>
        <p>Thực đơn ba miền: giá bán, ảnh món, danh mục và bật tắt khi hết hàng.</p>
      </div>
      <div class="acts">
        <button type="button" class="btn ghost sm" @click="showCategoryModal = true">
          <i class="fa-solid fa-layer-group"></i> Danh mục
        </button>
        <button type="button" class="btn ghost sm" @click="exportMenuExcel">
          <i class="fa-solid fa-download"></i> Xuất Excel
        </button>
        <button type="button" class="btn pri sm" @click="showAddModal = true"><i class="fa-solid fa-plus"></i> Thêm món</button>
      </div>
    </header>

    <div class="filters">
      <div class="srch" role="search">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input v-model="search" type="search" aria-label="Tìm món" placeholder="Tìm món ăn…" @input="currentPage = 1" />
      </div>
      <div class="fchips mb-0" role="group" aria-label="Lọc theo miền">
        <button
          v-for="reg in regionTabs"
          :key="reg.key"
          type="button"
          :aria-pressed="selectedRegion === reg.key"
          @click="selectRegion(reg.key)"
        >
          {{ reg.label }} <span>{{ getRegionCount(reg.key) }}</span>
        </button>
      </div>
      <button type="button" class="ib ms-auto" title="Làm mới" aria-label="Làm mới" @click="loadData">
        <i class="fa-solid fa-rotate" :class="{ 'fa-spin': loading }"></i>
      </button>
    </div>

    <div v-if="loading" class="t-empty"><span class="spinner-border spinner-border-sm"></span> Đang tải thực đơn…</div>

    <div v-else-if="paginatedDishList.length === 0" class="t-empty">
      <i class="fa-solid fa-bowl-food"></i>
      <span><b>Không có món nào khớp bộ lọc.</b> Thử từ khóa khác hoặc chọn "Tất cả".</span>
    </div>

    <div v-else class="tw">
      <table class="tbl">
        <thead>
          <tr>
            <th>Món</th>
            <th>Miền</th>
            <th class="r">Giá bán</th>
            <th>Trạng thái</th>
            <th class="r">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="dish in paginatedDishList" :key="dish.id">
            <td>
              <div class="cell">
                <img
                  :src="getImageUrl(dish.image)"
                  :alt="dish.name"
                  class="dimg"
                  width="48"
                  height="48"
                  loading="lazy"
                  onerror="this.src = '/placeholders/dish.svg'"
                />
                <span class="min-w-0">
                  <b class="d-block text-truncate">{{ dish.name }}</b>
                  <small class="text-muted">{{ dish.category?.name || dish.category || "Món chính" }}</small>
                </span>
              </div>
            </td>
            <td>
              <span :class="['stat', dish.region === 'Bắc' ? 'r' : dish.region === 'Trung' ? 'y' : 'g']"
                >Miền {{ dish.region || "Nam" }}</span
              >
            </td>
            <td class="r num">
              <b>{{ (dish.price || 0).toLocaleString("vi-VN") }}đ</b>
            </td>
            <td>
              <button
                type="button"
                :class="['tog', { on: dish.availability !== false }]"
                role="switch"
                :aria-checked="dish.availability !== false"
                :aria-label="`${dish.name}: ${dish.availability !== false ? 'đang bán' : 'hết hàng'}`"
                :title="dish.availability !== false ? 'Đang bán, bấm để báo hết' : 'Hết hàng, bấm để mở bán lại'"
                @click="toggleAvailability(dish)"
              ></button>
              <small class="ms-2 text-muted">{{ dish.availability !== false ? "Đang bán" : "Hết hàng" }}</small>
            </td>
            <td class="r text-nowrap">
              <button type="button" class="ib" title="Đổi ảnh món" aria-label="Đổi ảnh món" @click="openUploadModal(dish)">
                <i class="fa-solid fa-image"></i>
              </button>
              <button type="button" class="ib" title="Sửa món" aria-label="Sửa món" @click="openEditModal(dish)">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="ib del" title="Xóa món" aria-label="Xóa món" @click="openDeleteConfirm(dish)">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="pg">
        <small class="text-muted">
          {{ (currentPage - 1) * pageSize + 1 }}–{{ Math.min(currentPage * pageSize, filteredDishList.length) }} trên
          {{ filteredDishList.length }} món
        </small>
        <BaseSelect
          v-model="pageSize"
          size="sm"
          aria-label="Số món mỗi trang"
          :options="[
            { value: 8, label: '8 / trang' },
            { value: 10, label: '10 / trang' },
            { value: 15, label: '15 / trang' },
            { value: 20, label: '20 / trang' },
          ]"
          @change="currentPage = 1"
        />
        <button type="button" class="ib" :disabled="currentPage === 1" aria-label="Trang trước" @click="currentPage--">
          <i class="fa-solid fa-chevron-left"></i>
        </button>
        <button
          v-for="p in visiblePages"
          :key="p"
          type="button"
          :class="['ib', { on: p === currentPage }]"
          :aria-current="p === currentPage ? 'page' : undefined"
          @click="currentPage = p"
        >
          {{ p }}
        </button>
        <button type="button" class="ib" :disabled="currentPage === totalPages" aria-label="Trang sau" @click="currentPage++">
          <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>
    </div>

    <!-- Modals -->
    <AddDishModal
      v-if="showAddModal"
      :categories="menuStore.categories"
      :error="modalError"
      @close="showAddModal = false"
      @submit="handleAddDish"
    />

    <EditDishModal
      v-if="showEditModal && selectedDish"
      :dish="selectedDish"
      :categories="menuStore.categories"
      :error="modalError"
      @close="showEditModal = false"
      @submit="handleEditDish"
    />

    <UploadDishImageModal
      v-if="showUploadModal"
      :dish="selectedDish"
      @close="showUploadModal = false"
      @uploaded="handleDishUploaded"
    />

    <CategoryModal
      v-if="showCategoryModal"
      :categories="menuStore.categories"
      @close="showCategoryModal = false"
      @add="handleAddCategory"
      @delete="handleDeleteCategory"
    />

    <!-- Modal Xác Nhận Xóa Món Ăn -->
    <ConfirmModal
      :show="showDeleteConfirm"
      title="Xóa món này?"
      :message="`Bạn có chắc chắn muốn xóa món '${deleteTargetDish?.name}'? Lưu ý: Món ăn đã từng có trong đơn hàng hoặc đặt bàn sẽ không thể xóa để bảo đảm lịch sử kế toán.`"
      confirm-text="Xóa Vĩnh Viễn"
      cancel-text="Giữ Lại"
      confirm-variant="danger"
      icon="fa-solid fa-trash-can"
      :loading="deleteLoading"
      @cancel="showDeleteConfirm = false"
      @confirm="executeDeleteDish"
    />
  </div>
</template>

<script setup>
import BaseSelect from "@/components/common/BaseSelect.vue";
import { ref, computed, onMounted } from "vue";
import { useMenuStore } from "../../stores/menuStore";
import { menu as menuApi, errorMessage } from "@/api";
import { toast } from "../../composables/useToast";
import { exportToCSV } from "../../utils/excelExporter";
import { getImageUrl } from "../../utils/imageHelper";

import AddDishModal from "../../components/admin/menu/AddDishModal.vue";
import EditDishModal from "../../components/admin/menu/EditDishModal.vue";
import UploadDishImageModal from "../../components/admin/menu/UploadDishImageModal.vue";
import CategoryModal from "../../components/admin/menu/CategoryModal.vue";
import ConfirmModal from "../../components/common/ConfirmModal.vue";

const menuStore = useMenuStore();
const dishList = ref([]);
const loading = ref(false);
const search = ref("");
const selectedRegion = ref("ALL");
const currentPage = ref(1);
const pageSize = ref(10);

const showAddModal = ref(false);
const showEditModal = ref(false);
const showUploadModal = ref(false);
const showCategoryModal = ref(false);
const showDeleteConfirm = ref(false);
const deleteTargetDish = ref(null);
const deleteLoading = ref(false);
const selectedDish = ref(null);
const modalError = ref("");

const regionTabs = [
  { key: "ALL", label: "Tất cả", icon: "fa-solid fa-earth-asia" },
  { key: "Bắc", label: "Miền Bắc", icon: "fa-solid fa-bowl-rice" },
  { key: "Trung", label: "Miền Trung", icon: "fa-solid fa-pepper-hot" },
  { key: "Nam", label: "Miền Nam", icon: "fa-solid fa-water" },
];

const selectRegion = (regionKey) => {
  selectedRegion.value = regionKey;
  currentPage.value = 1;
};

const getRegionCount = (regionKey) => {
  if (regionKey === "ALL") return dishList.value.length;
  return dishList.value.filter((d) => d.region === regionKey).length;
};

const filteredDishList = computed(() => {
  let list = dishList.value;

  // Filter by Region
  if (selectedRegion.value !== "ALL") {
    list = list.filter((d) => d.region === selectedRegion.value);
  }

  // Filter by Search keyword
  if (search.value.trim()) {
    const q = search.value.trim().toLowerCase();
    list = list.filter(
      (d) => d.name.toLowerCase().includes(q) || (d.category?.name || d.category || "").toLowerCase().includes(q),
    );
  }

  return list;
});

const totalPages = computed(() => {
  return Math.ceil(filteredDishList.value.length / pageSize.value) || 1;
});

const paginatedDishList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredDishList.value.slice(start, start + pageSize.value);
});

const visiblePages = computed(() => {
  const pages = [];
  const total = totalPages.value;
  const cur = currentPage.value;

  if (total <= 5) {
    for (let i = 1; i <= total; i++) pages.push(i);
  } else {
    let start = Math.max(1, cur - 2);
    let end = Math.min(total, start + 4);
    if (end - start < 4) {
      start = Math.max(1, end - 4);
    }
    for (let i = start; i <= end; i++) pages.push(i);
  }
  return pages;
});

const loadData = async () => {
  loading.value = true;
  try {
    await Promise.all([menuStore.fetchDishes({ limit: 100 }), menuStore.fetchCategories()]);
    dishList.value = menuStore.dishes;
  } finally {
    loading.value = false;
  }
};

const exportMenuExcel = () => {
  const columns = [
    { header: "Tên Món Ăn", key: "name" },
    { header: "Danh Mục", key: (d) => d.category?.name || d.category || "" },
    { header: "Vùng Miền", key: "region" },
    { header: "Giá Bán (đ)", key: "price" },
    { header: "Trạng Thái", key: (d) => (d.availability !== false ? "Còn hàng" : "Hết hàng") },
  ];
  exportToCSV(columns, filteredDishList.value, `Thuc-Don-${new Date().toISOString().split("T")[0]}.csv`);
  toast.success("Đã xuất file thực đơn thành công!");
};

const openUploadModal = (dish) => {
  selectedDish.value = dish;
  showUploadModal.value = true;
};

const openEditModal = (dish) => {
  selectedDish.value = dish;
  modalError.value = "";
  showEditModal.value = true;
};

const handleEditDish = async (form) => {
  modalError.value = "";
  try {
    await menuStore.updateDish(selectedDish.value.id, form);
    toast.success("Cập nhật thông tin món ăn thành công!");
    showEditModal.value = false;
    await loadData();
  } catch (err) {
    modalError.value = err.message;
  }
};

const openDeleteConfirm = (dish) => {
  deleteTargetDish.value = dish;
  showDeleteConfirm.value = true;
};

const executeDeleteDish = async () => {
  if (!deleteTargetDish.value) return;
  deleteLoading.value = true;
  try {
    const res = await menuStore.deleteDish(deleteTargetDish.value.id);
    toast.success(res.message || `Đã xóa món ${deleteTargetDish.value.name} thành công!`);
    showDeleteConfirm.value = false;
    deleteTargetDish.value = null;
    await loadData();
  } catch (err) {
    toast.error("Không thể xóa: " + err.message);
  } finally {
    deleteLoading.value = false;
  }
};

const toggleAvailability = async (dish) => {
  try {
    await menuStore.toggleAvailability(dish.id);
    dish.availability = !dish.availability;
    toast.success(`Đã cập nhật trạng thái món ${dish.name}`);
  } catch (err) {
    toast.error("Lỗi cập nhật trạng thái: " + err.message);
  }
};

const handleAddDish = async (form) => {
  modalError.value = "";
  try {
    await menuStore.createDish(form);
    toast.success("Thêm món ăn mới thành công!");
    showAddModal.value = false;
    await loadData();
  } catch (err) {
    modalError.value = err.message;
  }
};

const handleAddCategory = async (name) => {
  try {
    await menuApi.createCategory({ name });
    toast.success(`Đã thêm danh mục '${name}' thành công!`);
    await menuStore.fetchCategories();
  } catch (err) {
    toast.error(errorMessage(err) || err.message || "Không thể tạo danh mục");
  }
};

const handleDeleteCategory = async (cat) => {
  try {
    await menuApi.removeCategory(cat.id);
    toast.success(`Đã xóa danh mục '${cat.name}'`);
    await menuStore.fetchCategories();
  } catch (err) {
    toast.error(errorMessage(err) || err.message || "Không thể xóa danh mục");
  }
};

const handleDishUploaded = async () => {
  toast.success("Tải ảnh món ăn thành công!");
  showUploadModal.value = false;
  await loadData();
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.dimg {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  object-fit: cover;
  background: var(--do);
  flex: none;
}
.psz {
  width: auto;
  border-radius: 20px;
}
</style>
