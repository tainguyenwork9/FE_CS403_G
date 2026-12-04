<template>
  <div class="container py-4 py-lg-5 mr-enter">
    <div class="mr-page-header">
      <div>
        <p class="mr-page-context">Tài khoản của tôi</p>
        <h1 class="mr-page-title">Đơn đặt xe và lịch sử thuê</h1>
        <p class="mr-page-subtitle">Theo dõi đơn đang hoạt động, xác nhận nhận trả xe, thanh toán phụ phí và đánh giá</p>
      </div>
      <div class="d-flex gap-2">
        <button type="button" class="btn btn-outline-secondary" :disabled="isLoading" v-on:click="getBooking()">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="bi bi-arrow-clockwise me-1"></i>
          Làm mới
        </button>
        <router-link to="/tim-kiem-xe" class="btn btn-primary">
          Đặt xe mới
        </router-link>
      </div>
    </div>

    <!-- 2 Tab chính: Đơn hoạt động & Lịch sử -->
    <div class="mr-filter-group mb-4">
      <button
        type="button"
        class="mr-filter-btn"
        :class="{ 'is-active': activeView === 'active' }"
        v-on:click="chuyenCheDoXem('active')"
      >
        Đơn đặt xe <span class="mr-mono ms-1 opacity-75">{{ soDonHoatDong }}</span>
      </button>
      <button
        type="button"
        class="mr-filter-btn"
        :class="{ 'is-active': activeView === 'history' }"
        v-on:click="chuyenCheDoXem('history')"
      >
        Lịch sử thuê <span class="mr-mono ms-1 opacity-75">{{ soDonLichSu }}</span>
      </button>
    </div>

    <!-- 4 thẻ số liệu thuần -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Đang hoạt động</span>
          <strong class="mr-stat-value">{{ soDonHoatDong }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Chờ thanh toán</span>
          <strong class="mr-stat-value">{{ demTheoTrangThai(['PENDING_PAYMENT', 'PAYMENT_MISMATCH']) }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Đã thanh toán / Đang thuê</span>
          <strong class="mr-stat-value">{{ demTheoTrangThai(['PAID', 'CONFIRMED', 'IN_PROGRESS']) }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Đã hoàn thành / Hủy / Hết hạn</span>
          <strong class="mr-stat-value">{{ soDonLichSu }}</strong>
        </div>
      </div>
    </div>

    <!-- Tìm kiếm & lọc -->
    <div class="card mb-4">
      <div class="card-body py-3">
        <div class="row g-3 align-items-center">
          <div class="col-12 col-lg-4">
            <div class="input-group">
              <span class="input-group-text"><i class="bi bi-search"></i></span>
              <input v-model="tuKhoa" type="search" class="form-control" placeholder="Tìm mã đơn, tên xe, biển số" />
            </div>
          </div>
          <div class="col-12 col-lg-8 d-flex justify-content-lg-end">
            <div class="mr-filter-group">
              <button
                v-for="tab in cacTabHienTai"
                :key="tab.value"
                type="button"
                class="mr-filter-btn"
                :class="{ 'is-active': boLocTrangThai === tab.value }"
                v-on:click="boLocTrangThai = tab.value"
              >
                {{ tab.label }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Thông báo thao tác -->
    <div v-if="toastMessage" class="alert mb-4 d-flex justify-content-between align-items-center" :class="toastAlertClass" role="alert">
      <span>{{ toastMessage }}</span>
      <button type="button" class="btn-close" v-on:click="toastMessage = ''"></button>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="card text-center p-5">
      <span class="spinner-border spinner-border-sm text-secondary mx-auto mb-2"></span>
      <p class="text-secondary small mb-0">Đang tải danh sách đơn đặt xe</p>
    </div>

    <!-- Danh sách đơn -->
    <div v-else-if="donDaLoc.length" class="d-flex flex-column gap-3">
      <div v-for="(value, index) in donDaLoc" :key="value.id || index" class="card p-4">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center pb-3 mb-3 gap-2" style="border-bottom: 1px solid var(--hairline);">
          <div class="d-flex align-items-center flex-wrap gap-2">
            <span class="fw-semibold mr-mono text-dark">#{{ value.id }}</span>
            <span class="mr-plate">{{ value.transfer_code }}</span>
            <span class="small text-secondary mr-mono">{{ dinhDangNgayGio(value.created_at) }}</span>
          </div>
          <div class="d-flex flex-wrap align-items-center gap-3">
            <span
              v-if="value.status === 'IN_PROGRESS' && value.handover_summary?.da_kiem_tra_tra_xe"
              class="mr-status mr-status--live"
            >
              Đã kiểm tra trả xe
            </span>
            <span
              v-else-if="value.status === 'IN_PROGRESS' && value.handover_summary?.kh_yeu_cau_tra"
              class="mr-status mr-status--warn"
            >
              Đã báo trả xe
            </span>
            <span class="mr-status" :class="layStatusClass(value.status)">
              {{ dinhDangTrangThai(value.status) }}
            </span>
          </div>
        </div>

        <!-- PB14: Chờ khách xác nhận nhận xe -->
        <div
          v-if="canXacNhanNhanXe(value)"
          class="alert alert-info d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3 py-2 small"
        >
          <div>
            <strong>Nhân viên đã lập biên bản bàn giao.</strong> Kiểm tra lại thông số xe và bấm xác nhận nhận xe để bắt đầu chuyến đi.
          </div>
          <button
            type="button"
            class="btn btn-sm btn-primary text-nowrap"
            v-on:click="moModalNhanXe(value)"
          >
            Xem biên bản và xác nhận
          </button>
        </div>

        <!-- PB17: Phụ phí chưa thanh toán -->
        <div
          v-if="value.surcharge_summary?.chua_thanh_toan > 0"
          class="alert alert-warning d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3 py-2 small"
        >
          <div>
            Đơn phát sinh phụ phí chưa thanh toán:
            <strong class="mr-mono text-dark">{{ dinhDangTien(value.surcharge_summary.chua_thanh_toan) }}đ</strong>
          </div>
          <button
            type="button"
            class="btn btn-sm btn-primary text-nowrap"
            v-on:click="moModalPhuPhi(value)"
          >
            Thanh toán phụ phí
          </button>
        </div>

        <div class="row g-4 align-items-center">
          <div class="col-12 col-md-5">
            <div class="d-flex align-items-center gap-3">
              <img
                v-if="value.vehicle?.hinhAnh"
                :src="value.vehicle.hinhAnh"
                :alt="value.vehicle?.tenXe"
                class="rounded-2 bg-light p-1"
                style="width: 92px; height: 68px; object-fit: contain; border: 1px solid var(--hairline);"
              />
              <div>
                <p class="small text-secondary mb-1">{{ value.vehicle?.hangXe || 'MotoRent' }} · {{ value.vehicle?.loaiXe || 'Xe máy' }}</p>
                <h2 class="h6 mb-1">{{ value.vehicle?.tenXe || `Xe #${value.car_id}` }}</h2>
                <span v-if="value.vehicle?.bienSo" class="mr-plate">{{ value.vehicle.maXe }} · {{ value.vehicle.bienSo }}</span>
              </div>
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="bg-light rounded-3 p-3 small" style="border: 1px solid var(--hairline);">
              <div class="d-flex justify-content-between mb-1">
                <span class="text-secondary">Nhận xe</span>
                <strong class="mr-mono">{{ dinhDangNgayGio(value.start_date) }}</strong>
              </div>
              <div class="d-flex justify-content-between mb-1">
                <span class="text-secondary">Trả xe</span>
                <strong class="mr-mono">{{ dinhDangNgayGio(value.end_date) }}</strong>
              </div>
              <div v-if="value.surcharge_summary?.tong_phu_phi > 0" class="d-flex justify-content-between pt-2 mt-2" style="border-top: 1px solid var(--hairline);">
                <span class="text-secondary">Phụ phí</span>
                <strong class="mr-mono">{{ dinhDangTien(value.surcharge_summary.tong_phu_phi) }}đ</strong>
              </div>
              <div v-if="value.ghi_chu" class="pt-2 mt-2 text-secondary" style="border-top: 1px solid var(--hairline);">
                {{ value.ghi_chu }}
              </div>
            </div>
          </div>

          <div class="col-12 col-md-3 text-md-end">
            <span class="small text-secondary d-block">Tổng tiền thuê</span>
            <strong class="fs-4 text-dark mr-mono d-block mb-3">{{ dinhDangTien(value.total_amount) }}đ</strong>

            <div class="d-flex flex-wrap justify-content-md-end gap-2">
              <router-link
                v-if="value.status === 'PENDING_PAYMENT' || value.status === 'PAYMENT_MISMATCH'"
                :to="{ name: 'ThanhToanBooking', params: { id: value.id } }"
                class="btn btn-sm btn-primary"
              >
                Thanh toán QR
              </router-link>

              <router-link
                v-else-if="['PAID', 'CONFIRMED', 'IN_PROGRESS'].includes(value.status)"
                :to="{ name: 'ThanhToanBooking', params: { id: value.id } }"
                class="btn btn-sm btn-outline-secondary"
              >
                Hợp đồng
              </router-link>

              <button
                v-if="canXacNhanNhanXe(value)"
                type="button"
                class="btn btn-sm btn-primary"
                v-on:click="moModalNhanXe(value)"
              >
                Xác nhận nhận xe
              </button>
              <button
                v-else-if="value.handover_summary"
                type="button"
                class="btn btn-sm btn-outline-secondary"
                v-on:click="moModalNhanXe(value)"
              >
                Biên bản
              </button>

              <button
                v-if="value.status === 'IN_PROGRESS' && !value.handover_summary?.kh_yeu_cau_tra"
                type="button"
                class="btn btn-sm btn-ink"
                v-on:click="moModalTraXe(value)"
              >
                Trả xe
              </button>

              <button
                v-if="value.surcharge_summary?.tong_phu_phi > 0"
                type="button"
                class="btn btn-sm"
                :class="value.surcharge_summary.chua_thanh_toan > 0 ? 'btn-primary' : 'btn-outline-secondary'"
                v-on:click="moModalPhuPhi(value)"
              >
                {{ value.surcharge_summary.chua_thanh_toan > 0 ? 'Thanh toán phụ phí' : 'Phụ phí' }}
              </button>

              <button
                v-if="value.status === 'COMPLETED' && !value.has_reviewed"
                type="button"
                class="btn btn-sm btn-ink"
                v-on:click="moModalDanhGia(value)"
              >
                Đánh giá dịch vụ
              </button>

              <button
                v-if="laDonLichSu(value.status)"
                type="button"
                class="btn btn-sm btn-primary"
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
                Chi tiết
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

        <!-- PB18: Hiển thị đánh giá đã gửi và phản hồi của cửa hàng -->
        <div v-if="value.status === 'COMPLETED' && value.has_reviewed && value.review" class="pt-3 mt-3 small" style="border-top: 1px solid var(--hairline);">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-1">
            <div class="d-flex align-items-center gap-2">
              <span class="fw-medium text-dark">Đánh giá của bạn</span>
              <span class="mr-mono text-primary">{{ value.review.so_sao }}/5 sao</span>
            </div>
            <span class="text-secondary mr-mono">{{ dinhDangNgayGio(value.review.created_at) }}</span>
          </div>
          <p v-if="value.review.noi_dung" class="mb-2 text-secondary">{{ value.review.noi_dung }}</p>
          <div v-if="value.review.phan_hoi" class="bg-light rounded-2 p-3" style="border-left: 2px solid var(--accent);">
            <span class="fw-medium text-dark d-block mb-1">Phản hồi từ MotoRent</span>
            <span class="text-secondary">{{ value.review.phan_hoi }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="card text-center p-5">
      <h2 class="h5 mb-2">{{ activeView === 'history' ? 'Chưa có lịch sử thuê xe' : 'Chưa có đơn đặt xe đang hoạt động' }}</h2>
      <p class="text-secondary small mb-3">Chọn xe đang sẵn sàng để tạo chuyến đi mới</p>
      <div>
        <router-link to="/tim-kiem-xe" class="btn btn-primary">Tìm xe ngay</router-link>
      </div>
    </div>

    <!-- Modal Hủy Đơn -->
    <div class="modal fade" id="cancelBookingModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Xác nhận hủy đơn #{{ xoa_booking.id }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="bg-light rounded-3 p-3 small mb-3" style="border: 1px solid var(--hairline);">
              <strong class="d-block mb-1">Chính sách hủy đơn</strong>
              <ul class="mb-0 ps-3 text-secondary">
                <li>Chưa thanh toán: hủy tự do, không mất phí.</li>
                <li>Đã thanh toán/xác nhận: hủy trong 1 giờ đầu hoặc trước nhận xe từ 7 ngày hoàn 100%, trước 24 giờ hoàn 70%, dưới 24 giờ liên hệ nhân viên.</li>
              </ul>
            </div>
            <label class="form-label">Lý do hủy đơn (tùy chọn)</label>
            <textarea v-model="xoa_booking.ghi_chu" rows="3" class="form-control" placeholder="Nhập lý do hủy"></textarea>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Quay lại</button>
            <button type="button" class="btn btn-danger" :disabled="isSubmitting" data-bs-dismiss="modal" v-on:click="xoaBooking()">
              Xác nhận hủy đơn
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Chi Tiết Đơn -->
    <div class="modal fade" id="detailBookingModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Chi tiết đơn #{{ edit_booking.id }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body small">
            <div class="row g-3">
              <div class="col-6">
                <span class="text-secondary d-block mb-1">Trạng thái</span>
                <span class="mr-status" :class="layStatusClass(edit_booking.status)">
                  {{ dinhDangTrangThai(edit_booking.status) }}
                </span>
              </div>
              <div class="col-6">
                <span class="text-secondary d-block mb-1">Tổng thanh toán</span>
                <strong class="fs-5 mr-mono text-dark">{{ dinhDangTien(edit_booking.total_amount) }}đ</strong>
              </div>
              <div class="col-6">
                <span class="text-secondary d-block mb-1">Xe thuê</span>
                <strong>{{ edit_booking.vehicle?.tenXe }}</strong>
                <span v-if="edit_booking.vehicle?.bienSo" class="d-block mr-mono text-secondary">{{ edit_booking.vehicle.bienSo }}</span>
              </div>
              <div class="col-6">
                <span class="text-secondary d-block mb-1">Mã chuyển khoản</span>
                <span class="mr-plate">{{ edit_booking.transfer_code }}</span>
              </div>
              <div class="col-6">
                <span class="text-secondary d-block mb-1">Nhận xe</span>
                <strong class="mr-mono">{{ dinhDangNgayGio(edit_booking.start_date) }}</strong>
              </div>
              <div class="col-6">
                <span class="text-secondary d-block mb-1">Trả xe</span>
                <strong class="mr-mono">{{ dinhDangNgayGio(edit_booking.end_date) }}</strong>
              </div>
              <div v-if="edit_booking.ghi_chu" class="col-12">
                <span class="text-secondary d-block mb-1">Ghi chú</span>
                <div class="bg-light rounded-2 p-2" style="border: 1px solid var(--hairline);">{{ edit_booking.ghi_chu }}</div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Đóng</button>
            <button
              v-if="laDonLichSu(edit_booking.status)"
              type="button"
              class="btn btn-primary"
              data-bs-dismiss="modal"
              v-on:click="thueLaiXe(edit_booking)"
            >
              Thuê lại
            </button>
            <router-link
              v-if="laDonHoatDong(edit_booking.status)"
              :to="{ name: 'ThanhToanBooking', params: { id: edit_booking.id } }"
              class="btn btn-primary"
              data-bs-dismiss="modal"
            >
              Thanh toán / Hợp đồng
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals Sprint 3 -->
    <NhanXeModal ref="nhanXeModal" modal-id="customerHandoverModal" mode="customer" v-on:updated="onModalUpdated" />
    <YeuCauTraXeModal ref="traXeModal" modal-id="customerRequestReturnModal" v-on:returned="onModalUpdated" />
    <XuLyPhuPhiModal ref="phuPhiModal" modal-id="customerSurchargeModal" mode="customer" v-on:updated="onModalUpdated" />
    <DanhGiaModal ref="danhGiaModal" modal-id="customerReviewModal" v-on:reviewed="onModalUpdated" />
  </div>
</template>

<script>
import axios from 'axios'
import NhanXeModal from '@/views/VanTai/NhanXeModal.vue'
import YeuCauTraXeModal from '@/views/MinhTai/YeuCauTraXeModal.vue'
import XuLyPhuPhiModal from '@/views/VanQuoc/XuLyPhuPhiModal.vue'
import DanhGiaModal from '@/views/SyTrong/DanhGiaModal.vue'

const ACTIVE_STATUSES = ['PENDING_PAYMENT', 'PAYMENT_MISMATCH', 'PAID', 'CONFIRMED', 'IN_PROGRESS']
const HISTORY_STATUSES = ['COMPLETED', 'CANCELLED', 'EXPIRED']

export default {
  components: {
    NhanXeModal,
    YeuCauTraXeModal,
    XuLyPhuPhiModal,
    DanhGiaModal
  },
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
          if (Boolean(response.data?.status)) {
            this.listBooking = response.data.data || []
          } else {
            this.toastType = 'danger'
            this.toastMessage = response.data?.message || 'Không thể tải danh sách đơn.'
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
    canXacNhanNhanXe(don) {
      return (
        don.status === 'CONFIRMED' &&
        Boolean(don.handover_summary?.nv_xac_nhan_giao) &&
        !don.handover_summary?.kh_xac_nhan_nhan
      )
    },
    moModalNhanXe(don) {
      this.$refs.nhanXeModal.open(don, 'customer')
    },
    moModalTraXe(don) {
      this.$refs.traXeModal.open(don)
    },
    moModalPhuPhi(don) {
      this.$refs.phuPhiModal.open(don, [], 'customer')
    },
    moModalDanhGia(don) {
      this.$refs.danhGiaModal.open(don)
    },
    onModalUpdated(payload) {
      if (payload?.message) {
        this.toastType = 'success'
        this.toastMessage = payload.message
      }
      this.getBooking()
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
          if (Boolean(response.data?.status)) {
            this.toastType = 'success'
            this.toastMessage = response.data?.message || 'Hủy đơn đặt xe thành công.'
            this.getBooking()
          } else {
            this.toastType = 'danger'
            this.toastMessage = response.data?.message || 'Không thể hủy đơn đặt xe.'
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
              `Xe ${tenXe}${bienSo} hiện không sẵn sàng để thuê lại.`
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
