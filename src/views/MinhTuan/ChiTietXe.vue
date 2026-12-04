<template>
  <div v-if="isLoading" class="container py-5 text-center">
    <span class="spinner-border text-primary" role="status"></span>
  </div>

  <div v-else-if="vehicleError" class="container py-5">
    <div class="alert alert-danger rounded-4" role="alert">{{ vehicleError }}</div>
  </div>

  <div v-else-if="xe" class="container py-4 py-lg-5">
    <nav aria-label="breadcrumb" class="mb-4">
      <ol class="breadcrumb small mb-0">
        <li class="breadcrumb-item"><router-link to="/tim-kiem-xe" class="text-primary">Tìm kiếm xe</router-link></li>
        <li class="breadcrumb-item active" aria-current="page">{{ xe.tenXe }}</li>
      </ol>
    </nav>

    <div v-if="rebookNotice" class="alert alert-info rounded-4 d-flex align-items-center justify-content-between gap-3 mb-4" role="status">
      <div>
        <i class="bi bi-arrow-repeat me-2"></i>
        <strong>Thuê lại từ đơn #{{ rebookSourceId }}:</strong> {{ rebookNotice }}
      </div>
      <button type="button" class="btn-close" v-on:click="rebookNotice = ''"></button>
    </div>

    <div class="row g-4 align-items-start">
      <div class="col-12 col-lg-7">
        <div class="card border shadow-sm rounded-4 overflow-hidden mb-4 bg-light p-3">
          <img :src="xe.hinhAnh" :alt="xe.tenXe" class="img-fluid w-100" style="height: 360px; object-fit: contain;" />
        </div>

        <div class="card border shadow-sm rounded-4">
          <div class="card-header bg-white py-3">
            <h5 class="card-title fw-bold mb-0">Thông số xe</h5>
          </div>
          <div class="card-body">
            <div class="row g-3">
              <div class="col-6 border-bottom pb-2">
                <span class="small text-secondary d-block">Hãng xe</span>
                <strong>{{ xe.hangXe }}</strong>
              </div>
              <div class="col-6 border-bottom pb-2">
                <span class="small text-secondary d-block">Loại xe</span>
                <strong>{{ xe.loaiXe }}</strong>
              </div>
              <div class="col-6 border-bottom pb-2">
                <span class="small text-secondary d-block">Biển số</span>
                <strong>{{ xe.bienSo }}</strong>
              </div>
              <div class="col-6 border-bottom pb-2">
                <span class="small text-secondary d-block">Màu sắc</span>
                <strong>{{ xe.mauSac }}</strong>
              </div>
              <div class="col-6">
                <span class="small text-secondary d-block">Năm sản xuất</span>
                <strong>{{ xe.namSanXuat }}</strong>
              </div>
              <div class="col-6">
                <span class="small text-secondary d-block">Tình trạng</span>
                <strong>{{ dinhDangTinhTrangXe(xe.tinhTrang) }}</strong>
              </div>
            </div>
          </div>
        </div>

        <!-- PB18: Đánh giá công khai theo xe (Đồng Sỹ Trọng) -->
        <DanhGiaXeSection :ma-xe="xe.maXe" />
      </div>

      <div class="col-12 col-lg-5">
        <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4">
          <div class="card-body p-4">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-3">
              <div>
                <p class="text-primary fw-semibold small mb-1">{{ xe.hangXe }} · {{ xe.loaiXe }}</p>
                <h1 class="h3 fw-bold mb-1">{{ xe.tenXe }}</h1>
                <p class="small text-secondary mb-1">Mã xe: {{ xe.maXe }}</p>
                <div class="small">
                  <span v-if="xe.review_count > 0" class="badge bg-warning-subtle text-warning-emphasis rounded-pill px-2 py-1">
                    <i class="bi bi-star-fill text-warning me-1"></i>
                    {{ Number(xe.average_rating || 0).toFixed(1) }} / 5 ({{ xe.review_count }} đánh giá)
                  </span>
                  <span v-else class="text-secondary">
                    <i class="bi bi-star me-1"></i>Chưa có đánh giá
                  </span>
                </div>
              </div>
              <span class="badge rounded-pill px-3 py-2" :class="layBadgeTinhTrangXe(xe.tinhTrang)">
                {{ dinhDangTinhTrangXe(xe.tinhTrang) }}
              </span>
            </div>

            <div class="bg-primary-subtle rounded-3 p-3 mb-4">
              <span class="small text-secondary d-block">Giá thuê mỗi ngày (24 giờ)</span>
              <strong class="text-primary fs-2 fw-bold">{{ dinhDangTien(xe.giaThue) }}đ</strong>
            </div>

            <div v-if="isMaintenance" class="alert alert-warning rounded-3 small mb-4">
              <i class="bi bi-tools me-2"></i>Xe hiện đang bảo trì, tạm thời chưa thể tạo đơn thuê mới.
            </div>

            <form v-on:submit.prevent="themBooking">
              <h6 class="fw-bold mb-3">Chọn thời gian thuê &amp; tuỳ chọn</h6>

              <div class="row g-3 mb-3">
                <div class="col-12 col-sm-6">
                  <label class="form-label small fw-bold">Thời gian nhận xe</label>
                  <input v-model="them_booking.start_date" type="datetime-local" class="form-control" :disabled="isMaintenance || isSubmitting" required />
                </div>
                <div class="col-12 col-sm-6">
                  <label class="form-label small fw-bold">Thời gian trả xe</label>
                  <input v-model="them_booking.end_date" type="datetime-local" class="form-control" :disabled="isMaintenance || isSubmitting" required />
                </div>
              </div>

              <div class="mb-3">
                <span class="form-label small fw-bold d-block mb-2">Tuỳ chọn đi kèm</span>
                <div v-for="item in danhSachTuyChon" :key="item.id" class="form-check d-flex justify-content-between align-items-center border rounded-3 px-3 py-2 mb-2">
                  <div>
                    <input :id="item.id" v-model="tuyChonDaChon" :value="item.id" class="form-check-input me-2" type="checkbox" :disabled="isMaintenance || isSubmitting" />
                    <label class="form-check-label small fw-medium" :for="item.id">{{ item.name }}</label>
                  </div>
                  <span class="small fw-semibold text-primary">
                    {{ item.price > 0 ? `+${dinhDangTien(item.price)}đ` : 'Miễn phí' }}
                  </span>
                </div>
              </div>

              <div class="bg-light rounded-3 p-3 mb-4 small">
                <div class="d-flex justify-content-between text-secondary mb-1">
                  <span>Thời lượng thuê (làm tròn 24h)</span>
                  <strong>{{ soNgayThue }} ngày</strong>
                </div>
                <div class="d-flex justify-content-between text-secondary mb-1">
                  <span>Tiền thuê xe</span>
                  <strong>{{ dinhDangTien(soNgayThue * Number(xe.giaThue || 0)) }}đ</strong>
                </div>
                <div class="d-flex justify-content-between text-secondary mb-2">
                  <span>Phí tuỳ chọn đi kèm</span>
                  <strong>{{ dinhDangTien(phiTuyChon) }}đ</strong>
                </div>
                <div class="d-flex justify-content-between align-items-center border-top pt-2">
                  <span class="fw-bold">Tổng thanh toán</span>
                  <strong class="fs-5 text-primary">{{ dinhDangTien(tongTienDuKien) }}đ</strong>
                </div>
              </div>

              <button type="submit" class="btn btn-primary btn-lg w-100 fw-semibold shadow-sm" :disabled="isSubmitting || isMaintenance">
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="bi bi-qr-code-scan me-2"></i>
                {{ isSubmitting ? 'Đang khởi tạo đơn...' : 'Tạo yêu cầu thuê xe' }}
              </button>
            </form>

            <div v-if="chuaDuyetHoSoError" class="alert alert-warning mt-3 mb-0 small rounded-3" role="alert">
              <div class="fw-bold mb-1"><i class="bi bi-shield-exclamation me-1"></i>Yêu cầu xác thực CCCD / GPLX</div>
              <p class="mb-2">{{ toastMessage }}</p>
              <router-link to="/ho-so-ca-nhan" class="btn btn-sm btn-warning fw-semibold">
                Đi tới xác thực hồ sơ ngay
              </router-link>
            </div>

            <div v-else-if="toastMessage" class="alert alert-danger mt-3 mb-0 small rounded-3" role="alert">
              {{ toastMessage }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="container py-5">
    <div class="alert alert-warning rounded-4">
      Không tìm thấy thông tin xe cần xem.
      <router-link to="/tim-kiem-xe" class="alert-link">Quay lại danh sách xe</router-link>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import DanhGiaXeSection from '@/views/SyTrong/DanhGiaXeSection.vue'

function getDefaultDateTimeString(addHours) {
  const date = new Date(Date.now() + addHours * 3600 * 1000)
  date.setMinutes(0, 0, 0)
  const tzOffset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16)
}

export default {
  components: {
    DanhGiaXeSection
  },
  data() {
    return {
      xe: null,
      them_booking: {
        start_date: getDefaultDateTimeString(2),
        end_date: getDefaultDateTimeString(26)
      },
      danhSachTuyChon: [
        { id: 'helmet_pair', name: '2 Mũ bảo hiểm đạt chuẩn + Áo mưa', price: 0 },
        { id: 'insurance', name: 'Gói bảo hiểm chuyến đi toàn diện', price: 30000 },
        { id: 'home_delivery', name: 'Giao xe tận nơi trong nội thành', price: 50000 }
      ],
      tuyChonDaChon: ['helmet_pair'],
      isLoading: false,
      isSubmitting: false,
      vehicleError: '',
      toastMessage: '',
      chuaDuyetHoSoError: false,
      rebookNotice: '',
      rebookSourceId: null
    }
  },
  created() {
    this.getXe()
  },
  computed: {
    isMaintenance() {
      return String(this.xe?.tinhTrang || '').toLowerCase() === 'bao_tri'
    },
    soNgayThue() {
      const start = new Date(this.them_booking.start_date)
      const end = new Date(this.them_booking.end_date)
      const diffMs = end.getTime() - start.getTime()
      if (Number.isNaN(diffMs) || diffMs <= 0) return 1
      return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
    },
    phiTuyChon() {
      return this.danhSachTuyChon
        .filter((opt) => this.tuyChonDaChon.includes(opt.id))
        .reduce((sum, opt) => sum + opt.price, 0)
    },
    tongTienDuKien() {
      const giaXe = Number(this.xe?.giaThue || 0)
      return this.soNgayThue * giaXe + this.phiTuyChon
    }
  },
  methods: {
    getXe() {
      this.isLoading = true
      this.vehicleError = ''

      axios
        .get(`http://127.0.0.1:8000/api/vehicles/${this.$route.params.maXe}`, {
          headers: { Accept: 'application/json' }
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            this.xe = response.data.data
            const sourceId = Number(this.$route.query.rebookFrom || 0)
            if (sourceId > 0 && localStorage.getItem('auth_token')) {
              this.getRebookInfo(sourceId)
            }
          } else {
            this.vehicleError = response.data.message || 'Không thể tải thông tin xe.'
          }
        })
        .catch((error) => {
          this.vehicleError =
            error.response?.data?.message || 'Không thể tải thông tin xe.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    getRebookInfo(sourceId) {
      axios
        .get(`http://127.0.0.1:8000/api/bookings/${sourceId}/rebook-info`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
            Accept: 'application/json'
          }
        })
        .then((response) => {
          const info = response.data?.data
          if (!info) return
          this.rebookSourceId = sourceId
          if (Array.isArray(info.options)) {
            const validIds = this.danhSachTuyChon.map((o) => o.id)
            this.tuyChonDaChon = info.options
              .map((opt) => (typeof opt === 'string' ? opt : opt?.id))
              .filter((id) => validIds.includes(id))
          }
          this.rebookNotice =
            'Đã điền sẵn xe và các tuỳ chọn đi kèm từ đơn trước. Vui lòng chọn thời gian nhận/trả xe mới.'
        })
        .catch(() => {})
    },
    themBooking() {
      this.toastMessage = ''
      this.chuaDuyetHoSoError = false

      if (!localStorage.getItem('auth_token')) {
        this.$router.push('/dang-nhap')
        return
      }

      const start = new Date(this.them_booking.start_date)
      const end = new Date(this.them_booking.end_date)
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
        this.toastMessage = 'Thời gian trả xe phải sau thời gian nhận xe.'
        return
      }

      this.isSubmitting = true
      const selectedOptions = this.danhSachTuyChon.filter((opt) =>
        this.tuyChonDaChon.includes(opt.id)
      )

      axios
        .post(
          'http://127.0.0.1:8000/api/bookings',
          {
            car_id: this.xe.maXe,
            start_date: this.them_booking.start_date,
            end_date: this.them_booking.end_date,
            options: selectedOptions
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
            const bookingData = response.data.data
            this.$router.push({
              name: 'ThanhToanBooking',
              params: { id: bookingData.id || bookingData.booking_id }
            })
          } else {
            this.toastMessage = response.data.message || 'Không thể khởi tạo đơn đặt xe.'
          }
        })
        .catch((error) => {
          if (error.response?.status === 403 && error.response?.data?.data?.verification_required) {
            this.chuaDuyetHoSoError = true
          }
          this.toastMessage =
            error.response?.data?.message || 'Không thể khởi tạo đơn đặt xe.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    dinhDangTinhTrangXe(tinhTrang) {
      const map = { san_sang: 'Sẵn sàng', dang_thue: 'Đang thuê', bao_tri: 'Đang bảo trì' }
      return map[tinhTrang] || tinhTrang
    },
    layBadgeTinhTrangXe(tinhTrang) {
      if (tinhTrang === 'san_sang' || tinhTrang === 'Sẵn sàng') return 'bg-success-subtle text-success-emphasis'
      if (tinhTrang === 'dang_thue') return 'bg-warning-subtle text-warning-emphasis'
      return 'bg-secondary-subtle text-secondary-emphasis'
    },
    dinhDangTien(gia) {
      return new Intl.NumberFormat('vi-VN').format(gia || 0)
    }
  }
}
</script>

<style></style>
