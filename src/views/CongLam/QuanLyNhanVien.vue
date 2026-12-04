<template>
  <div class="container py-4 py-lg-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
      <div>
        <p class="text-primary fw-semibold mb-1">QUẢN TRỊ NHÂN SỰ</p>
        <h1 class="h2 fw-bold mb-1">Quản lý &amp; Phân quyền nhân viên</h1>
        <p class="text-secondary mb-0">
          Thêm mới tài khoản nhân viên vận hành, đặt lại mật khẩu, khóa/mở khóa và phân quyền vai trò nội bộ.
        </p>
      </div>
      <div class="d-flex gap-2">
        <button type="button" class="btn btn-outline-primary shadow-sm" :disabled="isLoading" v-on:click="getStaff()">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="bi bi-arrow-clockwise me-2"></i>
          Làm mới
        </button>
        <button type="button" class="btn btn-primary fw-semibold shadow-sm" v-on:click="moModalThem()">
          <i class="bi bi-person-plus me-1"></i>Thêm nhân viên
        </button>
      </div>
    </div>

    <!-- 5 Thẻ thống kê nhanh -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-md-4 col-lg">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Tổng nhân sự</span>
          <strong class="fs-2 fw-bold text-dark">{{ summary.total }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Nhân viên vận hành</span>
          <strong class="fs-2 fw-bold text-primary">{{ summary.nhan_vien }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Quản trị viên</span>
          <strong class="fs-2 fw-bold text-info">{{ summary.admin }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-6 col-lg">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đang hoạt động</span>
          <strong class="fs-2 fw-bold text-success">{{ summary.active }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-6 col-lg">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đang bị khóa</span>
          <strong class="fs-2 fw-bold text-danger">{{ summary.locked }}</strong>
        </div>
      </div>
    </div>

    <!-- Thông báo -->
    <div
      v-if="toastMessage"
      class="alert rounded-4 mb-4 d-flex justify-content-between align-items-center shadow-sm"
      :class="toastType === 'success' ? 'alert-success' : 'alert-danger'"
      role="status"
    >
      <span>{{ toastMessage }}</span>
      <button type="button" class="btn-close" v-on:click="toastMessage = ''"></button>
    </div>

    <!-- Card Bảng nhân viên -->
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
            <select v-model="boLocVaiTro" class="form-select" v-on:change="timKiem()">
              <option value="">Tất cả vai trò</option>
              <option value="nhan_vien">Nhân viên vận hành</option>
              <option value="admin">Quản trị viên</option>
            </select>
          </div>
          <div class="col-6 col-lg-4">
            <select v-model="boLocTrangThai" class="form-select" v-on:change="timKiem()">
              <option value="">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="locked">Đang bị khóa</option>
            </select>
          </div>
        </form>
      </div>

      <div class="card-body">
        <div v-if="isLoading" class="text-center py-5">
          <span class="spinner-border text-primary mb-2"></span>
          <p class="text-secondary mb-0">Đang tải danh sách nhân viên...</p>
        </div>

        <div v-else-if="listStaff.length" class="table-responsive">
          <table class="table table-bordered table-striped table-hover align-middle mb-0">
            <thead class="text-center text-nowrap table-light">
              <tr>
                <th>Tài khoản</th>
                <th>Họ tên &amp; Liên hệ</th>
                <th>Vai trò</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in listStaff" :key="item.maTaiKhoan">
                <td class="small">
                  <div class="fw-bold text-primary">
                    #{{ item.maTaiKhoan }} · {{ item.tenDangNhap }}
                    <span v-if="laChinhMinh(item)" class="badge bg-primary ms-1">Bạn</span>
                  </div>
                </td>
                <td class="small">
                  <div class="fw-semibold text-dark">{{ item.hoTen || 'Chưa cập nhật' }}</div>
                  <div class="text-secondary">
                    <span v-if="item.soDienThoai">{{ item.soDienThoai }}</span>
                    <span v-if="item.email"> · {{ item.email }}</span>
                  </div>
                </td>
                <td class="text-center text-nowrap">
                  <span
                    class="badge rounded-pill px-3 py-2"
                    :class="item.vaiTro === 'admin' ? 'bg-info-subtle text-info-emphasis' : 'bg-primary-subtle text-primary-emphasis'"
                  >
                    {{ item.vaiTro_label || (item.vaiTro === 'admin' ? 'Quản trị viên' : 'Nhân viên vận hành') }}
                  </span>
                </td>
                <td class="text-center text-nowrap">
                  <span
                    class="badge rounded-pill px-3 py-2"
                    :class="item.trangThai ? 'bg-success-subtle text-success-emphasis' : 'bg-danger-subtle text-danger-emphasis'"
                  >
                    {{ item.trangThai ? 'Hoạt động' : 'Bị khóa' }}
                  </span>
                </td>
                <td class="text-center small text-nowrap">{{ dinhDangNgay(item.created_at) }}</td>
                <td class="text-center text-nowrap">
                  <button
                    type="button"
                    class="btn btn-warning btn-sm me-1 shadow-sm"
                    title="Sửa thông tin & đặt lại mật khẩu"
                    v-on:click="moModalSua(item)"
                  >
                    <i class="bi bi-pencil-square"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-outline-info btn-sm me-1 shadow-sm"
                    title="Phân quyền (nhan_vien / admin)"
                    :disabled="laChinhMinh(item) || isSubmitting"
                    v-on:click="moModalPhanQuyen(item)"
                  >
                    <i class="bi bi-shield-lock"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm shadow-sm"
                    :class="item.trangThai ? 'btn-outline-danger' : 'btn-outline-success'"
                    :title="laChinhMinh(item) ? 'Không thể tự khóa tài khoản của chính mình' : (item.trangThai ? 'Khóa tài khoản' : 'Mở khóa tài khoản')"
                    :disabled="laChinhMinh(item) || isSubmitting"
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
          <i class="bi bi-person-badge fs-1 d-block mb-2"></i>
          Không tìm thấy nhân viên nào phù hợp.
        </div>
      </div>

      <div v-if="pagination.last_page > 1" class="card-footer bg-light d-flex justify-content-between align-items-center">
        <span class="small text-secondary">
          Trang <strong>{{ pagination.current_page }}</strong> / {{ pagination.last_page }} (Tổng {{ pagination.total }} nhân sự)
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

    <!-- Modal Thêm Nhân Viên Mới -->
    <div ref="addModalEl" class="modal fade" id="addStaffModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">
              <i class="bi bi-person-plus text-primary me-2"></i>Thêm mới nhân viên nội bộ
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <form v-on:submit.prevent="themStaff()">
            <div class="modal-body">
              <div v-if="modalError" class="alert alert-danger small rounded-3">{{ modalError }}</div>

              <div class="row g-3">
                <div class="col-12 col-md-4">
                  <label class="form-label fw-bold small">Tên đăng nhập <span class="text-danger">*</span></label>
                  <input
                    v-model="them_staff.tenDangNhap"
                    type="text"
                    class="form-control"
                    minlength="4"
                    placeholder="VD: nhanvien03"
                    required
                  />
                  <div class="form-text">Tối thiểu 4 ký tự, không chứa khoảng trắng.</div>
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label fw-bold small">Mật khẩu <span class="text-danger">*</span></label>
                  <input
                    v-model="them_staff.matKhau"
                    type="password"
                    class="form-control"
                    minlength="6"
                    placeholder="Tối thiểu 6 ký tự"
                    required
                  />
                </div>
                <div class="col-12 col-md-4">
                  <label class="form-label fw-bold small">Vai trò</label>
                  <select v-model="them_staff.vaiTro" class="form-select">
                    <option value="nhan_vien">Nhân viên vận hành (nhan_vien)</option>
                    <option value="admin">Quản trị viên (admin)</option>
                  </select>
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Họ và tên <span class="text-danger">*</span></label>
                  <input v-model="them_staff.hoTen" type="text" class="form-control" placeholder="Nguyễn Văn Vận Hành" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Ngày sinh</label>
                  <input v-model="them_staff.ngaySinh" type="date" class="form-control" />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Số điện thoại</label>
                  <input v-model="them_staff.soDienThoai" type="text" class="form-control" placeholder="0909..." />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Email</label>
                  <input v-model="them_staff.email" type="email" class="form-control" placeholder="nv@motorent.vn" />
                </div>
                <div class="col-12">
                  <label class="form-label fw-bold small">Địa chỉ</label>
                  <input v-model="them_staff.diaChi" type="text" class="form-control" placeholder="Địa chỉ công tác / nơi ở" />
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Hủy</button>
              <button type="submit" class="btn btn-primary px-4 fw-semibold shadow-sm" :disabled="isSubmitting">
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                Tạo tài khoản
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Sửa Thông Tin & Đặt Lại Mật Khẩu -->
    <div ref="editModalEl" class="modal fade" id="editStaffModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">
              <i class="bi bi-pencil-square text-warning me-2"></i>
              Cập nhật nhân viên #{{ edit_staff.maTaiKhoan }} ({{ edit_staff.tenDangNhap }})
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <form v-on:submit.prevent="editStaff()">
            <div class="modal-body">
              <div v-if="modalError" class="alert alert-danger small rounded-3">{{ modalError }}</div>

              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Họ và tên <span class="text-danger">*</span></label>
                  <input v-model="edit_staff.hoTen" type="text" class="form-control" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Ngày sinh</label>
                  <input v-model="edit_staff.ngaySinh" type="date" class="form-control" />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Số điện thoại</label>
                  <input v-model="edit_staff.soDienThoai" type="text" class="form-control" />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Email</label>
                  <input v-model="edit_staff.email" type="email" class="form-control" />
                </div>
                <div class="col-12">
                  <label class="form-label fw-bold small">Địa chỉ</label>
                  <input v-model="edit_staff.diaChi" type="text" class="form-control" />
                </div>
                <div class="col-12 border-top pt-3">
                  <label class="form-label fw-bold small">Đặt lại mật khẩu mới (để trống nếu không đổi)</label>
                  <input
                    v-model="edit_staff.matKhau"
                    type="password"
                    class="form-control"
                    minlength="6"
                    placeholder="Nhập mật khẩu mới tối thiểu 6 ký tự..."
                  />
                </div>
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

    <!-- Modal Phân Quyền Vai Trò -->
    <div ref="roleModalEl" class="modal fade" id="roleStaffModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">
              <i class="bi bi-shield-lock text-info me-2"></i>
              Phân quyền tài khoản {{ role_staff.tenDangNhap }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <form v-on:submit.prevent="capNhatVaiTro()">
            <div class="modal-body">
              <div v-if="modalError" class="alert alert-danger small rounded-3">{{ modalError }}</div>

              <p class="small text-secondary mb-3">
                Nhân sự: <strong>{{ role_staff.hoTen }}</strong> (#{{ role_staff.maTaiKhoan }})
              </p>

              <div class="mb-2">
                <label class="form-label fw-bold small">Chọn vai trò mới</label>
                <select v-model="role_staff.vaiTro" class="form-select" required>
                  <option value="nhan_vien">Nhân viên vận hành (nhan_vien)</option>
                  <option value="admin">Quản trị viên hệ thống (admin)</option>
                </select>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Hủy</button>
              <button type="submit" class="btn btn-primary px-4 fw-semibold shadow-sm" :disabled="isSubmitting">
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                Cập nhật quyền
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

function taoFormThemStaff() {
  return {
    tenDangNhap: '',
    matKhau: '',
    vaiTro: 'nhan_vien',
    hoTen: '',
    ngaySinh: '',
    soDienThoai: '',
    email: '',
    diaChi: ''
  }
}

export default {
  data() {
    let currentUserId = null
    try {
      const raw = JSON.parse(localStorage.getItem('auth_user') || 'null')
      currentUserId = raw?.maTaiKhoan ?? null
    } catch {
      currentUserId = null
    }

    return {
      currentUserId,
      listStaff: [],
      them_staff: taoFormThemStaff(),
      edit_staff: {
        maTaiKhoan: null,
        tenDangNhap: '',
        hoTen: '',
        ngaySinh: '',
        soDienThoai: '',
        email: '',
        diaChi: '',
        matKhau: ''
      },
      role_staff: {
        maTaiKhoan: null,
        tenDangNhap: '',
        hoTen: '',
        vaiTro: 'nhan_vien'
      },
      tuKhoa: '',
      boLocVaiTro: '',
      boLocTrangThai: '',
      trangHienTai: 1,
      pagination: {
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0
      },
      summary: {
        total: 0,
        nhan_vien: 0,
        admin: 0,
        active: 0,
        locked: 0
      },
      isLoading: false,
      isSubmitting: false,
      toastMessage: '',
      toastType: 'success',
      modalError: ''
    }
  },
  created() {
    this.getStaff()
  },
  methods: {
    authHeaders() {
      return {
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        Accept: 'application/json'
      }
    },
    laChinhMinh(item) {
      return this.currentUserId !== null && Number(item.maTaiKhoan) === Number(this.currentUserId)
    },
    getStaff() {
      this.isLoading = true

      axios
        .get(`${API_BASE}/admin/staff`, {
          params: {
            search: this.tuKhoa.trim() || undefined,
            vaiTro: this.boLocVaiTro || undefined,
            trangThai: this.boLocTrangThai || undefined,
            page: this.trangHienTai,
            per_page: this.pagination.per_page
          },
          headers: this.authHeaders()
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            const data = response.data.data || {}
            this.listStaff = data.items || []
            if (data.pagination) Object.assign(this.pagination, data.pagination)
            if (data.summary) Object.assign(this.summary, data.summary)
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data?.message || 'Không thể tải danh sách nhân viên.'
          }
        })
        .catch((error) => {
          this.toastType = 'error'
          this.toastMessage =
            error.response?.data?.message || 'Không thể tải danh sách nhân viên.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    moModalThem() {
      this.them_staff = taoFormThemStaff()
      this.modalError = ''
      Modal.getOrCreateInstance(this.$refs.addModalEl).show()
    },
    themStaff() {
      this.isSubmitting = true
      this.modalError = ''

      axios
        .post(
          `${API_BASE}/admin/staff`,
          {
            tenDangNhap: this.them_staff.tenDangNhap.trim(),
            matKhau: this.them_staff.matKhau,
            vaiTro: this.them_staff.vaiTro,
            hoTen: this.them_staff.hoTen.trim(),
            ngaySinh: this.them_staff.ngaySinh || null,
            soDienThoai: this.them_staff.soDienThoai.trim() || null,
            email: this.them_staff.email.trim() || null,
            diaChi: this.them_staff.diaChi.trim() || null
          },
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            Modal.getOrCreateInstance(this.$refs.addModalEl).hide()
            this.toastType = 'success'
            this.toastMessage = response.data?.message || 'Tạo tài khoản nhân viên thành công.'
            this.getStaff()
          } else {
            this.modalError = response.data?.message || 'Không thể tạo tài khoản nhân viên.'
          }
        })
        .catch((error) => {
          this.modalError = this.extractError(error, 'Không thể tạo tài khoản nhân viên.')
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    moModalSua(item) {
      this.edit_staff = {
        maTaiKhoan: item.maTaiKhoan,
        tenDangNhap: item.tenDangNhap,
        hoTen: item.hoTen || '',
        ngaySinh: item.ngaySinh || '',
        soDienThoai: item.soDienThoai || '',
        email: item.email || '',
        diaChi: item.diaChi || '',
        matKhau: ''
      }
      this.modalError = ''
      Modal.getOrCreateInstance(this.$refs.editModalEl).show()
    },
    editStaff() {
      if (!this.edit_staff.maTaiKhoan) return
      this.isSubmitting = true
      this.modalError = ''

      const payload = {
        hoTen: this.edit_staff.hoTen.trim(),
        ngaySinh: this.edit_staff.ngaySinh || null,
        soDienThoai: this.edit_staff.soDienThoai.trim() || null,
        email: this.edit_staff.email.trim() || null,
        diaChi: this.edit_staff.diaChi.trim() || null
      }
      if (this.edit_staff.matKhau && this.edit_staff.matKhau.trim() !== '') {
        payload.matKhau = this.edit_staff.matKhau
      }

      axios
        .put(`${API_BASE}/admin/staff/${this.edit_staff.maTaiKhoan}`, payload, {
          headers: this.authHeaders()
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            Modal.getOrCreateInstance(this.$refs.editModalEl).hide()
            this.toastType = 'success'
            this.toastMessage = response.data?.message || 'Cập nhật thông tin nhân viên thành công.'
            this.getStaff()
          } else {
            this.modalError = response.data?.message || 'Không thể cập nhật nhân viên.'
          }
        })
        .catch((error) => {
          this.modalError = this.extractError(error, 'Không thể cập nhật nhân viên.')
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    moModalPhanQuyen(item) {
      this.role_staff = {
        maTaiKhoan: item.maTaiKhoan,
        tenDangNhap: item.tenDangNhap,
        hoTen: item.hoTen,
        vaiTro: item.vaiTro
      }
      this.modalError = ''
      Modal.getOrCreateInstance(this.$refs.roleModalEl).show()
    },
    capNhatVaiTro() {
      if (!this.role_staff.maTaiKhoan) return
      this.isSubmitting = true
      this.modalError = ''

      axios
        .patch(
          `${API_BASE}/admin/staff/${this.role_staff.maTaiKhoan}/role`,
          { vaiTro: this.role_staff.vaiTro },
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            Modal.getOrCreateInstance(this.$refs.roleModalEl).hide()
            this.toastType = 'success'
            this.toastMessage = response.data?.message || 'Cập nhật phân quyền thành công.'
            this.getStaff()
          } else {
            this.modalError = response.data?.message || 'Không thể phân quyền tài khoản.'
          }
        })
        .catch((error) => {
          this.modalError = this.extractError(error, 'Không thể phân quyền tài khoản.')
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
          `${API_BASE}/admin/staff/${item.maTaiKhoan}/status`,
          { trangThai: nextStatus },
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            this.toastType = 'success'
            this.toastMessage = response.data?.message || `Đã ${actionLabel} tài khoản thành công.`
            this.getStaff()
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data?.message || 'Không thể cập nhật trạng thái tài khoản.'
          }
        })
        .catch((error) => {
          this.toastType = 'error'
          this.toastMessage = this.extractError(error, 'Không thể cập nhật trạng thái tài khoản.')
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    timKiem() {
      this.trangHienTai = 1
      this.getStaff()
    },
    chuyenTrang(page) {
      this.trangHienTai = page
      this.getStaff()
    },
    extractError(error, fallback) {
      const errors = error.response?.data?.errors
      if (errors) return Object.values(errors).flat().join(' ')
      return error.response?.data?.message || fallback
    },
    dinhDangNgay(isoString) {
      if (!isoString) return '—'
      return new Date(isoString).toLocaleDateString('vi-VN')
    }
  }
}
</script>

<style></style>
