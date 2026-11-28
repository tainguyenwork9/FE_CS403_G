<template>
  <div class="container py-4 py-lg-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
      <div>
        <p class="text-primary fw-semibold mb-1">TÀI KHOẢN CỦA TÔI</p>
        <h1 class="h2 fw-bold mb-1">Quản lý đơn &amp; Lịch sử thuê xe</h1>
        <p class="text-secondary mb-0">
          Theo dõi đơn đang hoạt động, thanh toán VietQR, hủy đơn theo chính sách và thuê lại từ lịch sử.
        </p>
      </div>
      <div class="d-flex gap-2">
        <button type="button" class="btn btn-outline-primary shadow-sm" :disabled="isLoading" v-on:click="getBooking()">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="bi bi-arrow-clockwise me-2"></i>
          Làm mới
        </button>
        <router-link to="/tim-kiem-xe" class="btn btn-primary fw-semibold shadow-sm">
          <i class="bi bi-plus-lg me-1"></i>Đặt xe mới
        </router-link>
      </div>
    </div>

    <!-- Chuyển đổi 2 Tab: Quản lý đơn (PB10) & Lịch sử thuê xe (PB13) -->
    <ul class="nav nav-pills gap-2 mb-4">
      <li class="nav-item">
        <button
          type="button"
          class="nav-link rounded-pill px-4 fw-semibold"
          :class="{ active: activeView === 'active' }"
          v-on:click="chuyenCheDoXem('active')"
        >
          <i class="bi bi-card-checklist me-2"></i>Quản lý đơn đặt xe
          <span class="badge ms-2" :class="activeView === 'active' ? 'bg-white text-primary' : 'bg-secondary-subtle text-secondary'">
            {{ soDonHoatDong }}
          </span>
        </button>
      </li>
      <li class="nav-item">
        <button
          type="button"
          class="nav-link rounded-pill px-4 fw-semibold"
          :class="{ active: activeView === 'history' }"
          v-on:click="chuyenCheDoXem('history')"
        >
          <i class="bi bi-clock-history me-2"></i>Lịch sử thuê xe
          <span class="badge ms-2" :class="activeView === 'history' ? 'bg-white text-primary' : 'bg-secondary-subtle text-secondary'">
            {{ soDonLichSu }}
          </span>
        </button>
      </li>
    </ul>

    <!-- 4 thẻ thống kê nhanh -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đơn đang hoạt động</span>
          <strong class="fs-2 fw-bold text-primary">{{ soDonHoatDong }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Chờ thanh toán</span>
          <strong class="fs-2 fw-bold text-warning">{{ demTheoTrangThai(['PENDING_PAYMENT', 'PAYMENT_MISMATCH']) }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đã thanh toán / Đang thuê</span>
          <strong class="fs-2 fw-bold text-success">{{ demTheoTrangThai(['PAID', 'CONFIRMED', 'IN_PROGRESS']) }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Lịch sử (Hoàn thành / Hủy / Hết hạn)</span>
          <strong class="fs-2 fw-bold text-secondary">{{ soDonLichSu }}</strong>
        </div>
      </div>
    </div>

    <!-- Thanh tìm kiếm & lọc gọn theo đúng từng Tab -->
    <div class="card border shadow-sm rounded-4 mb-4">
      <div class="card-body">
        <div class="row g-3 align-items-center">
          <div class="col-12 col-lg-4">
            <div class="input-group">
              <span class="input-group-text bg-light"><i class="bi bi-search text-secondary"></i></span>
              <input v-model="tuKhoa" type="search" class="form-control" placeholder="Tìm mã đơn, THUEXE_..., tên xe, biển số..." />
            </div>
          </div>
          <div class="col-12 col-lg-8">
            <div class="d-flex flex-wrap justify-content-lg-end gap-2">
              <button
                v-for="tab in cacTabHienTai"
                :key="tab.value"
                type="button"
                class="btn btn-sm rounded-pill px-3 text-nowrap"
                :class="boLocTrangThai === tab.value ? 'btn-primary fw-semibold' : 'btn-outline-secondary'"
                v-on:click="boLocTrangThai = tab.value"
              >
                {{ tab.label }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Thông báo thao tác / Cảnh báo xe không sẵn sàng -->
    <div v-if="toastMessage" class="alert rounded-4 mb-4 d-flex justify-content-between align-items-center shadow-sm" :class="toastAlertClass" role="alert">
      <span>{{ toastMessage }}</span>
      <button type="button" class="btn-close" v-on:click="toastMessage = ''"></button>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="card border shadow-sm rounded-4 text-center p-5">
      <span class="spinner-border text-primary mx-auto mb-3"></span>
      <p class="text-secondary mb-0">Đang tải danh sách đơn đặt xe...</p>
    </div>

    <!-- Danh sách đơn -->
    <div v-else-if="donDaLoc.length" class="row g-3">
      <div v-for="(value, index) in donDaLoc" :key="index" class="col-12">
        <div class="card border shadow-sm rounded-4 p-4">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center border-bottom pb-3 mb-3 gap-2">
            <div class="d-flex align-items-center flex-wrap gap-2">
              <span class="fw-bold fs-5">Đơn #{{ value.id }}</span>
              <span class="badge bg-light text-secondary border font-monospace">{{ value.transfer_code }}</span>
              <span class="small text-secondary">· Tạo lúc {{ dinhDangNgayGio(value.created_at) }}</span>
            </div>
            <span class="badge rounded-pill px-3 py-2" :class="layBadgeClass(value.status)">
              {{ dinhDangTrangThai(value.status) }}
            </span>
          </div>

          <div class="row g-4 align-items-center">
            <div class="col-12 col-md-5">
              <div class="d-flex align-items-center gap-3">
                <img v-if="value.vehicle?.hinhAnh" :src="value.vehicle.hinhAnh" :alt="value.vehicle?.tenXe" class="rounded-3 border" style="width: 96px; height: 72px; object-fit: cover;" />
                <div>
                  <p class="small text-primary fw-semibold mb-1">{{ value.vehicle?.hangXe || 'MotoRent' }} · {{ value.vehicle?.loaiXe || 'Xe máy' }}</p>
                  <h5 class="fw-bold mb-1">{{ value.vehicle?.tenXe || `Xe #${value.car_id}` }}</h5>
                  <p class="small text-secondary mb-0">
                    Mã xe: <strong>{{ value.vehicle?.maXe }}</strong>
                    <span v-if="value.vehicle?.bienSo"> · Biển số: <strong>{{ value.vehicle.bienSo }}</strong></span>
                  </p>
                </div>
              </div>
            </div>

            <div class="col-12 col-md-4">
              <div class="bg-light rounded-3 p-3 small">
                <div class="d-flex justify-content-between mb-1">
                  <span class="text-secondary">Nhận xe:</span>
                  <strong>{{ dinhDangNgayGio(value.start_date) }}</strong>
                </div>
                <div class="d-flex justify-content-between mb-1">
                  <span class="text-secondary">Trả xe:</span>
                  <strong>{{ dinhDangNgayGio(value.end_date) }}</strong>
                </div>
                <div v-if="value.ghi_chu" class="border-top pt-2 mt-2 text-secondary">
                  <i class="bi bi-info-circle me-1"></i>{{ value.ghi_chu }}
                </div>
              </div>
            </div>

            <div class="col-12 col-md-3 text-md-end">
              <span class="small text-secondary d-block">Tổng tiền</span>
              <strong class="fs-4 text-primary d-block mb-3">{{ dinhDangTien(value.total_amount) }}đ</strong>

              <div class="d-flex flex-wrap justify-content-md-end gap-2">
                <router-link
                  v-if="value.status === 'PENDING_PAYMENT' || value.status === 'PAYMENT_MISMATCH'"
                  :to="{ name: 'ThanhToanBooking', params: { id: value.id } }"
                  class="btn btn-sm btn-primary fw-semibold"
                >
                  Thanh toán QR
                </router-link>

                <router-link
                  v-else-if="['PAID', 'CONFIRMED', 'IN_PROGRESS'].includes(value.status)"
                  :to="{ name: 'ThanhToanBooking', params: { id: value.id } }"
                  class="btn btn-sm btn-outline-success fw-semibold"
                >
                  Xem hợp đồng
                </router-link>

                <button
                  v-if="laDonLichSu(value.status)"
                  type="button"
                  class="btn btn-sm btn-primary fw-semibold"
                  :disabled="rebookingId === value.id"
                  v-on:click="thueLaiXe(value)"
                >
                  <span v-if="rebookingId === value.id" class="spinner-border spinner-border-sm me-1"></span>
                  Thuê lại
                </button>

                <button
                  type="button"
                  class="btn btn-sm btn-outline-secondary"
                  data-bs-toggle="modal"
                  data-bs-target="#detailBookingModal"
                  v-on:click="Object.assign(edit_booking, value)"
                >
                  Xem chi tiết
                </button>

                <button
                  v-if="coTheHuyDon(value.status)"
                  type="button"
                  class="btn btn-sm btn-outline-danger"
                  data-bs-toggle="modal"
                  data-bs-target="#cancelBookingModal"
                  v-on:click="Object.assign(xoa_booking, { id: value.id, tenXe: value.vehicle?.tenXe || '', ghi_chu: '' })"
                >
                  Hủy đơn
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="card border shadow-sm rounded-4 text-center p-5">
      <h5 class="fw-bold">{{ activeView === 'history' ? 'Chưa có lịch sử thuê xe nào' : 'Không có đơn đặt xe đang hoạt động' }}</h5>
      <p class="text-secondary mb-3">Hãy khám phá đội xe và đặt chuyến đi ngay!</p>
      <div>
        <router-link to="/tim-kiem-xe" class="btn btn-primary px-4">Tìm kiếm xe ngay</router-link>
      </div>
    </div>

    <!-- Modal Hủy Đơn (Bootstrap 5) -->
    <div class="modal fade" id="cancelBookingModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-danger text-white">
            <h5 class="modal-title text-white">Xác nhận hủy đơn #{{ xoa_booking.id }}</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="alert alert-light border small mb-3">
              <strong>Chính sách hủy đơn:</strong>
              <ul class="mb-0 ps-3 mt-1">
                <li>Chưa thanh toán: hủy tự do, không mất phí.</li>
                <li>Đã thanh toán/xác nhận: hủy trong 1h đầu hoặc trước nhận xe ≥ 7 ngày hoàn <strong>100%</strong>; trước ≥ 24h hoàn <strong>70%</strong>; dưới 24h liên hệ hotline.</li>
              </ul>
            </div>
            <label class="form-label fw-bold small">Lý do hủy đơn (tuỳ chọn)</label>
            <textarea v-model="xoa_booking.ghi_chu" rows="3" class="form-control" placeholder="Nhập lý do hủy..."></textarea>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Quay lại</button>
            <button type="button" class="btn btn-danger px-4 shadow-sm" :disabled="isSubmitting" data-bs-dismiss="modal" v-on:click="xoaBooking()">
              Xác nhận hủy đơn
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Chi Tiết Đơn (Bootstrap 5) -->
    <div class="modal fade" id="detailBookingModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">Chi tiết đơn #{{ edit_booking.id }} ({{ edit_booking.transfer_code }})</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body small">
            <div class="row g-3">
              <div class="col-6">
                <span class="text-secondary d-block">Trạng thái</span>
                <span class="badge rounded-pill mt-1" :class="layBadgeClass(edit_booking.status)">
                  {{ dinhDangTrangThai(edit_booking.status) }}
                </span>
              </div>
              <div class="col-6">
                <span class="text-secondary d-block">Tổng thanh toán</span>
                <strong class="fs-5 text-primary">{{ dinhDangTien(edit_booking.total_amount) }}đ</strong>
              </div>
              <div class="col-6">
                <span class="text-secondary d-block">Xe thuê</span>
                <strong>{{ edit_booking.vehicle?.tenXe }}</strong>
                <span v-if="edit_booking.vehicle?.bienSo" class="d-block text-secondary">Biển số: {{ edit_booking.vehicle.bienSo }}</span>
              </div>
              <div class="col-6">
                <span class="text-secondary d-block">Mã chuyển khoản</span>
                <strong class="font-monospace">{{ edit_booking.transfer_code }}</strong>
              </div>
              <div class="col-6">
                <span class="text-secondary d-block">Nhận xe</span>
                <strong>{{ dinhDangNgayGio(edit_booking.start_date) }}</strong>
              </div>
              <div class="col-6">
                <span class="text-secondary d-block">Trả xe</span>
                <strong>{{ dinhDangNgayGio(edit_booking.end_date) }}</strong>
              </div>
              <div v-if="edit_booking.ghi_chu" class="col-12">
                <span class="text-secondary d-block">Ghi chú / Hoàn tiền</span>
                <div class="bg-light border rounded p-2 mt-1">{{ edit_booking.ghi_chu }}</div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Đóng</button>
            <button
              v-if="laDonLichSu(edit_booking.status)"
              type="button"
              class="btn btn-primary px-4 shadow-sm"
              data-bs-dismiss="modal"
              v-on:click="thueLaiXe(edit_booking)"
            >
              Thuê lại
            </button>
            <router-link
              v-if="laDonHoatDong(edit_booking.status)"
              :to="{ name: 'ThanhToanBooking', params: { id: edit_booking.id } }"
              class="btn btn-primary px-4 shadow-sm"
              data-bs-dismiss="modal"
            >
              Đi tới Thanh toán / Hợp đồng
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

const ACTIVE_STATUSES = ['PENDING_PAYMENT', 'PAYMENT_MISMATCH', 'PAID', 'CONFIRMED', 'IN_PROGRESS']
const HISTORY_STATUSES = ['COMPLETED', 'CANCELLED', 'EXPIRED']

export default {
  data() {
    return {
      listBooking: [],
      edit_booking: {},
      xoa_booking: { id: null, tenXe: '', ghi_chu: '' },
      activeView: 'active',
      boLocTrangThai: 'ALL',
      tuKhoa: '',
      isLoading: false,
      isSubmitting: false,
      rebookingId: null,
      toastMessage: '',
      toastType: 'success',
      cacTabHoatDong: [
        { value: 'ALL', label: 'Tất cả' },
        { value: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
        { value: 'PAID', label: 'Đã thanh toán' },
        { value: 'CONFIRMED', label: 'Đã xác nhận' },
        { value: 'IN_PROGRESS', label: 'Đang thuê' }
      ],
      cacTabLichSu: [
        { value: 'ALL', label: 'Tất cả' },
        { value: 'COMPLETED', label: 'Hoàn thành' },
        { value: 'CANCELLED', label: 'Đã hủy' },
        { value: 'EXPIRED', label: 'Hết hạn' }
      ]
    }
  },
  created() {
    this.activeView = this.$route.query.tab === 'history' ? 'history' : 'active'
    this.getBooking()
  },
  watch: {
    '$route.query.tab'(newTab) {
      this.activeView = newTab === 'history' ? 'history' : 'active'
      this.boLocTrangThai = 'ALL'
    }
  },
  computed: {
    cacTabHienTai() {
      return this.activeView === 'history' ? this.cacTabLichSu : this.cacTabHoatDong
    },
    soDonHoatDong() {
      return this.demTheoTrangThai(ACTIVE_STATUSES)
    },
    soDonLichSu() {
      return this.demTheoTrangThai(HISTORY_STATUSES)
    },
    toastAlertClass() {
      if (this.toastType === 'danger') return 'alert-danger'
      if (this.toastType === 'warning') return 'alert-warning'
      return 'alert-success'
    },
    donDaLoc() {
      const keyword = this.tuKhoa.trim().toLowerCase()
      return this.listBooking.filter((don) => {
        if (this.activeView === 'active' && !this.laDonHoatDong(don.status)) return false
        if (this.activeView === 'history' && !this.laDonLichSu(don.status)) return false

        let hopTrangThai = false
        if (this.boLocTrangThai === 'ALL') {
          hopTrangThai = true
        } else if (this.activeView === 'active' && this.boLocTrangThai === 'PENDING_PAYMENT') {
          hopTrangThai = ['PENDING_PAYMENT', 'PAYMENT_MISMATCH'].includes(don.status)
        } else {
          hopTrangThai = don.status === this.boLocTrangThai
        }

        const hopTuKhoa =
          !keyword ||
          [String(don.id), don.transfer_code, don.vehicle?.tenXe, don.vehicle?.bienSo, don.vehicle?.maXe]
            .filter(Boolean)
            .some((val) => String(val).toLowerCase().includes(keyword))

        return hopTrangThai && hopTuKhoa
      })
    }
  },
  methods: {
    getBooking() {
      this.isLoading = true

      axios
        .get('http://127.0.0.1:8000/api/bookings', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
            Accept: 'application/json'
          }
        })
        .then((response) => {
          if (response.data.status == 1) {
            this.listBooking = response.data.data || []
          } else {
            this.toastType = 'danger'
            this.toastMessage = response.data.message || 'Không thể tải danh sách đơn.'
          }
        })
        .catch((error) => {
          this.toastType = 'danger'
          this.toastMessage = error.response?.data?.message || 'Không thể tải danh sách đơn.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    xoaBooking() {
      if (!this.xoa_booking.id) return
      this.isSubmitting = true
      this.toastMessage = ''

      axios
        .post(
          `http://127.0.0.1:8000/api/bookings/${this.xoa_booking.id}/cancel`,
          { ghi_chu: this.xoa_booking.ghi_chu || null },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
              Accept: 'application/json'
            }
          }
        )
        .then((response) => {
          if (response.data.status == 1) {
            this.toastType = 'success'
            this.toastMessage = response.data.message || 'Hủy đơn đặt xe thành công.'
            this.getBooking()
          } else {
            this.toastType = 'danger'
            this.toastMessage = response.data.message || 'Không thể hủy đơn đặt xe.'
          }
        })
        .catch((error) => {
          this.toastType = 'danger'
          this.toastMessage = error.response?.data?.message || 'Không thể hủy đơn đặt xe.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    thueLaiXe(don) {
      this.rebookingId = don.id
      this.toastMessage = ''

      axios
        .get(`http://127.0.0.1:8000/api/bookings/${don.id}/rebook-info`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
            Accept: 'application/json'
          }
        })
        .then((response) => {
          const info = response.data?.data
          const vehicle = info?.vehicle || don.vehicle
          const tinhTrang = String(info?.vehicle?.tinhTrang || '').trim().toLowerCase()
          const isReady =
            Boolean(info?.can_rebook) &&
            Boolean(info?.car_id) &&
            ['san_sang', 'sẵn sàng'].includes(tinhTrang)

          if (!isReady) {
            const tenXe = vehicle?.tenXe || `Xe #${don.car_id}`
            const bienSo = vehicle?.bienSo ? ` - ${vehicle.bienSo}` : ''
            this.toastType = 'warning'
            this.toastMessage =
              info?.reason ||
              `Xe ${tenXe}${bienSo} hiện không sẵn sàng để thuê lại. Vui lòng chọn xe khác hoặc thử lại sau.`
            window.scrollTo({ top: 0, behavior: 'smooth' })
            return
          }

          this.$router.push({
            name: 'ChiTietXe',
            params: { maXe: info.car_id },
            query: { rebookFrom: String(don.id) }
          })
        })
        .catch((error) => {
          this.toastType = 'danger'
          this.toastMessage =
            error.response?.data?.message || 'Không thể kiểm tra trạng thái xe để thuê lại.'
          window.scrollTo({ top: 0, behavior: 'smooth' })
        })
        .finally(() => {
          this.rebookingId = null
        })
    },
    chuyenCheDoXem(mode) {
      this.activeView = mode
      this.boLocTrangThai = 'ALL'
    },
    laDonHoatDong(status) {
      return ACTIVE_STATUSES.includes(status)
    },
    laDonLichSu(status) {
      return HISTORY_STATUSES.includes(status)
    },
    coTheHuyDon(status) {
      return ['PENDING_PAYMENT', 'PAYMENT_MISMATCH', 'PAID', 'CONFIRMED'].includes(status)
    },
    demTheoTrangThai(dsTrangThai) {
      return this.listBooking.filter((don) => dsTrangThai.includes(don.status)).length
    },
    dinhDangTrangThai(status) {
      const map = {
        PENDING_PAYMENT: 'Chờ thanh toán',
        PAID: 'Đã thanh toán',
        CONFIRMED: 'Đã xác nhận',
        IN_PROGRESS: 'Đang thuê',
        COMPLETED: 'Hoàn thành',
        PAYMENT_MISMATCH: 'Sai lệch số tiền',
        CANCELLED: 'Đã hủy',
        EXPIRED: 'Hết hạn thanh toán'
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
