<template>
  <div class="container py-4 py-lg-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
      <div>
        <p class="text-primary fw-semibold mb-1">QUẢN TRỊ HỆ THỐNG</p>
        <h1 class="h2 fw-bold mb-1">Quản lý khách hàng</h1>
        <p class="text-secondary mb-0">
          Tra cứu tài khoản khách hàng, xem hồ sơ xác thực và lịch sử thuê xe, cập nhật thông tin hoặc khóa/mở khóa tài khoản.
        </p>
      </div>
      <button type="button" class="btn btn-outline-primary shadow-sm" :disabled="isLoading" v-on:click="getCustomers()">
        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="bi bi-arrow-clockwise me-2"></i>
        Làm mới
      </button>
    </div>

    <!-- 4 Thẻ thống kê nhanh -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Tổng khách hàng</span>
          <strong class="fs-2 fw-bold text-dark">{{ summary.total }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đang hoạt động</span>
          <strong class="fs-2 fw-bold text-success">{{ summary.active }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đang bị khóa</span>
          <strong class="fs-2 fw-bold text-danger">{{ summary.locked }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đã xác thực KYC</span>
          <strong class="fs-2 fw-bold text-primary">{{ summary.verified }}</strong>
        </div>
      </div>
    </div>

    <!-- Thông báo -->
    <div
      v-if="toastMessage"
      class="alert rounded-4 mb-4 d-flex justify-content-between align-items-center shadow-sm"
      :class="toastAlertClass"
      role="status"
    >
      <span>{{ toastMessage }}</span>
      <button type="button" class="btn-close" v-on:click="toastMessage = ''"></button>
    </div>

    <!-- Card Bảng khách hàng -->
    <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4">
      <div class="card-header bg-white py-3">
        <form class="row g-2 align-items-center" v-on:submit.prevent="timKiem()">
          <div class="col-12 col-lg-5">
            <div class="input-group">
              <span class="input-group-text bg-light"><i class="bi bi-search text-secondary"></i></span>
              <input
                v-model="tuKhoa"
                type="search"
                class="form-control"
                placeholder="Tìm mã TK, tên đăng nhập, họ tên, SĐT, email..."
              />
              <button type="submit" class="btn btn-primary" :disabled="isLoading">Tìm</button>
            </div>
          </div>
          <div class="col-6 col-lg-3">
            <select v-model="boLocTrangThai" class="form-select" v-on:change="timKiem()">
              <option value="">Tất cả trạng thái TK</option>
              <option value="active">Đang hoạt động</option>
              <option value="locked">Đang bị khóa</option>
            </select>
          </div>
          <div class="col-6 col-lg-4">
            <select v-model="boLocKyc" class="form-select" v-on:change="timKiem()">
              <option value="all">Tất cả trạng thái KYC</option>
              <option value="da_duyet">Đã duyệt KYC</option>
              <option value="cho_duyet">Chờ duyệt KYC</option>
              <option value="tu_choi">Từ chối KYC</option>
              <option value="chua_gui">Chưa gửi hồ sơ</option>
            </select>
          </div>
        </form>
      </div>

      <div class="card-body">
        <div v-if="isLoading" class="text-center py-5">
          <span class="spinner-border text-primary mb-2"></span>
          <p class="text-secondary mb-0">Đang tải danh sách khách hàng...</p>
        </div>

        <div v-else-if="listCustomer.length" class="table-responsive">
          <table class="table table-bordered table-striped table-hover align-middle mb-0">
            <thead class="text-center text-nowrap table-light">
              <tr>
                <th>Tài khoản</th>
                <th>Thông tin liên hệ</th>
                <th>Hồ sơ KYC</th>
                <th>Lịch sử thuê &amp; Chi tiêu</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in listCustomer" :key="item.maTaiKhoan">
                <td class="small">
                  <div class="fw-bold text-primary">#{{ item.maTaiKhoan }} · {{ item.tenDangNhap }}</div>
                  <div class="text-secondary">Tạo: {{ dinhDangNgay(item.created_at) }}</div>
                </td>
                <td class="small">
                  <div class="fw-semibold text-dark">{{ item.hoTen || 'Chưa cập nhật' }}</div>
                  <div class="text-secondary">
                    <span v-if="item.soDienThoai">{{ item.soDienThoai }}</span>
                    <span v-if="item.email"> · {{ item.email }}</span>
                  </div>
                </td>
                <td class="text-center text-nowrap">
                  <span class="badge rounded-pill px-3 py-2" :class="layBadgeKyc(item.kyc_status)">
                    {{ dinhDangKyc(item.kyc_status) }}
                  </span>
                </td>
                <td class="small text-end text-nowrap">
                  <div>
                    <strong>{{ item.stats?.tong_don || 0 }}</strong> đơn
                    ({{ item.stats?.don_hoan_thanh || 0 }} hoàn thành)
                  </div>
                  <div class="text-primary fw-bold">{{ dinhDangTien(item.stats?.tong_chi_tieu) }}đ</div>
                </td>
                <td class="text-center text-nowrap">
                  <span
                    class="badge rounded-pill px-3 py-2"
                    :class="item.trangThai ? 'bg-success-subtle text-success-emphasis' : 'bg-danger-subtle text-danger-emphasis'"
                  >
                    {{ item.trangThai ? 'Hoạt động' : 'Bị khóa' }}
                  </span>
                </td>
                <td class="text-center text-nowrap">
                  <button
                    type="button"
                    class="btn btn-outline-primary btn-sm me-1 shadow-sm"
                    title="Xem chi tiết & lịch sử thuê"
                    v-on:click="moModalChiTiet(item)"
                  >
                    <i class="bi bi-eye"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-warning btn-sm me-1 shadow-sm"
                    title="Chỉnh sửa thông tin"
                    v-on:click="moModalSua(item)"
                  >
                    <i class="bi bi-pencil-square"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm shadow-sm"
                    :class="item.trangThai ? 'btn-outline-danger' : 'btn-outline-success'"
                    :title="item.trangThai ? 'Khóa tài khoản' : 'Mở khóa tài khoản'"
                    :disabled="isSubmitting"
                    v-on:click="changeStatus(item)"
                  >
                    <i :class="item.trangThai ? 'bi bi-lock-fill' : 'bi bi-unlock-fill'"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="text-center py-5 text-secondary">
          <i class="bi bi-people fs-1 d-block mb-2"></i>
          Không tìm thấy khách hàng nào phù hợp.
        </div>
      </div>

      <div v-if="pagination.last_page > 1" class="card-footer bg-light d-flex justify-content-between align-items-center">
        <span class="small text-secondary">
          Trang <strong>{{ pagination.current_page }}</strong> / {{ pagination.last_page }} (Tổng {{ pagination.total }} khách hàng)
        </span>
        <div class="d-flex gap-2">
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary"
            :disabled="pagination.current_page <= 1"
            v-on:click="chuyenTrang(pagination.current_page - 1)"
          >
            Trước
          </button>
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary"
            :disabled="pagination.current_page >= pagination.last_page"
            v-on:click="chuyenTrang(pagination.current_page + 1)"
          >
            Sau
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Chi Tiết Khách Hàng & Lịch Sử Thuê -->
    <div ref="detailModalEl" class="modal fade" id="detailCustomerModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-xl modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">
              <i class="bi bi-person-vcard text-primary me-2"></i>
              Chi tiết khách hàng
              <span v-if="detailCustomer?.taiKhoan">
                #{{ detailCustomer.taiKhoan.maTaiKhoan }} ({{ detailCustomer.taiKhoan.tenDangNhap }})
              </span>
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div v-if="isLoadingDetail" class="text-center py-5">
              <span class="spinner-border text-primary mb-2"></span>
              <p class="small text-secondary mb-0">Đang tải hồ sơ khách hàng...</p>
            </div>

            <template v-else-if="detailCustomer">
              <div class="row g-3 mb-4 small">
                <div class="col-12 col-md-6">
                  <div class="card bg-light border rounded-3 p-3 h-100">
                    <h6 class="fw-bold text-primary mb-2">Thông tin cá nhân</h6>
                    <div>Họ tên: <strong>{{ detailCustomer.khachHang?.hoTen || 'Chưa cập nhật' }}</strong></div>
                    <div>Ngày sinh: <strong>{{ dinhDangNgay(detailCustomer.khachHang?.ngaySinh) }}</strong></div>
                    <div>SĐT: <strong>{{ detailCustomer.khachHang?.soDienThoai || '—' }}</strong></div>
                    <div>Email: <strong>{{ detailCustomer.khachHang?.email || '—' }}</strong></div>
                    <div>Địa chỉ: <strong>{{ detailCustomer.khachHang?.diaChi || '—' }}</strong></div>
                  </div>
                </div>
                <div class="col-12 col-md-6">
                  <div class="card bg-light border rounded-3 p-3 h-100">
                    <h6 class="fw-bold text-primary mb-2">Tổng quan thuê xe &amp; KYC</h6>
                    <div class="mb-1">
                      Trạng thái TK:
                      <span
                        class="badge rounded-pill ms-1"
                        :class="detailCustomer.taiKhoan?.trangThai ? 'bg-success-subtle text-success-emphasis' : 'bg-danger-subtle text-danger-emphasis'"
                      >
                        {{ detailCustomer.taiKhoan?.trangThai ? 'Đang hoạt động' : 'Đang bị khóa' }}
                      </span>
                    </div>
                    <div class="mb-1">
                      Hồ sơ KYC:
                      <span class="badge rounded-pill ms-1" :class="layBadgeKyc(detailCustomer.hoSoXacThuc?.trangThai || 'chua_gui')">
                        {{ dinhDangKyc(detailCustomer.hoSoXacThuc?.trangThai || 'chua_gui') }}
                      </span>
                    </div>
                    <div v-if="detailCustomer.hoSoXacThuc">
                      CCCD: <strong>{{ detailCustomer.hoSoXacThuc.soCCCD || '—' }}</strong> ·
                      GPLX: <strong>{{ detailCustomer.hoSoXacThuc.soGPLX || '—' }}</strong>
                    </div>
                    <div class="border-top pt-2 mt-2">
                      Tổng đơn: <strong>{{ detailCustomer.stats?.tong_don || 0 }}</strong> ·
                      Hoàn thành: <strong class="text-success">{{ detailCustomer.stats?.don_hoan_thanh || 0 }}</strong> ·
                      Đang thuê: <strong class="text-info">{{ detailCustomer.stats?.don_dang_thue || 0 }}</strong>
                    </div>
                    <div>
                      Tổng chi tiêu: <strong class="text-primary fs-6">{{ dinhDangTien(detailCustomer.stats?.tong_chi_tieu) }}đ</strong>
                    </div>
                  </div>
                </div>
              </div>

              <h6 class="fw-bold mb-2">Lịch sử đơn thuê xe ({{ detailCustomer.bookings?.length || 0 }})</h6>
              <div v-if="detailCustomer.bookings?.length" class="table-responsive">
                <table class="table table-bordered table-striped table-sm align-middle small mb-0">
                  <thead class="table-light text-center">
                    <tr>
                      <th>Mã đơn</th>
                      <th>Xe thuê</th>
                      <th>Thời gian</th>
                      <th>Tổng tiền</th>
                      <th>Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="b in detailCustomer.bookings" :key="b.id">
                      <td class="text-center fw-bold">#{{ b.id }} ({{ b.transfer_code }})</td>
                      <td>
                        <strong>{{ b.vehicle?.tenXe || 'Xe thuê' }}</strong>
                        <span v-if="b.vehicle?.bienSo" class="text-secondary"> · {{ b.vehicle.bienSo }}</span>
                      </td>
                      <td class="text-nowrap">
                        {{ dinhDangNgayGio(b.start_date) }} → {{ dinhDangNgayGio(b.end_date) }}
                      </td>
                      <td class="text-end fw-bold text-primary">{{ dinhDangTien(b.total_amount) }}đ</td>
                      <td class="text-center">
                        <span class="badge bg-light text-dark border">{{ b.status }}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-else class="alert alert-light border text-center small mb-0">
                Khách hàng này chưa có đơn đặt xe nào.
              </div>
            </template>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Đóng</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Cập Nhật Thông Tin Khách Hàng -->
    <div ref="editModalEl" class="modal fade" id="editCustomerModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">
              <i class="bi bi-pencil-square text-warning me-2"></i>
              Sửa thông tin khách hàng #{{ edit_customer.maTaiKhoan }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <form v-on:submit.prevent="editCustomer()">
            <div class="modal-body">
              <div v-if="modalError" class="alert alert-danger small rounded-3">{{ modalError }}</div>

              <div class="mb-3">
                <label class="form-label fw-bold small">Họ và tên <span class="text-danger">*</span></label>
                <input v-model="edit_customer.hoTen" type="text" class="form-control" required />
              </div>
              <div class="row g-3 mb-3">
                <div class="col-6">
                  <label class="form-label fw-bold small">Ngày sinh</label>
                  <input v-model="edit_customer.ngaySinh" type="date" class="form-control" />
                </div>
                <div class="col-6">
                  <label class="form-label fw-bold small">Số điện thoại</label>
                  <input v-model="edit_customer.soDienThoai" type="text" class="form-control" />
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label fw-bold small">Email</label>
                <input v-model="edit_customer.email" type="email" class="form-control" />
              </div>
              <div class="mb-2">
                <label class="form-label fw-bold small">Địa chỉ</label>
                <textarea v-model="edit_customer.diaChi" rows="2" class="form-control"></textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Hủy</button>
              <button type="submit" class="btn btn-primary px-4 fw-semibold shadow-sm" :disabled="isSubmitting">
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                Lưu thay đổi
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { Modal } from 'bootstrap'

const API_BASE = 'http://127.0.0.1:8000/api'

export default {
  data() {
    return {
      listCustomer: [],
      detailCustomer: null,
      edit_customer: {
        maTaiKhoan: null,
        hoTen: '',
        ngaySinh: '',
        soDienThoai: '',
        email: '',
        diaChi: ''
      },
      tuKhoa: '',
      boLocTrangThai: '',
      boLocKyc: 'all',
      trangHienTai: 1,
      pagination: {
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0
      },
      summary: {
        total: 0,
        active: 0,
        locked: 0,
        verified: 0
      },
      isLoading: false,
      isLoadingDetail: false,
      isSubmitting: false,
      toastMessage: '',
      toastType: 'success',
      modalError: ''
    }
  },
  created() {
    this.getCustomers()
  },
  computed: {
    toastAlertClass() {
      if (this.toastType === 'danger') return 'alert-danger'
      if (this.toastType === 'warning') return 'alert-warning'
      return 'alert-success'
    }
  },
  methods: {
    authHeaders() {
      return {
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        Accept: 'application/json'
      }
    },
    getCustomers() {
      this.isLoading = true

      axios
        .get(`${API_BASE}/admin/customers`, {
          params: {
            search: this.tuKhoa.trim() || undefined,
            trangThai: this.boLocTrangThai || undefined,
            kyc_status: this.boLocKyc !== 'all' ? this.boLocKyc : undefined,
            page: this.trangHienTai,
            per_page: this.pagination.per_page
          },
          headers: this.authHeaders()
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            const data = response.data.data || {}
            this.listCustomer = data.items || []
            if (data.pagination) Object.assign(this.pagination, data.pagination)
            if (data.summary) Object.assign(this.summary, data.summary)
          } else {
            this.toastType = 'danger'
            this.toastMessage = response.data?.message || 'Không thể tải danh sách khách hàng.'
          }
        })
        .catch((error) => {
          this.toastType = 'danger'
          this.toastMessage =
            error.response?.data?.message || 'Không thể tải danh sách khách hàng.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    moModalChiTiet(item) {
      this.detailCustomer = null
      this.isLoadingDetail = true
      Modal.getOrCreateInstance(this.$refs.detailModalEl).show()

      axios
        .get(`${API_BASE}/admin/customers/${item.maTaiKhoan}`, {
          headers: this.authHeaders()
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            this.detailCustomer = response.data.data
          } else {
            this.toastType = 'danger'
            this.toastMessage = response.data?.message || 'Không thể tải chi tiết khách hàng.'
          }
        })
        .catch((error) => {
          this.toastType = 'danger'
          this.toastMessage =
            error.response?.data?.message || 'Không thể tải chi tiết khách hàng.'
        })
        .finally(() => {
          this.isLoadingDetail = false
        })
    },
    moModalSua(item) {
      this.edit_customer = {
        maTaiKhoan: item.maTaiKhoan,
        hoTen: item.hoTen || '',
        ngaySinh: item.ngaySinh || '',
        soDienThoai: item.soDienThoai || '',
        email: item.email || '',
        diaChi: item.diaChi || ''
      }
      this.modalError = ''
      Modal.getOrCreateInstance(this.$refs.editModalEl).show()
    },
    editCustomer() {
      if (!this.edit_customer.maTaiKhoan) return
      this.isSubmitting = true
      this.modalError = ''

      axios
        .put(
          `${API_BASE}/admin/customers/${this.edit_customer.maTaiKhoan}`,
          {
            hoTen: this.edit_customer.hoTen,
            ngaySinh: this.edit_customer.ngaySinh || null,
            soDienThoai: this.edit_customer.soDienThoai || null,
            email: this.edit_customer.email || null,
            diaChi: this.edit_customer.diaChi || null
          },
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            Modal.getOrCreateInstance(this.$refs.editModalEl).hide()
            this.toastType = 'success'
            this.toastMessage = response.data?.message || 'Cập nhật thông tin khách hàng thành công.'
            this.getCustomers()
          } else {
            this.modalError = response.data?.message || 'Không thể cập nhật thông tin.'
          }
        })
        .catch((error) => {
          const errors = error.response?.data?.errors
          this.modalError = errors
            ? Object.values(errors).flat().join(' ')
            : error.response?.data?.message || 'Không thể cập nhật thông tin.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    changeStatus(item) {
      const nextStatus = !item.trangThai
      const actionLabel = nextStatus ? 'mở khóa' : 'khóa'
      if (!window.confirm(`Bạn có chắc chắn muốn ${actionLabel} tài khoản "${item.tenDangNhap}"?`)) {
        return
      }

      this.isSubmitting = true
      this.toastMessage = ''

      axios
        .patch(
          `${API_BASE}/admin/customers/${item.maTaiKhoan}/status`,
          { trangThai: nextStatus },
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            const hasOngoing = Boolean(response.data?.data?.has_ongoing_rental)
            this.toastType = !nextStatus && hasOngoing ? 'warning' : 'success'
            this.toastMessage =
              response.data?.message || `Đã ${actionLabel} tài khoản thành công.`
            this.getCustomers()
          } else {
            this.toastType = 'danger'
            this.toastMessage = response.data?.message || 'Không thể cập nhật trạng thái tài khoản.'
          }
        })
        .catch((error) => {
          this.toastType = 'danger'
          this.toastMessage =
            error.response?.data?.message || 'Không thể cập nhật trạng thái tài khoản.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    timKiem() {
      this.trangHienTai = 1
      this.getCustomers()
    },
    chuyenTrang(page) {
      this.trangHienTai = page
      this.getCustomers()
    },
    dinhDangKyc(status) {
      const map = {
        da_duyet: 'Đã duyệt',
        approved: 'Đã duyệt',
        cho_duyet: 'Chờ duyệt',
        tu_choi: 'Từ chối',
        chua_gui: 'Chưa gửi'
      }
      return map[status] || status
    },
    layBadgeKyc(status) {
      if (['da_duyet', 'approved'].includes(status)) return 'bg-success-subtle text-success-emphasis'
      if (status === 'cho_duyet') return 'bg-warning-subtle text-warning-emphasis'
      if (status === 'tu_choi') return 'bg-danger-subtle text-danger-emphasis'
      return 'bg-secondary-subtle text-secondary-emphasis'
    },
    dinhDangTien(gia) {
      return new Intl.NumberFormat('vi-VN').format(gia || 0)
    },
    dinhDangNgay(isoString) {
      if (!isoString) return '—'
      return new Date(isoString).toLocaleDateString('vi-VN')
    },
    dinhDangNgayGio(isoString) {
      if (!isoString) return '—'
      return new Date(isoString).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    }
  }
}
</script>

<style></style>
