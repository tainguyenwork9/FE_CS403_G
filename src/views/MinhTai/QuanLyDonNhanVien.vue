<template>
  <div class="container py-4 py-lg-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
      <div>
        <p class="text-primary fw-semibold mb-1">VẬN HÀNH HỆ THỐNG</p>
        <h1 class="h2 fw-bold mb-1">Quản lý đơn đặt xe</h1>
        <p class="text-secondary mb-0">
          Theo dõi toàn bộ đơn đặt xe, lập biên bản bàn giao 2 chiều, theo dõi trả xe và xử lý phụ phí.
        </p>
      </div>
      <div class="d-flex gap-2">
        <router-link to="/quan-ly-tra-xe" class="btn btn-primary fw-semibold shadow-sm">
          <i class="bi bi-clipboard-check me-1"></i>Trả xe &amp; Kiểm tra
        </router-link>
        <button type="button" class="btn btn-outline-primary shadow-sm" :disabled="isLoading" v-on:click="getBooking()">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="bi bi-arrow-clockwise me-2"></i>
          Làm mới
        </button>
      </div>
    </div>

    <!-- Thẻ thống kê nhanh -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-md-4 col-lg-2">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Tổng đơn</span>
          <strong class="fs-3 fw-bold text-dark">{{ summary.total }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Chờ thanh toán</span>
          <strong class="fs-3 fw-bold text-warning">{{ summary.PENDING_PAYMENT + summary.PAYMENT_MISMATCH }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đã thanh toán</span>
          <strong class="fs-3 fw-bold text-primary">{{ summary.PAID }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đã xác nhận</span>
          <strong class="fs-3 fw-bold text-success">{{ summary.CONFIRMED }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đang thuê</span>
          <strong class="fs-3 fw-bold text-info">{{ summary.IN_PROGRESS }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Hoàn thành / Hủy</span>
          <strong class="fs-3 fw-bold text-secondary">{{ summary.COMPLETED + summary.CANCELLED + summary.EXPIRED }}</strong>
        </div>
      </div>
    </div>

    <!-- Thông báo -->
    <div v-if="toastMessage" class="alert rounded-4 mb-4 d-flex justify-content-between align-items-center" :class="toastType === 'success' ? 'alert-success' : 'alert-danger'" role="status">
      <span>{{ toastMessage }}</span>
      <button type="button" class="btn-close" v-on:click="toastMessage = ''"></button>
    </div>

    <!-- Card Danh sách đơn -->
    <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4">
      <div class="card-header bg-white py-3">
        <form class="row g-3 align-items-center" v-on:submit.prevent="timKiemDon">
          <div class="col-12 col-lg-5">
            <div class="input-group">
              <span class="input-group-text bg-light"><i class="bi bi-search text-secondary"></i></span>
              <input v-model="tuKhoa" type="search" class="form-control" placeholder="Tìm mã đơn, THUEXE..., tên khách, SĐT, tên xe, biển số..." />
              <button type="submit" class="btn btn-primary" :disabled="isLoading">Tìm</button>
            </div>
          </div>
          <div class="col-12 col-lg-7">
            <div class="d-flex flex-wrap justify-content-lg-end gap-2">
              <button
                v-for="tab in cacTabTrangThai"
                :key="tab.value"
                type="button"
                class="btn btn-sm rounded-pill px-3"
                :class="boLocTrangThai === tab.value ? 'btn-primary fw-semibold' : 'btn-outline-secondary'"
                v-on:click="chonTrangThaiLoc(tab.value)"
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
          <p class="text-secondary mb-0">Đang tải danh sách đơn đặt xe...</p>
        </div>

        <div v-else-if="listBooking.length" class="table-responsive">
          <table class="table table-bordered table-striped table-hover align-middle mb-0">
            <thead class="text-center text-nowrap table-light">
              <tr>
                <th>Đơn hàng</th>
                <th>Khách hàng</th>
                <th>Xe thuê</th>
                <th>Thời gian thuê</th>
                <th>Tổng tiền &amp; Phụ phí</th>
                <th>Trạng thái &amp; Tiến độ</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="(value, index) in listBooking" :key="index">
                <tr>
                  <td>
                    <div class="fw-bold text-dark">#{{ value.id }}</div>
                    <span class="badge bg-light text-secondary border font-monospace small">{{ value.transfer_code }}</span>
                    <div class="small text-secondary mt-1">{{ dinhDangNgayGio(value.created_at) }}</div>
                  </td>
                  <td>
                    <div class="fw-semibold">{{ value.customer?.hoTen || `User #${value.user_id}` }}</div>
                    <div v-if="value.customer?.soDienThoai" class="small text-secondary">{{ value.customer.soDienThoai }}</div>
                  </td>
                  <td>
                    <div class="fw-semibold">{{ value.vehicle?.tenXe || `Xe #${value.car_id}` }}</div>
                    <div class="small text-secondary">
                      {{ value.vehicle?.maXe }}
                      <span v-if="value.vehicle?.bienSo"> · {{ value.vehicle.bienSo }}</span>
                    </div>
                  </td>
                  <td class="small text-nowrap">
                    <div>Nhận: <strong>{{ dinhDangNgayGio(value.start_date) }}</strong></div>
                    <div>Trả: <strong>{{ dinhDangNgayGio(value.end_date) }}</strong></div>
                  </td>
                  <td class="text-end text-nowrap">
                    <strong class="text-primary d-block">{{ dinhDangTien(value.total_amount) }}đ</strong>
                    <span
                      v-if="value.surcharge_summary?.chua_thanh_toan > 0"
                      class="badge bg-danger-subtle text-danger-emphasis mt-1"
                    >
                      Phụ phí nợ: {{ dinhDangTien(value.surcharge_summary.chua_thanh_toan) }}đ
                    </span>
                    <span
                      v-else-if="value.surcharge_summary?.tong_phu_phi > 0"
                      class="badge bg-success-subtle text-success-emphasis mt-1"
                    >
                      Phụ phí đã thu: {{ dinhDangTien(value.surcharge_summary.tong_phu_phi) }}đ
                    </span>
                  </td>
                  <td class="text-center">
                    <span class="badge rounded-pill px-3 py-2" :class="layBadgeClass(value.status)">
                      {{ dinhDangTrangThai(value.status) }}
                    </span>
                    <div class="d-flex flex-column align-items-center gap-1 mt-1">
                      <span
                        v-if="value.status === 'CONFIRMED' && value.handover_summary?.nv_xac_nhan_giao && !value.handover_summary?.kh_xac_nhan_nhan"
                        class="badge bg-warning-subtle text-warning-emphasis"
                      >
                        Chờ KH xác nhận nhận xe
                      </span>
                      <span
                        v-if="value.status === 'IN_PROGRESS' && value.handover_summary?.da_kiem_tra_tra_xe"
                        class="badge bg-info-subtle text-info-emphasis"
                      >
                        Đã kiểm tra trả xe
                      </span>
                      <span
                        v-else-if="value.status === 'IN_PROGRESS' && value.handover_summary?.kh_yeu_cau_tra"
                        class="badge bg-primary-subtle text-primary-emphasis"
                      >
                        KH đã báo trả xe
                      </span>
                    </div>
                    <div v-if="value.ghi_chu" class="small text-secondary mt-1">{{ value.ghi_chu }}</div>
                  </td>
                  <td class="text-center text-nowrap">
                    <!-- PB14: Lập biên bản bàn giao 2 chiều cho đơn PAID / CONFIRMED -->
                    <button
                      v-if="value.status === 'PAID' || value.status === 'CONFIRMED'"
                      type="button"
                      class="btn btn-primary btn-sm me-1 shadow-sm"
                      :disabled="isSubmitting"
                      v-on:click="moModalBanGiao(value)"
                    >
                      <i class="bi bi-clipboard2-check me-1"></i>
                      {{ value.handover_summary?.nv_xac_nhan_giao ? 'Sửa biên bản giao' : 'Bàn giao xe' }}
                    </button>

                    <!-- PB15-16 & PB17: Kiểm tra trả xe & Phụ phí cho đơn IN_PROGRESS -->
                    <router-link
                      v-if="value.status === 'IN_PROGRESS'"
                      to="/quan-ly-tra-xe"
                      class="btn btn-info text-white btn-sm me-1 shadow-sm"
                    >
                      <i class="bi bi-clipboard-check me-1"></i>Kiểm tra trả
                    </router-link>
                    <button
                      v-if="value.status === 'IN_PROGRESS' || (value.surcharge_summary?.count > 0)"
                      type="button"
                      class="btn btn-outline-warning btn-sm me-1 shadow-sm"
                      v-on:click="moModalPhuPhi(value)"
                    >
                      <i class="bi bi-receipt me-1"></i>Phụ phí
                    </button>

                    <!-- Xem biên bản cho đơn IN_PROGRESS / COMPLETED -->
                    <button
                      v-if="['IN_PROGRESS', 'COMPLETED'].includes(value.status) && value.handover_summary"
                      type="button"
                      class="btn btn-outline-secondary btn-sm me-1 shadow-sm"
                      title="Xem biên bản giao nhận"
                      v-on:click="moModalBanGiao(value)"
                    >
                      <i class="bi bi-file-earmark-text"></i>
                    </button>

                    <button
                      v-if="!daKetThuc(value.status)"
                      type="button"
                      class="btn btn-warning btn-sm shadow-sm"
                      data-bs-toggle="modal"
                      data-bs-target="#editStaffBookingModal"
                      v-on:click="Object.assign(edit_booking, { id: value.id, transfer_code: value.transfer_code, status: value.status === 'PAID' ? 'CONFIRMED' : value.status, ghi_chu: value.ghi_chu || '' })"
                    >
                      Cập nhật
                    </button>
                    <span v-else-if="!value.handover_summary && !(value.surcharge_summary?.count > 0)" class="small text-muted fst-italic">
                      {{ value.status === 'EXPIRED' ? 'Đã hết hạn' : 'Đã kết thúc' }}
                    </span>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>

        <div v-else class="text-center py-5 text-secondary">
          Không tìm thấy đơn đặt xe nào phù hợp.
        </div>
      </div>

      <div v-if="pagination.last_page > 1" class="card-footer bg-light d-flex justify-content-between align-items-center">
        <span class="small text-secondary">
          Trang <strong>{{ pagination.current_page }}</strong> / {{ pagination.last_page }} (Tổng {{ pagination.total }} đơn)
        </span>
        <div class="d-flex gap-2">
          <button type="button" class="btn btn-sm btn-outline-secondary" :disabled="pagination.current_page <= 1" v-on:click="chuyenTrang(pagination.current_page - 1)">
            Trước
          </button>
          <button type="button" class="btn btn-sm btn-outline-secondary" :disabled="pagination.current_page >= pagination.last_page" v-on:click="chuyenTrang(pagination.current_page + 1)">
            Sau
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Cập Nhật Trạng Thái (Bootstrap 5) -->
    <div class="modal fade" id="editStaffBookingModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">Cập nhật đơn #{{ edit_booking.id }} ({{ edit_booking.transfer_code }})</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label fw-bold">Trạng thái mới</label>
              <select v-model="edit_booking.status" class="form-select">
                <option value="CONFIRMED">CONFIRMED — Đã xác nhận đơn</option>
                <option value="IN_PROGRESS">IN_PROGRESS — Đang giao xe / Đang thuê</option>
                <option value="COMPLETED">COMPLETED — Hoàn thành chuyến thuê (Mở lại xe)</option>
                <option value="PAID">PAID — Đã thanh toán</option>
                <option value="CANCELLED">CANCELLED — Hủy đơn (Tự động mở lại xe)</option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label fw-bold">Ghi chú vận hành / Lý do hủy</label>
              <textarea v-model="edit_booking.ghi_chu" rows="3" class="form-control" placeholder="Nhập ghi chú xử lý hoặc lý do hủy đơn..."></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Hủy</button>
            <button
              type="button"
              class="btn btn-primary px-4 shadow-sm"
              :disabled="isSubmitting"
              data-bs-dismiss="modal"
              v-on:click="editBooking()"
            >
              Cập Nhật
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Bàn Giao Xe 2 Chiều (PB14 — Nguyễn Văn Tài) -->
    <NhanXeModal
      ref="nhanXeModal"
      modal-id="staffHandoverModal"
      mode="staff"
      v-on:updated="onModalUpdated"
    />

    <!-- Modal Xử Lý Phụ Phí (PB17 — Kiều Văn Quốc) -->
    <XuLyPhuPhiModal
      ref="phuPhiModal"
      modal-id="staffBookingSurchargeModal"
      mode="staff"
      v-on:updated="onModalUpdated"
    />
  </div>
</template>

<script>
import axios from 'axios'
import NhanXeModal from '@/views/VanTai/NhanXeModal.vue'
import XuLyPhuPhiModal from '@/views/VanQuoc/XuLyPhuPhiModal.vue'

export default {
  components: {
    NhanXeModal,
    XuLyPhuPhiModal
  },
  data() {
    return {
      listBooking: [],
      edit_booking: {
        id: null,
        transfer_code: '',
        status: 'CONFIRMED',
        ghi_chu: ''
      },
      tuKhoa: '',
      boLocTrangThai: 'ALL',
      trangHienTai: 1,
      pagination: {
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0
      },
      summary: {
        total: 0,
        PENDING_PAYMENT: 0,
        PAID: 0,
        CONFIRMED: 0,
        IN_PROGRESS: 0,
        COMPLETED: 0,
        CANCELLED: 0,
        EXPIRED: 0,
        PAYMENT_MISMATCH: 0
      },
      isLoading: false,
      isSubmitting: false,
      toastMessage: '',
      toastType: 'success',
      cacTabTrangThai: [
        { value: 'ALL', label: 'Tất cả' },
        { value: 'PENDING_PAYMENT', label: 'Chờ TT' },
        { value: 'PAID', label: 'Đã TT' },
        { value: 'CONFIRMED', label: 'Đã xác nhận' },
        { value: 'IN_PROGRESS', label: 'Đang thuê' },
        { value: 'COMPLETED', label: 'Hoàn thành' },
        { value: 'CANCELLED', label: 'Đã hủy' },
        { value: 'EXPIRED', label: 'Hết hạn' }
      ]
    }
  },
  created() {
    this.getBooking()
  },
  methods: {
    getBooking() {
      this.isLoading = true

      axios
        .get('http://127.0.0.1:8000/api/staff/bookings', {
          params: {
            status: this.boLocTrangThai,
            search: this.tuKhoa.trim() || undefined,
            page: this.trangHienTai,
            per_page: this.pagination.per_page
          },
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
            Accept: 'application/json'
          }
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            const data = response.data.data || {}
            this.listBooking = data.items || []
            if (data.pagination) Object.assign(this.pagination, data.pagination)
            if (data.summary) Object.assign(this.summary, data.summary)
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data?.message || 'Không thể tải danh sách đơn.'
          }
        })
        .catch((error) => {
          this.toastType = 'error'
          this.toastMessage = error.response?.data?.message || 'Không thể tải danh sách đơn.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    moModalBanGiao(don) {
      this.$refs.nhanXeModal.open(don, 'staff')
    },
    moModalPhuPhi(don) {
      this.$refs.phuPhiModal.open(don, [], 'staff')
    },
    onModalUpdated(payload) {
      if (payload?.message) {
        this.toastType = 'success'
        this.toastMessage = payload.message
      }
      this.getBooking()
    },
    editBooking() {
      this.changeStatus(this.edit_booking, this.edit_booking.status, this.edit_booking.ghi_chu)
    },
    changeStatus(don, status, note) {
      this.isSubmitting = true
      this.toastMessage = ''

      axios
        .patch(
          `http://127.0.0.1:8000/api/staff/bookings/${don.id}/status`,
          {
            id: don.id,
            status: status,
            ghi_chu: note || null
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
              Accept: 'application/json'
            }
          }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            this.toastType = 'success'
            this.toastMessage = response.data?.message || 'Cập nhật trạng thái đơn thành công.'
            this.getBooking()
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data?.message || 'Không thể cập nhật trạng thái đơn.'
          }
        })
        .catch((error) => {
          this.toastType = 'error'
          this.toastMessage =
            error.response?.data?.message || 'Không thể cập nhật trạng thái đơn.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    timKiemDon() {
      this.trangHienTai = 1
      this.getBooking()
    },
    chonTrangThaiLoc(status) {
      this.boLocTrangThai = status
      this.trangHienTai = 1
      this.getBooking()
    },
    chuyenTrang(page) {
      this.trangHienTai = page
      this.getBooking()
    },
    daKetThuc(status) {
      return ['COMPLETED', 'CANCELLED', 'EXPIRED'].includes(status)
    },
    dinhDangTrangThai(status) {
      const map = {
        PENDING_PAYMENT: 'Chờ thanh toán',
        PAID: 'Đã thanh toán',
        CONFIRMED: 'Đã xác nhận',
        IN_PROGRESS: 'Đang thuê',
        COMPLETED: 'Hoàn thành',
        PAYMENT_MISMATCH: 'Sai lệch TT',
        CANCELLED: 'Đã hủy',
        EXPIRED: 'Hết hạn'
      }
      return map[status] || status
    },
    layBadgeClass(status) {
      if (['PAID', 'CONFIRMED', 'COMPLETED'].includes(status)) return 'bg-success-subtle text-success-emphasis'
      if (status === 'IN_PROGRESS') return 'bg-info-subtle text-info-emphasis'
      if (status === 'PENDING_PAYMENT') return 'bg-warning-subtle text-warning-emphasis'
      if (status === 'PAYMENT_MISMATCH') return 'bg-danger-subtle text-danger-emphasis'
      return 'bg-secondary-subtle text-secondary-emphasis'
    },
    dinhDangTien(gia) {
      return new Intl.NumberFormat('vi-VN').format(gia || 0)
    },
    dinhDangNgayGio(isoString) {
      if (!isoString) return ''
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
