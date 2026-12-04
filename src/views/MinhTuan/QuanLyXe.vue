<template>
  <div class="container py-4 py-lg-5 mr-enter">
    <div class="mr-page-header">
      <div>
        <p class="mr-page-context">Vận hành đội xe</p>
        <h1 class="mr-page-title">Quản lý xe</h1>
        <p class="mr-page-subtitle">Thêm mới, cập nhật thông tin, điều chỉnh trạng thái sẵn sàng hoặc bảo trì</p>
      </div>
      <div class="d-flex gap-2">
        <button type="button" class="btn btn-outline-secondary" :disabled="isLoading" v-on:click="getXe()">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="bi bi-arrow-clockwise me-1"></i>
          Làm mới
        </button>
        <button type="button" class="btn btn-primary" v-on:click="moModalThemXe()">
          Thêm xe mới
        </button>
      </div>
    </div>

    <!-- 4 thẻ thống kê trạng thái -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Tổng đội xe</span>
          <strong class="mr-stat-value">{{ summary.total }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Sẵn sàng</span>
          <strong class="mr-stat-value">{{ summary.san_sang }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Đang thuê</span>
          <strong class="mr-stat-value">{{ summary.dang_thue }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Đang bảo trì</span>
          <strong class="mr-stat-value">{{ summary.bao_tri }}</strong>
        </div>
      </div>
    </div>

    <!-- Thông báo chung -->
    <div
      v-if="toastMessage"
      class="alert mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2"
      :class="toastAlertClass"
      role="alert"
    >
      <span>{{ toastMessage }}</span>
      <div class="d-flex align-items-center gap-2">
        <button
          v-if="suggestedMaintenanceVehicle"
          type="button"
          class="btn btn-sm btn-ink text-nowrap"
          :disabled="isSubmitting"
          v-on:click="changeStatus(suggestedMaintenanceVehicle, 'bao_tri')"
        >
          Chuyển sang bảo trì
        </button>
        <button type="button" class="btn-close" v-on:click="dongThongBao()"></button>
      </div>
    </div>

    <!-- Bảng danh sách đội xe -->
    <div class="card">
      <div class="card-header">
        <form class="row g-3 align-items-center" v-on:submit.prevent="getXe()">
          <div class="col-12 col-lg-4">
            <div class="input-group">
              <span class="input-group-text"><i class="bi bi-search"></i></span>
              <input v-model="tuKhoa" type="search" class="form-control" placeholder="Tìm tên xe, biển số, hãng" />
              <button type="submit" class="btn btn-ink" :disabled="isLoading">Tìm</button>
            </div>
          </div>
          <div class="col-12 col-sm-6 col-lg-3">
            <select v-model="boLocLoaiXe" class="form-select" v-on:change="getXe()">
              <option value="">Tất cả loại xe</option>
              <option v-for="loai in danhSachLoaiXe" :key="loai" :value="loai">{{ loai }}</option>
            </select>
          </div>
          <div class="col-12 col-sm-6 col-lg-5 d-flex justify-content-lg-end">
            <div class="mr-filter-group">
              <button
                v-for="tab in cacTabTinhTrang"
                :key="tab.value"
                type="button"
                class="mr-filter-btn"
                :class="{ 'is-active': boLocTinhTrang === tab.value }"
                v-on:click="chonBoLocTinhTrang(tab.value)"
              >
                {{ tab.label }}
              </button>
            </div>
          </div>
        </form>
      </div>

      <div class="card-body p-0">
        <div v-if="isLoading" class="text-center py-5">
          <span class="spinner-border spinner-border-sm text-secondary mb-2"></span>
          <p class="text-secondary small mb-0">Đang tải danh sách đội xe</p>
        </div>

        <div v-else-if="listXe.length" class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Mã xe</th>
                <th>Ảnh</th>
                <th>Thông tin xe</th>
                <th>Biển số</th>
                <th class="text-end">Giá thuê / ngày</th>
                <th class="text-end">Lượt thuê</th>
                <th>Tình trạng</th>
                <th class="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="value in listXe" :key="value.maXe">
                <td class="mr-mono fw-medium text-nowrap">{{ value.maXe }}</td>
                <td style="width: 88px;">
                  <img
                    v-if="value.hinhAnh"
                    :src="value.hinhAnh"
                    :alt="value.tenXe"
                    class="rounded-2 bg-light p-1"
                    style="width: 72px; height: 52px; object-fit: contain; border: 1px solid var(--hairline);"
                  />
                  <div
                    v-else
                    class="rounded-2 bg-light d-inline-flex align-items-center justify-content-center text-secondary"
                    style="width: 72px; height: 52px; border: 1px solid var(--hairline);"
                  >
                    <i class="bi bi-bicycle"></i>
                  </div>
                </td>
                <td>
                  <div class="fw-medium text-dark">{{ value.tenXe }}</div>
                  <div class="small text-secondary">{{ value.hangXe }} · {{ value.loaiXe }} · {{ value.mauSac }} · {{ value.namSanXuat }}</div>
                </td>
                <td>
                  <span class="mr-plate">{{ value.bienSo }}</span>
                </td>
                <td class="text-end mr-mono fw-medium text-nowrap">
                  {{ dinhDangTien(value.giaThue) }}đ
                </td>
                <td class="text-end small mr-mono text-nowrap">
                  <div>{{ value.tong_luot_thue || 0 }} xong</div>
                  <div v-if="value.so_don_dang_hoat_dong > 0" class="text-primary">
                    {{ value.so_don_dang_hoat_dong }} đang mở
                  </div>
                </td>
                <td class="text-nowrap">
                  <span class="mr-status" :class="layStatusClass(value.tinhTrang)">
                    {{ value.tinhTrang_label || dinhDangTinhTrang(value.tinhTrang) }}
                  </span>
                </td>
                <td class="text-end text-nowrap">
                  <button
                    v-if="value.tinhTrang === 'san_sang'"
                    type="button"
                    class="btn btn-outline-secondary btn-sm me-1"
                    title="Chuyển sang bảo trì"
                    :disabled="isSubmitting"
                    v-on:click="changeStatus(value, 'bao_tri')"
                  >
                    <i class="bi bi-tools"></i>
                  </button>
                  <button
                    v-else-if="value.tinhTrang === 'bao_tri'"
                    type="button"
                    class="btn btn-outline-secondary btn-sm me-1"
                    title="Chuyển về sẵn sàng"
                    :disabled="isSubmitting"
                    v-on:click="changeStatus(value, 'san_sang')"
                  >
                    <i class="bi bi-check2"></i>
                  </button>
                  <button
                    v-else
                    type="button"
                    class="btn btn-outline-secondary btn-sm me-1"
                    title="Đang thuê được hệ thống tự đồng bộ theo đơn"
                    disabled
                  >
                    <i class="bi bi-lock"></i>
                  </button>

                  <button
                    type="button"
                    class="btn btn-outline-secondary btn-sm me-1"
                    title="Cập nhật thông tin xe"
                    v-on:click="moModalSuaXe(value)"
                  >
                    <i class="bi bi-pencil"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-outline-danger btn-sm"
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

        <div v-else class="text-center py-5 text-secondary small">
          Không có xe phù hợp với bộ lọc hiện tại.
        </div>
      </div>
    </div>

    <!-- Modal Thêm Xe Mới -->
    <div ref="addModalEl" class="modal fade" id="addVehicleModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Thêm xe mới</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <form v-on:submit.prevent="themXe()">
            <div class="modal-body">
              <div v-if="modalError" class="alert alert-danger small">{{ modalError }}</div>

              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label class="form-label">Tên xe <span class="text-danger">*</span></label>
                  <input v-model="them_xe.tenXe" type="text" class="form-control" placeholder="Honda Air Blade 160" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label">Hãng xe <span class="text-danger">*</span></label>
                  <input v-model="them_xe.hangXe" type="text" class="form-control" placeholder="Honda" required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label">Biển số <span class="text-danger">*</span></label>
                  <input v-model="them_xe.bienSo" type="text" class="form-control mr-mono text-uppercase" placeholder="43C1-999.99" required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label">Loại xe <span class="text-danger">*</span></label>
                  <select v-model="them_xe.loaiXe" class="form-select" required>
                    <option value="Tay ga">Tay ga</option>
                    <option value="Xe số">Xe số</option>
                    <option value="Côn tay">Côn tay</option>
                    <option value="Xe điện">Xe điện</option>
                  </select>
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label">Màu sắc <span class="text-danger">*</span></label>
                  <input v-model="them_xe.mauSac" type="text" class="form-control" placeholder="Đen nhám" required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label">Năm sản xuất <span class="text-danger">*</span></label>
                  <input v-model.number="them_xe.namSanXuat" type="number" class="form-control mr-mono" min="1990" :max="namToiDa" required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label">Giá thuê / ngày (VNĐ) <span class="text-danger">*</span></label>
                  <input v-model.number="them_xe.giaThue" type="number" class="form-control mr-mono" min="1000" step="1000" required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label">Tình trạng ban đầu</label>
                  <select v-model="them_xe.tinhTrang" class="form-select">
                    <option value="san_sang">Sẵn sàng</option>
                    <option value="bao_tri">Bảo trì</option>
                  </select>
                </div>
                <div class="col-12">
                  <label class="form-label">Tải ảnh xe lên (tối đa 4MB)</label>
                  <input ref="addFileInput" type="file" class="form-control" accept="image/*" v-on:change="onChonFileThem" />
                </div>
                <div class="col-12">
                  <label class="form-label">URL hình ảnh (tùy chọn)</label>
                  <input v-model="them_xe.hinhAnh" type="text" class="form-control" placeholder="https://..." />
                </div>
                <div v-if="addPreviewUrl || them_xe.hinhAnh" class="col-12">
                  <div class="rounded-3 p-2 bg-light text-center" style="border: 1px solid var(--hairline);">
                    <img
                      :src="addPreviewUrl || them_xe.hinhAnh"
                      alt="Xem trước ảnh xe"
                      class="img-fluid rounded-2"
                      style="max-height: 180px; object-fit: contain;"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Hủy</button>
              <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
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
            <h5 class="modal-title">Cập nhật xe {{ edit_xe.maXe }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <form v-on:submit.prevent="editXe()">
            <div class="modal-body">
              <div v-if="modalError" class="alert alert-danger small">{{ modalError }}</div>

              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label class="form-label">Tên xe <span class="text-danger">*</span></label>
                  <input v-model="edit_xe.tenXe" type="text" class="form-control" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label">Hãng xe <span class="text-danger">*</span></label>
                  <input v-model="edit_xe.hangXe" type="text" class="form-control" required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label">Biển số <span class="text-danger">*</span></label>
                  <input v-model="edit_xe.bienSo" type="text" class="form-control mr-mono text-uppercase" required />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label">Loại xe <span class="text-danger">*</span></label>
                  <input v-model="edit_xe.loaiXe" type="text" class="form-control" list="loaiXeSuggestions" required />
                  <datalist id="loaiXeSuggestions">
                    <option value="Tay ga" />
                    <option value="Xe số" />
                    <option value="Côn tay" />
                    <option value="Xe điện" />
                  </datalist>
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label">Màu sắc <span class="text-danger">*</span></label>
                  <input v-model="edit_xe.mauSac" type="text" class="form-control" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label">Năm sản xuất <span class="text-danger">*</span></label>
                  <input v-model.number="edit_xe.namSanXuat" type="number" class="form-control mr-mono" min="1990" :max="namToiDa" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label">Giá thuê / ngày (VNĐ) <span class="text-danger">*</span></label>
                  <input v-model.number="edit_xe.giaThue" type="number" class="form-control mr-mono" min="1000" step="1000" required />
                </div>
                <div class="col-12">
                  <label class="form-label">Tải ảnh mới lên (tối đa 4MB)</label>
                  <input ref="editFileInput" type="file" class="form-control" accept="image/*" v-on:change="onChonFileSua" />
                </div>
                <div class="col-12">
                  <label class="form-label">URL hình ảnh</label>
                  <input v-model="edit_xe.hinhAnh" type="text" class="form-control" placeholder="https://..." />
                </div>
                <div v-if="editPreviewUrl || edit_xe.hinhAnh" class="col-12">
                  <div class="rounded-3 p-2 bg-light text-center" style="border: 1px solid var(--hairline);">
                    <img
                      :src="editPreviewUrl || edit_xe.hinhAnh"
                      alt="Xem trước ảnh xe"
                      class="img-fluid rounded-2"
                      style="max-height: 180px; object-fit: contain;"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Hủy</button>
              <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                Lưu thay đổi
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
          <div class="modal-header">
            <h5 class="modal-title">Xác nhận xóa xe</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body py-4">
            <p class="fw-medium mb-2">Bạn muốn xóa xe {{ xoa_xe.tenXe }} khỏi hệ thống?</p>
            <p class="small text-secondary mb-2">
              <span class="mr-plate">{{ xoa_xe.maXe }} · {{ xoa_xe.bienSo }}</span>
            </p>
            <p class="small text-secondary mb-0">
              Hệ thống tự động chặn xóa nếu xe đã phát sinh đơn thuê để bảo toàn lịch sử và doanh thu.
            </p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Hủy</button>
            <button type="button" class="btn btn-danger" :disabled="isSubmitting" v-on:click="xoaXe()">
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
      const headers = this.authHeaders()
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
              this.extractError(error, 'Xe đã phát sinh đơn thuê nên không thể xóa. Hãy chuyển sang bảo trì.')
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
    layStatusClass(tinhTrang) {
      if (tinhTrang === 'san_sang') return 'mr-status--ok'
      if (tinhTrang === 'dang_thue') return 'mr-status--live'
      return 'mr-status--warn'
    },
    dinhDangTien(gia) {
      return new Intl.NumberFormat('vi-VN').format(gia || 0)
    }
  }
}
</script>

<style></style>
