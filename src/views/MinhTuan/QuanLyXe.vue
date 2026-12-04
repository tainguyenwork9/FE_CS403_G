<template>
  <div class="container py-4 py-lg-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
      <div>
        <p class="text-primary fw-semibold mb-1">VẬN HÀNH ĐỘI XE</p>
        <h1 class="h2 fw-bold mb-1">Quản lý xe</h1>
        <p class="text-secondary mb-0">
          Thêm mới, cập nhật thông tin, điều chỉnh trạng thái sẵn sàng/bảo trì và theo dõi hiệu suất khai thác đội xe.
        </p>
      </div>
      <div class="d-flex gap-2">
        <button type="button" class="btn btn-outline-primary shadow-sm" :disabled="isLoading" v-on:click="getXe()">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="bi bi-arrow-clockwise me-2"></i>
          Làm mới
        </button>
        <button type="button" class="btn btn-primary fw-semibold shadow-sm" v-on:click="moModalThemXe()">
          <i class="bi bi-plus-lg me-1"></i>Thêm xe mới
        </button>
      </div>
    </div>

    <!-- 4 Thẻ thống kê trạng thái đội xe -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Tổng đội xe</span>
          <strong class="fs-2 fw-bold text-dark">{{ summary.total }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Sẵn sàng cho thuê</span>
          <strong class="fs-2 fw-bold text-success">{{ summary.san_sang }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đang cho thuê</span>
          <strong class="fs-2 fw-bold text-info">{{ summary.dang_thue }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đang bảo trì</span>
          <strong class="fs-2 fw-bold text-warning">{{ summary.bao_tri }}</strong>
        </div>
      </div>
    </div>

    <!-- Thông báo chung -->
    <div
      v-if="toastMessage"
      class="alert rounded-4 mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 shadow-sm"
      :class="toastAlertClass"
      role="alert"
    >
      <div>
        <i :class="toastType === 'success' ? 'bi bi-check-circle me-2' : 'bi bi-exclamation-triangle me-2'"></i>
        <span>{{ toastMessage }}</span>
      </div>
      <div class="d-flex align-items-center gap-2">
        <button
          v-if="suggestedMaintenanceVehicle"
          type="button"
          class="btn btn-sm btn-warning fw-semibold text-nowrap"
          :disabled="isSubmitting"
          v-on:click="changeStatus(suggestedMaintenanceVehicle, 'bao_tri')"
        >
          <i class="bi bi-tools me-1"></i>Chuyển sang Bảo trì ngay
        </button>
        <button type="button" class="btn-close" v-on:click="dongThongBao()"></button>
      </div>
    </div>

    <!-- Bảng danh sách đội xe -->
    <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4">
      <div class="card-header bg-white py-3">
        <form class="row g-3 align-items-center" v-on:submit.prevent="getXe()">
          <div class="col-12 col-lg-4">
            <div class="input-group">
              <span class="input-group-text bg-light"><i class="bi bi-search text-secondary"></i></span>
              <input
                v-model="tuKhoa"
                type="search"
                class="form-control"
                placeholder="Tìm tên xe, biển số, hãng xe..."
              />
              <button type="submit" class="btn btn-primary" :disabled="isLoading">Tìm</button>
            </div>
          </div>
          <div class="col-12 col-sm-6 col-lg-3">
            <select v-model="boLocLoaiXe" class="form-select" v-on:change="getXe()">
              <option value="">Tất cả loại xe</option>
              <option v-for="loai in danhSachLoaiXe" :key="loai" :value="loai">{{ loai }}</option>
            </select>
          </div>
          <div class="col-12 col-sm-6 col-lg-5">
            <div class="d-flex flex-wrap justify-content-lg-end gap-2">
              <button
                v-for="tab in cacTabTinhTrang"
                :key="tab.value"
                type="button"
                class="btn btn-sm rounded-pill px-3"
                :class="boLocTinhTrang === tab.value ? 'btn-primary fw-semibold' : 'btn-outline-secondary'"
                v-on:click="chonBoLocTinhTrang(tab.value)"
              >
                {{ tab.label }}
              </button>
            </div>
          </div>
        </form>
      </div>

      <div class="card-body">
        <div v-if="isLoading" class="text-center py-5">
          <span class="spinner-border text-primary mb-2"></span>
          <p class="text-secondary mb-0">Đang tải danh sách đội xe...</p>
        </div>

        <div v-else-if="listXe.length" class="table-responsive">
          <table class="table table-bordered table-striped table-hover align-middle mb-0">
            <thead class="text-center text-nowrap table-light">
              <tr>
                <th>Mã xe</th>
                <th>Hình ảnh</th>
                <th>Thông tin xe</th>
                <th>Biển số &amp; Chi tiết</th>
                <th>Giá thuê / ngày</th>
                <th>Khai thác</th>
                <th>Tình trạng</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="value in listXe" :key="value.maXe">
                <td class="text-center fw-bold text-primary text-nowrap">{{ value.maXe }}</td>
                <td class="text-center" style="width: 100px;">
                  <img
                    v-if="value.hinhAnh"
                    :src="value.hinhAnh"
                    :alt="value.tenXe"
                    class="rounded border bg-light p-1"
                    style="width: 84px; height: 60px; object-fit: contain;"
                  />
                  <div
                    v-else
                    class="rounded border bg-light d-inline-flex align-items-center justify-content-center text-secondary"
                    style="width: 84px; height: 60px;"
                  >
                    <i class="bi bi-bicycle fs-4"></i>
                  </div>
                </td>
                <td>
                  <div class="fw-bold text-dark">{{ value.tenXe }}</div>
                  <div class="small text-secondary">{{ value.hangXe }} · {{ value.loaiXe }}</div>
                </td>
                <td class="small">
                  <div class="fw-semibold font-monospace">{{ value.bienSo }}</div>
                  <div class="text-secondary">Màu: {{ value.mauSac }} · SX: {{ value.namSanXuat }}</div>
                </td>
                <td class="text-end text-nowrap">
                  <strong class="text-primary">{{ dinhDangTien(value.giaThue) }}đ</strong>
                </td>
                <td class="text-center small text-nowrap">
                  <div>Hoàn thành: <strong>{{ value.tong_luot_thue || 0 }}</strong></div>
                  <div v-if="value.so_don_dang_hoat_dong > 0" class="text-info fw-semibold">
                    Đơn mở: {{ value.so_don_dang_hoat_dong }}
                  </div>
                </td>
                <td class="text-center text-nowrap">
                  <span class="badge rounded-pill px-3 py-2" :class="layBadgeTinhTrang(value.tinhTrang)">
                    {{ value.tinhTrang_label || dinhDangTinhTrang(value.tinhTrang) }}
                  </span>
                </td>
                <td class="text-center text-nowrap">
                  <button
                    v-if="value.tinhTrang === 'san_sang'"
                    type="button"
                    class="btn btn-outline-warning btn-sm me-1 shadow-sm"
                    title="Chuyển sang Bảo trì"
                    :disabled="isSubmitting"
                    v-on:click="changeStatus(value, 'bao_tri')"
                  >
                    <i class="bi bi-tools"></i>
                  </button>
                  <button
                    v-else-if="value.tinhTrang === 'bao_tri'"
                    type="button"
                    class="btn btn-outline-success btn-sm me-1 shadow-sm"
                    title="Chuyển về Sẵn sàng"
                    :disabled="isSubmitting"
                    v-on:click="changeStatus(value, 'san_sang')"
                  >
                    <i class="bi bi-check-circle"></i>
                  </button>
                  <button
                    v-else
                    type="button"
                    class="btn btn-outline-secondary btn-sm me-1"
                    title="Trạng thái Đang thuê được hệ thống tự đồng bộ theo đơn thuê"
                    disabled
                  >
                    <i class="bi bi-lock"></i>
                  </button>

                  <button
                    type="button"
                    class="btn btn-warning btn-sm me-1 shadow-sm"
                    title="Cập nhật thông tin xe"
                    v-on:click="moModalSuaXe(value)"
                  >
                    <i class="bi bi-pencil-square"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-danger btn-sm shadow-sm"
                    title="Xóa xe"
                    v-on:click="moModalXoaXe(value)"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="text-center py-5 text-secondary">
          <i class="bi bi-bicycle fs-1 d-block mb-2"></i>
          Không tìm thấy xe nào phù hợp với bộ lọc hiện tại.
        </div>
      </div>
    </div>

    <!-- Modal Thêm Xe Mới -->
    <div ref="addModalEl" class="modal fade" id="addVehicleModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">
              <i class="bi bi-plus-circle text-primary me-2"></i>Thêm xe mới vào hệ thống
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <form v-on:submit.prevent="themXe()">
            <div class="modal-body">
              <div v-if="modalError" class="alert alert-danger small rounded-3">{{ modalError }}</div>

              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Tên xe <span class="text-danger">*</span></label>
                  <input v-model="them_xe.tenXe" type="text" class="form-control" placeholder="VD: Honda Air Blade 160" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Hãng xe <span class="text-danger">*</span></label>
                  <input v-model="them_xe.hangXe" type="text" class="form-control" placeholder="VD: Honda, Yamaha, VinFast..." required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label fw-bold small">Biển số <span class="text-danger">*</span></label>
                  <input v-model="them_xe.bienSo" type="text" class="form-control text-uppercase" placeholder="VD: 43C1-999.99" required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label fw-bold small">Loại xe <span class="text-danger">*</span></label>
                  <select v-model="them_xe.loaiXe" class="form-select" required>
                    <option value="Tay ga">Tay ga</option>
                    <option value="Xe số">Xe số</option>
                    <option value="Côn tay">Côn tay</option>
                    <option value="Xe điện">Xe điện</option>
                  </select>
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label fw-bold small">Màu sắc <span class="text-danger">*</span></label>
                  <input v-model="them_xe.mauSac" type="text" class="form-control" placeholder="VD: Đen nhám" required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label fw-bold small">Năm sản xuất <span class="text-danger">*</span></label>
                  <input v-model.number="them_xe.namSanXuat" type="number" class="form-control" min="1990" :max="namToiDa" required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label fw-bold small">Giá thuê / ngày (VNĐ) <span class="text-danger">*</span></label>
                  <input v-model.number="them_xe.giaThue" type="number" class="form-control" min="1000" step="1000" required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label fw-bold small">Tình trạng ban đầu</label>
                  <select v-model="them_xe.tinhTrang" class="form-select">
                    <option value="san_sang">Sẵn sàng (san_sang)</option>
                    <option value="bao_tri">Bảo trì (bao_tri)</option>
                  </select>
                </div>

                <div class="col-12">
                  <label class="form-label fw-bold small">Tải ảnh xe lên (tối đa 4MB)</label>
                  <input ref="addFileInput" type="file" class="form-control" accept="image/*" v-on:change="onChonFileThem" />
                  <div class="form-text">Hoặc nhập đường dẫn URL ảnh bên dưới nếu không tải file.</div>
                </div>
                <div class="col-12">
                  <label class="form-label fw-bold small">URL hình ảnh (tùy chọn)</label>
                  <input v-model="them_xe.hinhAnh" type="text" class="form-control" placeholder="https://..." />
                </div>
                <div v-if="addPreviewUrl || them_xe.hinhAnh" class="col-12">
                  <div class="border rounded-3 p-2 bg-light text-center">
                    <img
                      :src="addPreviewUrl || them_xe.hinhAnh"
                      alt="Xem trước ảnh xe"
                      class="img-fluid rounded"
                      style="max-height: 180px; object-fit: contain;"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Hủy</button>
              <button type="submit" class="btn btn-primary px-4 shadow-sm" :disabled="isSubmitting">
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                Lưu xe mới
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Cập Nhật Xe -->
    <div ref="editModalEl" class="modal fade" id="editVehicleModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">
              <i class="bi bi-pencil-square text-warning me-2"></i>Cập nhật xe {{ edit_xe.maXe }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <form v-on:submit.prevent="editXe()">
            <div class="modal-body">
              <div v-if="modalError" class="alert alert-danger small rounded-3">{{ modalError }}</div>

              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Tên xe <span class="text-danger">*</span></label>
                  <input v-model="edit_xe.tenXe" type="text" class="form-control" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Hãng xe <span class="text-danger">*</span></label>
                  <input v-model="edit_xe.hangXe" type="text" class="form-control" required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label fw-bold small">Biển số <span class="text-danger">*</span></label>
                  <input v-model="edit_xe.bienSo" type="text" class="form-control text-uppercase" required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label fw-bold small">Loại xe <span class="text-danger">*</span></label>
                  <input v-model="edit_xe.loaiXe" type="text" class="form-control" list="loaiXeSuggestions" required />
                  <datalist id="loaiXeSuggestions">
                    <option value="Tay ga" />
                    <option value="Xe số" />
                    <option value="Côn tay" />
                    <option value="Xe điện" />
                  </datalist>
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label fw-bold small">Màu sắc <span class="text-danger">*</span></label>
                  <input v-model="edit_xe.mauSac" type="text" class="form-control" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Năm sản xuất <span class="text-danger">*</span></label>
                  <input v-model.number="edit_xe.namSanXuat" type="number" class="form-control" min="1990" :max="namToiDa" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Giá thuê / ngày (VNĐ) <span class="text-danger">*</span></label>
                  <input v-model.number="edit_xe.giaThue" type="number" class="form-control" min="1000" step="1000" required />
                </div>

                <div class="col-12">
                  <label class="form-label fw-bold small">Tải ảnh mới lên (tùy chọn, tối đa 4MB)</label>
                  <input ref="editFileInput" type="file" class="form-control" accept="image/*" v-on:change="onChonFileSua" />
                </div>
                <div class="col-12">
                  <label class="form-label fw-bold small">URL hình ảnh</label>
                  <input v-model="edit_xe.hinhAnh" type="text" class="form-control" placeholder="https://..." />
                </div>
                <div v-if="editPreviewUrl || edit_xe.hinhAnh" class="col-12">
                  <div class="border rounded-3 p-2 bg-light text-center">
                    <img
                      :src="editPreviewUrl || edit_xe.hinhAnh"
                      alt="Xem trước ảnh xe"
                      class="img-fluid rounded"
                      style="max-height: 180px; object-fit: contain;"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Hủy</button>
              <button type="submit" class="btn btn-primary px-4 shadow-sm" :disabled="isSubmitting">
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                Cập nhật xe
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Xác Nhận Xóa Xe -->
    <div ref="deleteModalEl" class="modal fade" id="deleteVehicleModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-danger text-white">
            <h5 class="modal-title text-white fw-bold">Xác nhận xóa xe</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body text-center py-4">
            <i class="bi bi-exclamation-triangle-fill text-warning d-block mb-3" style="font-size: 2.75rem;"></i>
            <h5 class="fw-bold">Bạn có chắc chắn muốn xóa xe {{ xoa_xe.tenXe }}?</h5>
            <p class="text-secondary small mb-2">
              Mã xe: <strong>{{ xoa_xe.maXe }}</strong> · Biển số: <strong>{{ xoa_xe.bienSo }}</strong>
            </p>
            <p class="text-muted small mb-0">
              Lưu ý: Hệ thống sẽ chặn xóa nếu xe đã từng phát sinh đơn thuê nhằm bảo toàn lịch sử đơn và doanh thu.
            </p>
          </div>
          <div class="modal-footer justify-content-center">
            <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Hủy</button>
            <button type="button" class="btn btn-danger px-4 shadow-sm" :disabled="isSubmitting" v-on:click="xoaXe()">
              <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
              Xác nhận xóa
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { Modal } from 'bootstrap'

const API_BASE = 'http://127.0.0.1:8000/api'

function taoFormThemXe() {
  return {
    tenXe: '',
    hangXe: '',
    bienSo: '',
    mauSac: '',
    namSanXuat: new Date().getFullYear(),
    giaThue: 150000,
    loaiXe: 'Tay ga',
    tinhTrang: 'san_sang',
    hinhAnh: ''
  }
}

export default {
  data() {
    return {
      listXe: [],
      summary: {
        total: 0,
        san_sang: 0,
        dang_thue: 0,
        bao_tri: 0
      },
      tuKhoa: '',
      boLocLoaiXe: '',
      boLocTinhTrang: 'ALL',
      them_xe: taoFormThemXe(),
      addFile: null,
      addPreviewUrl: '',
      edit_xe: {},
      editFile: null,
      editPreviewUrl: '',
      xoa_xe: {},
      isLoading: false,
      isSubmitting: false,
      toastMessage: '',
      toastType: 'success',
      modalError: '',
      suggestedMaintenanceVehicle: null,
      namToiDa: new Date().getFullYear() + 1,
      cacTabTinhTrang: [
        { value: 'ALL', label: 'Tất cả' },
        { value: 'san_sang', label: 'Sẵn sàng' },
        { value: 'dang_thue', label: 'Đang thuê' },
        { value: 'bao_tri', label: 'Bảo trì' }
      ]
    }
  },
  created() {
    this.getXe()
  },
  computed: {
    danhSachLoaiXe() {
      const defaults = ['Tay ga', 'Xe số', 'Côn tay', 'Xe điện']
      const fromData = this.listXe.map((x) => x.loaiXe).filter(Boolean)
      return [...new Set([...defaults, ...fromData])]
    },
    toastAlertClass() {
      if (this.toastType === 'danger') return 'alert-danger'
      if (this.toastType === 'warning') return 'alert-warning'
      return 'alert-success'
    }
  },
  methods: {
    authHeaders(extra) {
      return Object.assign(
        {
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
          Accept: 'application/json'
        },
        extra || {}
      )
    },
    getXe() {
      this.isLoading = true

      axios
        .get(`${API_BASE}/staff/vehicles`, {
          params: {
            search: this.tuKhoa.trim() || undefined,
            loaiXe: this.boLocLoaiXe || undefined,
            tinhTrang: this.boLocTinhTrang
          },
          headers: this.authHeaders()
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            const data = response.data.data || {}
            this.listXe = data.items || []
            if (data.summary) Object.assign(this.summary, data.summary)
          } else {
            this.hienThongBao('danger', response.data?.message || 'Không thể tải danh sách xe.')
          }
        })
        .catch((error) => {
          this.hienThongBao('danger', this.extractError(error, 'Không thể tải danh sách xe.'))
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    moModalThemXe() {
      this.them_xe = taoFormThemXe()
      this.addFile = null
      this.addPreviewUrl = ''
      this.modalError = ''
      if (this.$refs.addFileInput) this.$refs.addFileInput.value = ''
      Modal.getOrCreateInstance(this.$refs.addModalEl).show()
    },
    onChonFileThem(event) {
      const file = event.target.files?.[0] || null
      this.addFile = file
      this.addPreviewUrl = file ? URL.createObjectURL(file) : ''
    },
    themXe() {
      this.isSubmitting = true
      this.modalError = ''

      let payload
      let headers = this.authHeaders()
      if (this.addFile) {
        payload = new FormData()
        payload.append('tenXe', this.them_xe.tenXe)
        payload.append('hangXe', this.them_xe.hangXe)
        payload.append('bienSo', this.them_xe.bienSo)
        payload.append('mauSac', this.them_xe.mauSac)
        payload.append('namSanXuat', String(this.them_xe.namSanXuat))
        payload.append('giaThue', String(this.them_xe.giaThue))
        payload.append('loaiXe', this.them_xe.loaiXe)
        payload.append('tinhTrang', this.them_xe.tinhTrang)
        payload.append('file_hinh_anh', this.addFile)
      } else {
        payload = {
          tenXe: this.them_xe.tenXe,
          hangXe: this.them_xe.hangXe,
          bienSo: this.them_xe.bienSo,
          mauSac: this.them_xe.mauSac,
          namSanXuat: Number(this.them_xe.namSanXuat),
          giaThue: Number(this.them_xe.giaThue),
          loaiXe: this.them_xe.loaiXe,
          tinhTrang: this.them_xe.tinhTrang,
          hinhAnh: this.them_xe.hinhAnh || null
        }
      }

      axios
        .post(`${API_BASE}/staff/vehicles`, payload, { headers })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            Modal.getOrCreateInstance(this.$refs.addModalEl).hide()
            this.hienThongBao('success', response.data?.message || 'Thêm xe mới thành công.')
            this.getXe()
          } else {
            this.modalError = response.data?.message || 'Không thể thêm xe mới.'
          }
        })
        .catch((error) => {
          this.modalError = this.extractError(error, 'Không thể thêm xe mới.')
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    moModalSuaXe(xe) {
      this.edit_xe = {
        maXe: xe.maXe,
        tenXe: xe.tenXe || '',
        hangXe: xe.hangXe || '',
        bienSo: xe.bienSo || '',
        mauSac: xe.mauSac || '',
        namSanXuat: xe.namSanXuat || new Date().getFullYear(),
        giaThue: xe.giaThue || 0,
        loaiXe: xe.loaiXe || '',
        hinhAnh: xe.hinhAnh || ''
      }
      this.editFile = null
      this.editPreviewUrl = ''
      this.modalError = ''
      if (this.$refs.editFileInput) this.$refs.editFileInput.value = ''
      Modal.getOrCreateInstance(this.$refs.editModalEl).show()
    },
    onChonFileSua(event) {
      const file = event.target.files?.[0] || null
      this.editFile = file
      this.editPreviewUrl = file ? URL.createObjectURL(file) : ''
    },
    editXe() {
      if (!this.edit_xe.maXe) return
      this.isSubmitting = true
      this.modalError = ''

      const url = `${API_BASE}/staff/vehicles/${this.edit_xe.maXe}`
      let request

      if (this.editFile) {
        const formData = new FormData()
        formData.append('tenXe', this.edit_xe.tenXe)
        formData.append('hangXe', this.edit_xe.hangXe)
        formData.append('bienSo', this.edit_xe.bienSo)
        formData.append('mauSac', this.edit_xe.mauSac)
        formData.append('namSanXuat', String(this.edit_xe.namSanXuat))
        formData.append('giaThue', String(this.edit_xe.giaThue))
        formData.append('loaiXe', this.edit_xe.loaiXe)
        formData.append('file_hinh_anh', this.editFile)
        request = axios.post(url, formData, { headers: this.authHeaders() })
      } else {
        const payload = {
          tenXe: this.edit_xe.tenXe,
          hangXe: this.edit_xe.hangXe,
          bienSo: this.edit_xe.bienSo,
          mauSac: this.edit_xe.mauSac,
          namSanXuat: Number(this.edit_xe.namSanXuat),
          giaThue: Number(this.edit_xe.giaThue),
          loaiXe: this.edit_xe.loaiXe,
          hinhAnh: this.edit_xe.hinhAnh || null
        }
        request = axios.put(url, payload, { headers: this.authHeaders() })
      }

      request
        .then((response) => {
          if (Boolean(response.data?.status)) {
            Modal.getOrCreateInstance(this.$refs.editModalEl).hide()
            this.hienThongBao('success', response.data?.message || 'Cập nhật xe thành công.')
            this.getXe()
          } else {
            this.modalError = response.data?.message || 'Không thể cập nhật thông tin xe.'
          }
        })
        .catch((error) => {
          this.modalError = this.extractError(error, 'Không thể cập nhật thông tin xe.')
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    changeStatus(xe, tinhTrangMoi) {
      this.isSubmitting = true
      this.dongThongBao()

      axios
        .patch(
          `${API_BASE}/staff/vehicles/${xe.maXe}/status`,
          { tinhTrang: tinhTrangMoi },
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            this.hienThongBao('success', response.data?.message || 'Đã cập nhật trạng thái xe.')
            this.getXe()
          } else {
            this.hienThongBao('danger', response.data?.message || 'Không thể đổi trạng thái xe.')
          }
        })
        .catch((error) => {
          this.hienThongBao('danger', this.extractError(error, 'Không thể đổi trạng thái xe.'))
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    moModalXoaXe(xe) {
      this.xoa_xe = Object.assign({}, xe)
      Modal.getOrCreateInstance(this.$refs.deleteModalEl).show()
    },
    xoaXe() {
      if (!this.xoa_xe.maXe) return
      this.isSubmitting = true
      this.dongThongBao()

      axios
        .delete(`${API_BASE}/staff/vehicles/${this.xoa_xe.maXe}`, {
          headers: this.authHeaders()
        })
        .then((response) => {
          Modal.getOrCreateInstance(this.$refs.deleteModalEl).hide()
          if (Boolean(response.data?.status)) {
            this.hienThongBao('success', response.data?.message || 'Đã xóa xe thành công.')
            this.getXe()
          } else {
            this.hienThongBao('danger', response.data?.message || 'Không thể xóa xe.')
          }
        })
        .catch((error) => {
          Modal.getOrCreateInstance(this.$refs.deleteModalEl).hide()
          if (error.response?.status === 409) {
            this.suggestedMaintenanceVehicle =
              this.xoa_xe.tinhTrang !== 'bao_tri' ? Object.assign({}, this.xoa_xe) : null
            this.hienThongBao(
              'warning',
              this.extractError(error, 'Xe đã phát sinh đơn thuê nên không thể xóa. Hãy chuyển sang Bảo trì.')
            )
          } else {
            this.hienThongBao('danger', this.extractError(error, 'Không thể xóa xe.'))
          }
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    chonBoLocTinhTrang(tinhTrang) {
      this.boLocTinhTrang = tinhTrang
      this.getXe()
    },
    hienThongBao(type, message) {
      this.toastType = type
      this.toastMessage = message
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    dongThongBao() {
      this.toastMessage = ''
      this.suggestedMaintenanceVehicle = null
    },
    extractError(error, fallback) {
      const errors = error.response?.data?.errors
      if (errors) {
        return Object.values(errors).flat().join(' ')
      }
      return error.response?.data?.message || fallback
    },
    dinhDangTinhTrang(tinhTrang) {
      const map = { san_sang: 'Sẵn sàng', dang_thue: 'Đang thuê', bao_tri: 'Bảo trì' }
      return map[tinhTrang] || tinhTrang
    },
    layBadgeTinhTrang(tinhTrang) {
      if (tinhTrang === 'san_sang') return 'bg-success-subtle text-success-emphasis'
      if (tinhTrang === 'dang_thue') return 'bg-info-subtle text-info-emphasis'
      return 'bg-warning-subtle text-warning-emphasis'
    },
    dinhDangTien(gia) {
      return new Intl.NumberFormat('vi-VN').format(gia || 0)
    }
  }
}
</script>

<style></style>
