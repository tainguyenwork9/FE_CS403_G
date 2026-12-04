<template>
  <div class="container py-4 py-lg-5 mr-enter">
    <div class="mr-page-header">
      <div>
        <p class="mr-page-context">Vận hành đơn hàng</p>
        <h1 class="mr-page-title">Quản lý đơn đặt xe</h1>
        <p class="mr-page-subtitle">Theo dõi trạng thái đơn, lập biên bản bàn giao 2 chiều và xử lý phụ phí</p>
      </div>
      <div class="d-flex gap-2">
        <router-link to="/quan-ly-tra-xe" class="btn btn-ink">
          Trả xe và kiểm tra
        </router-link>
        <button type="button" class="btn btn-outline-secondary" :disabled="isLoading" v-on:click="getBooking()">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="bi bi-arrow-clockwise me-1"></i>
          Làm mới
        </button>
      </div>
    </div>

    <!-- Thẻ số liệu thuần -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-md-4 col-lg-2">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Tổng đơn</span>
          <strong class="mr-stat-value">{{ summary.total }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Chờ thanh toán</span>
          <strong class="mr-stat-value">{{ summary.PENDING_PAYMENT + summary.PAYMENT_MISMATCH }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Đã thanh toán</span>
          <strong class="mr-stat-value">{{ summary.PAID }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Đã xác nhận</span>
          <strong class="mr-stat-value">{{ summary.CONFIRMED }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Đang thuê</span>
          <strong class="mr-stat-value">{{ summary.IN_PROGRESS }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Đã kết thúc</span>
          <strong class="mr-stat-value">{{ summary.COMPLETED + summary.CANCELLED + summary.EXPIRED }}</strong>
        </div>
      </div>
    </div>

    <!-- Thông báo -->
    <div v-if="toastMessage" class="alert mb-4 d-flex justify-content-between align-items-center" :class="toastType === 'success' ? 'alert-success' : 'alert-danger'" role="status">
      <span>{{ toastMessage }}</span>
      <button type="button" class="btn-close" v-on:click="toastMessage = ''"></button>
    </div>

    <!-- Card Danh sách đơn -->
    <div class="card">
      <div class="card-header">
        <form class="row g-3 align-items-center" v-on:submit.prevent="timKiemDon">
          <div class="col-12 col-lg-4">
            <div class="input-group">
              <span class="input-group-text"><i class="bi bi-search"></i></span>
              <input v-model="tuKhoa" type="search" class="form-control" placeholder="Tìm mã đơn, khách, biển số" />
              <button type="submit" class="btn btn-ink" :disabled="isLoading">Tìm</button>
            </div>
          </div>
          <div class="col-12 col-lg-8 d-flex justify-content-lg-end">
            <div class="mr-filter-group">
              <button
                v-for="tab in cacTabTrangThai"
                :key="tab.value"
                type="button"
                class="mr-filter-btn"
                :class="{ 'is-active': boLocTrangThai === tab.value }"
                v-on:click="chonTrangThaiLoc(tab.value)"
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
          <p class="text-secondary small mb-0">Đang tải danh sách đơn</p>
        </div>

        <div v-else-if="listBooking.length" class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Đơn hàng</th>
                <th>Khách hàng</th>
                <th>Xe thuê</th>
                <th>Thời gian</th>
                <th class="text-end">Tổng tiền</th>
                <th>Trạng thái</th>
                <th class="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(value, index) in listBooking" :key="value.id || index">
                <td class="small">
                  <div class="fw-medium mr-mono text-dark mb-1">#{{ value.id }}</div>
                  <span class="mr-plate">{{ value.transfer_code }}</span>
                </td>
                <td class="small">
                  <div class="fw-medium text-dark">{{ value.customer?.hoTen || `User #${value.user_id}` }}</div>
                  <div v-if="value.customer?.soDienThoai" class="mr-mono text-secondary">{{ value.customer.soDienThoai }}</div>
                </td>
                <td class="small">
                  <div class="fw-medium text-dark">{{ value.vehicle?.tenXe || `Xe #${value.car_id}` }}</div>
                  <div class="mr-mono text-secondary">
                    {{ value.vehicle?.maXe }}<span v-if="value.vehicle?.bienSo"> · {{ value.vehicle.bienSo }}</span>
                  </div>
                </td>
                <td class="small mr-mono text-nowrap">
                  <div>{{ dinhDangNgayGio(value.start_date) }}</div>
                  <div class="text-secondary">{{ dinhDangNgayGio(value.end_date) }}</div>
                </td>
                <td class="text-end text-nowrap">
                  <strong class="mr-mono text-dark d-block">{{ dinhDangTien(value.total_amount) }}đ</strong>
                  <span v-if="value.surcharge_summary?.chua_thanh_toan > 0" class="small mr-mono text-primary">
                    +{{ dinhDangTien(value.surcharge_summary.chua_thanh_toan) }}đ chưa thu
                  </span>
                  <span v-else-if="value.surcharge_summary?.tong_phu_phi > 0" class="small mr-mono text-secondary">
                    +{{ dinhDangTien(value.surcharge_summary.tong_phu_phi) }}đ phụ phí
                  </span>
                </td>
                <td class="small">
                  <span class="mr-status" :class="layStatusClass(value.status)">
                    {{ dinhDangTrangThai(value.status) }}
                  </span>
                  <div
                    v-if="value.status === 'CONFIRMED' && value.handover_summary?.nv_xac_nhan_giao && !value.handover_summary?.kh_xac_nhan_nhan"
                    class="text-secondary mt-1"
                    style="font-size: 12px;"
                  >
                    Chờ khách xác nhận nhận xe
                  </div>
                  <div
                    v-else-if="value.status === 'IN_PROGRESS' && value.handover_summary?.da_kiem_tra_tra_xe"
                    class="text-secondary mt-1"
                    style="font-size: 12px;"
                  >
                    Đã kiểm tra trả xe
                  </div>
                  <div
                    v-else-if="value.status === 'IN_PROGRESS' && value.handover_summary?.kh_yeu_cau_tra"
                    class="text-primary mt-1"
                    style="font-size: 12px;"
                  >
                    Khách đã báo trả xe
                  </div>
                </td>
                <td class="text-end text-nowrap">
                  <button
                    v-if="value.status === 'PAID' || value.status === 'CONFIRMED'"
                    type="button"
                    class="btn btn-primary btn-sm me-1"
                    :disabled="isSubmitting"
                    v-on:click="moModalBanGiao(value)"
                  >
                    {{ value.handover_summary?.nv_xac_nhan_giao ? 'Sửa biên bản' : 'Bàn giao xe' }}
                  </button>

                  <router-link
                    v-if="value.status === 'IN_PROGRESS'"
                    to="/quan-ly-tra-xe"
                    class="btn btn-ink btn-sm me-1"
                  >
                    Kiểm tra trả
                  </router-link>
                  <button
                    v-if="value.status === 'IN_PROGRESS' || (value.surcharge_summary?.count > 0)"
                    type="button"
                    class="btn btn-outline-secondary btn-sm me-1"
                    v-on:click="moModalPhuPhi(value)"
                  >
                    Phụ phí
                  </button>
                  <button
                    v-if="['IN_PROGRESS', 'COMPLETED'].includes(value.status) && value.handover_summary"
                    type="button"
                    class="btn btn-outline-secondary btn-sm me-1"
                    title="Xem biên bản giao nhận"
                    v-on:click="moModalBanGiao(value)"
                  >
                    <i class="bi bi-file-earmark-text"></i>
                  </button>
                  <button
                    v-if="!daKetThuc(value.status)"
                    type="button"
                    class="btn btn-outline-secondary btn-sm"
                    data-bs-toggle="modal"
                    data-bs-target="#editStaffBookingModal"
                    v-on:click="Object.assign(edit_booking, { id: value.id, transfer_code: value.transfer_code, status: value.status === 'PAID' ? 'CONFIRMED' : value.status, ghi_chu: value.ghi_chu || '' })"
                  >
                    Sửa
                  </button>
                  <span v-else-if="!value.handover_summary && !(value.surcharge_summary?.count > 0)" class="small text-secondary">
                    {{ value.status === 'EXPIRED' ? 'Hết hạn' : 'Kết thúc' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="text-center py-5 text-secondary small">
          Không tìm thấy đơn đặt xe nào phù hợp.
        </div>
      </div>

      <div v-if="pagination.last_page > 1" class="card-footer d-flex justify-content-between align-items-center">
        <span class="small text-secondary mr-mono">
          Trang {{ pagination.current_page }} / {{ pagination.last_page }} · {{ pagination.total }} đơn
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

    <!-- Modal Cập Nhật Trạng Thái -->
    <div class="modal fade" id="editStaffBookingModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Cập nhật đơn #{{ edit_booking.id }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Trạng thái mới</label>
              <select v-model="edit_booking.status" class="form-select">
                <option value="CONFIRMED">CONFIRMED — Đã xác nhận đơn</option>
                <option value="IN_PROGRESS">IN_PROGRESS — Đang giao xe / Đang thuê</option>
                <option value="COMPLETED">COMPLETED — Hoàn thành chuyến thuê</option>
                <option value="PAID">PAID — Đã thanh toán</option>
                <option value="CANCELLED">CANCELLED — Hủy đơn</option>
              </select>
            </div>
            <div class="mb-2">
              <label class="form-label">Ghi chú vận hành</label>
              <textarea v-model="edit_booking.ghi_chu" rows="3" class="form-control" placeholder="Nhập ghi chú xử lý hoặc lý do hủy"></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Hủy</button>
            <button
              type="button"
              class="btn btn-primary"
              :disabled="isSubmitting"
              data-bs-dismiss="modal"
              v-on:click="editBooking()"
            >
              Cập nhật
            </button>
          </div>
        </div>
      </div>
    </div>

    <NhanXeModal ref="nhanXeModal" modal-id="staffHandoverModal" mode="staff" v-on:updated="onModalUpdated" />
    <XuLyPhuPhiModal ref="phuPhiModal" modal-id="staffBookingSurchargeModal" mode="staff" v-on:updated="onModalUpdated" />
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
    layStatusClass(status) {
      if (['PAID', 'COMPLETED'].includes(status)) return 'mr-status--ok'
      if (['CONFIRMED', 'IN_PROGRESS'].includes(status)) return 'mr-status--live'
      if (status === 'PENDING_PAYMENT') return 'mr-status--warn'
      if (status === 'PAYMENT_MISMATCH') return 'mr-status--err'
      return 'mr-status--muted'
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
