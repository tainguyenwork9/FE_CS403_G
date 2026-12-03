<template>
  <div class="container py-4 py-lg-5">
    <div v-if="isLoading" class="card border shadow-sm rounded-4 p-5 text-center">
      <span class="spinner-border text-primary mx-auto mb-3"></span>
      <p class="text-secondary mb-0">Đang tải thông tin thanh toán đơn đặt xe...</p>
    </div>

    <div v-else-if="loadError" class="alert alert-danger rounded-4 p-4">
      <h5 class="fw-bold mb-1">Không thể tải thông tin đơn đặt xe</h5>
      <p class="mb-3">{{ loadError }}</p>
      <router-link to="/tim-kiem-xe" class="btn btn-outline-danger btn-sm">Quay lại danh sách xe</router-link>
    </div>

    <!-- Màn hình Đặt xe thành công -->
    <div v-else-if="isPaid && booking" class="card border-top border-0 border-4 border-success shadow-sm rounded-4 mx-auto text-center p-4 p-md-5" style="max-width: 720px;">
      <div class="mb-3">
        <span class="badge rounded-pill bg-success-subtle text-success-emphasis px-3 py-2">
          <i class="bi bi-check2-circle me-1"></i>ĐÃ XÁC THỰC THANH TOÁN THÀNH CÔNG
        </span>
      </div>
      <h1 class="h2 fw-bold mb-2">Đặt xe thành công!</h1>
      <p class="text-secondary mb-4">
        Hệ thống đã đối soát giao dịch chuyển khoản cho đơn <strong>#{{ booking.id }}</strong>.
      </p>

      <div class="card bg-light border rounded-4 p-4 text-start mb-4">
        <div class="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
          <div>
            <span class="small text-secondary d-block">Mã hợp đồng / Mã đơn</span>
            <strong class="fs-5 text-primary">#HD-{{ booking.id }} ({{ booking.transfer_code }})</strong>
          </div>
          <span class="badge bg-success">{{ booking.status }}</span>
        </div>
        <div class="row g-3 small">
          <div class="col-12 col-sm-6">
            <span class="text-secondary d-block">Xe thuê</span>
            <strong>{{ booking.vehicle?.tenXe || 'Xe máy MotoRent' }}</strong>
            <span v-if="booking.vehicle?.bienSo" class="d-block text-secondary">Biển số: {{ booking.vehicle.bienSo }}</span>
          </div>
          <div class="col-12 col-sm-6">
            <span class="text-secondary d-block">Tổng tiền đã thanh toán</span>
            <strong class="text-success fs-5">{{ dinhDangTien(booking.total_amount) }}đ</strong>
          </div>
          <div class="col-12 col-sm-6">
            <span class="text-secondary d-block">Thời gian nhận xe</span>
            <strong>{{ dinhDangNgayGio(booking.start_date) }}</strong>
          </div>
          <div class="col-12 col-sm-6">
            <span class="text-secondary d-block">Thời gian trả xe</span>
            <strong>{{ dinhDangNgayGio(booking.end_date) }}</strong>
          </div>
        </div>
      </div>

      <div class="d-flex flex-wrap justify-content-center gap-2">
        <router-link to="/don-dat-xe" class="btn btn-primary px-4 fw-semibold">Quản lý đơn đặt xe của tôi</router-link>
        <router-link to="/tim-kiem-xe" class="btn btn-outline-secondary px-4">Tiếp tục khám phá đội xe</router-link>
      </div>
    </div>

    <!-- Màn hình Thanh toán VietQR -->
    <div v-else-if="booking" class="row g-4 align-items-start">
      <div class="col-12 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div>
          <p class="text-primary fw-semibold mb-1">THANH TOÁN ĐƠN ĐẶT XE #{{ booking.id }}</p>
          <h1 class="h3 fw-bold mb-0">Quét mã VietQR để thanh toán</h1>
        </div>
        <div class="px-3 py-2 rounded-3 border d-flex align-items-center gap-2" :class="remainingSeconds <= 60 ? 'bg-danger-subtle border-danger text-danger' : 'bg-warning-subtle border-warning text-dark'">
          <i class="bi bi-stopwatch fs-5"></i>
          <div>
            <span class="small d-block lh-1">Thời gian thanh toán (5 phút)</span>
            <strong class="fs-5">{{ formattedCountdown }}</strong>
          </div>
        </div>
      </div>

      <div v-if="booking.status === 'CANCELLED'" class="col-12">
        <div class="alert alert-secondary rounded-4 mb-0">
          <strong>Đơn đặt xe đã bị hủy (CANCELLED)</strong> — {{ booking.ghi_chu || 'Xe đã được mở lại.' }}
        </div>
      </div>

      <div v-else-if="booking.status === 'EXPIRED' || remainingSeconds <= 0" class="col-12">
        <div class="alert alert-danger rounded-4 d-flex justify-content-between align-items-center flex-wrap gap-2 mb-0">
          <div>
            <strong>Đơn đặt xe đã hết hạn thanh toán 5 phút (EXPIRED).</strong> Lịch xe đã được giải phóng.
          </div>
          <router-link to="/tim-kiem-xe" class="btn btn-danger btn-sm">Đặt lại xe</router-link>
        </div>
      </div>

      <div v-if="booking.status === 'PAYMENT_MISMATCH'" class="col-12">
        <div class="alert alert-warning rounded-4 mb-0">
          <strong>Cảnh báo sai lệch số tiền (PAYMENT_MISMATCH):</strong> Số tiền chuyển vào nhỏ hơn tổng tiền cần thanh toán.
        </div>
      </div>

      <div class="col-12 col-lg-7">
        <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4">
          <div class="card-body p-4">
            <div class="row g-4 align-items-center">
              <div class="col-12 col-md-6 text-center">
                <div class="border rounded-4 p-3 bg-light d-inline-block">
                  <img :src="vietQrUrl" :alt="`Mã VietQR ${booking.transfer_code}`" class="img-fluid rounded-3" style="max-width: 280px;" />
                </div>

                <p class="small text-secondary mt-3 mb-2">
                  Quét mã QR để chuyển khoản đúng số tiền và nội dung, sau đó nhấn nút xác thực bên dưới:
                </p>

                <div class="d-grid gap-2 mt-2">
                  <button
                    type="button"
                    class="btn btn-success py-2 fw-semibold shadow-sm"
                    :disabled="isVerifying || booking.status === 'CANCELLED'"
                    v-on:click="xacThucDaThanhToan()"
                  >
                    <span v-if="isVerifying" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="bi bi-shield-check me-1"></i>
                    {{ isVerifying ? 'Đang kiểm tra lịch sử giao dịch...' : 'Xác thực đã thanh toán' }}
                  </button>
                </div>

                <div v-if="toastMessage" class="alert small mt-3 mb-0 py-2 text-start" :class="toastType === 'success' ? 'alert-success' : 'alert-warning'" role="alert">
                  {{ toastMessage }}
                </div>
              </div>

              <div class="col-12 col-md-6">
                <h6 class="fw-bold text-uppercase text-secondary mb-3">Thông tin chuyển khoản</h6>

                <div class="border rounded-3 p-3 mb-3">
                  <span class="small text-secondary d-block">Ngân hàng thụ hưởng</span>
                  <strong>{{ paymentInfo.bank_code }}</strong>
                  <span class="small text-secondary d-block">Chủ TK: {{ paymentInfo.account_name }}</span>
                </div>

                <div class="border rounded-3 p-3 mb-3 d-flex justify-content-between align-items-center gap-2">
                  <div>
                    <span class="small text-secondary d-block">Số tài khoản</span>
                    <strong class="fs-5 font-monospace">{{ paymentInfo.account_number }}</strong>
                  </div>
                  <button type="button" class="btn btn-sm btn-outline-primary" v-on:click="saoChep(paymentInfo.account_number, 'account')">
                    {{ copiedField === 'account' ? 'Đã chép' : 'Copy' }}
                  </button>
                </div>

                <div class="border rounded-3 p-3 mb-3 d-flex justify-content-between align-items-center gap-2">
                  <div>
                    <span class="small text-secondary d-block">Số tiền thanh toán</span>
                    <strong class="fs-5 text-primary">{{ dinhDangTien(paymentInfo.amount) }}đ</strong>
                  </div>
                  <button type="button" class="btn btn-sm btn-outline-primary" v-on:click="saoChep(String(paymentInfo.amount), 'amount')">
                    {{ copiedField === 'amount' ? 'Đã chép' : 'Copy' }}
                  </button>
                </div>

                <div class="border border-primary-subtle bg-primary-subtle rounded-3 p-3 d-flex justify-content-between align-items-center gap-2">
                  <div>
                    <span class="small text-secondary d-block">Nội dung chuyển khoản (Bắt buộc)</span>
                    <strong class="fs-5 text-primary font-monospace">{{ paymentInfo.description }}</strong>
                  </div>
                  <button type="button" class="btn btn-sm btn-primary" v-on:click="saoChep(paymentInfo.description, 'description')">
                    {{ copiedField === 'description' ? 'Đã chép' : 'Copy' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-lg-5">
        <div class="card border shadow-sm rounded-4 mb-4">
          <div class="card-header bg-white d-flex justify-content-between align-items-center py-3">
            <h5 class="card-title fw-bold mb-0">Tóm tắt đơn đặt xe</h5>
            <span class="badge bg-warning-subtle text-warning-emphasis">{{ booking.status }}</span>
          </div>
          <div class="card-body small">
            <div v-if="booking.vehicle" class="d-flex align-items-center gap-3 pb-3 mb-3 border-bottom">
              <img v-if="booking.vehicle.hinhAnh" :src="booking.vehicle.hinhAnh" :alt="booking.vehicle.tenXe" class="rounded border bg-light p-1" style="width: 84px; height: 64px; object-fit: contain;" />
              <div>
                <strong class="fs-6 d-block">{{ booking.vehicle.tenXe }}</strong>
                <span class="text-secondary">{{ booking.vehicle.maXe }} · {{ booking.vehicle.bienSo }}</span>
              </div>
            </div>
            <div class="d-flex justify-content-between mb-2">
              <span class="text-secondary">Nhận xe:</span>
              <strong>{{ dinhDangNgayGio(booking.start_date) }}</strong>
            </div>
            <div class="d-flex justify-content-between mb-2">
              <span class="text-secondary">Trả xe:</span>
              <strong>{{ dinhDangNgayGio(booking.end_date) }}</strong>
            </div>
            <div class="d-flex justify-content-between border-top pt-3 mt-2">
              <span class="fw-bold fs-6">Tổng thanh toán:</span>
              <strong class="fs-5 text-primary">{{ dinhDangTien(booking.total_amount) }}đ</strong>
            </div>
          </div>
        </div>

        <div class="card border shadow-sm rounded-4">
          <div class="card-body">
            <h6 class="fw-bold mb-2"><i class="bi bi-info-circle text-primary me-1"></i>Hướng dẫn xác nhận</h6>
            <p class="small text-secondary mb-3">
              Sau khi chuyển khoản thành công tới tài khoản <strong>MBBank - {{ paymentInfo.account_number }}</strong> với nội dung <strong>{{ paymentInfo.description }}</strong>, hãy bấm nút <strong>"Xác thực đã thanh toán"</strong> để hệ thống quét lịch sử chuyển tiền và kích hoạt đơn ngay lập tức.
            </p>
            <div class="d-grid gap-2">
              <router-link to="/don-dat-xe" class="btn btn-outline-secondary btn-sm">Quay lại Quản lý đơn</router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  data() {
    return {
      booking: null,
      isLoading: false,
      loadError: '',
      isVerifying: false,
      toastMessage: '',
      toastType: 'warning',
      copiedField: '',
      remainingSeconds: 300,
      pollingTimer: null,
      countdownTimer: null
    }
  },
  created() {
    this.getBookingStatus(true)
  },
  beforeUnmount() {
    this.dungPolling()
  },
  computed: {
    isPaid() {
      return Boolean(
        this.booking &&
          (this.booking.is_paid ||
            ['PAID', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED'].includes(this.booking.status))
      )
    },
    isStoppedStatus() {
      return Boolean(
        this.booking &&
          ['PAID', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'EXPIRED', 'CANCELLED'].includes(
            this.booking.status
          )
      )
    },
    paymentInfo() {
      const amount = Math.round(Number(this.booking?.total_amount || 0))
      const description = this.booking?.transfer_code || `THUEXE${this.booking?.id || ''}`
      return {
        bank_code: this.booking?.payment_info?.bank_code || 'MBBank',
        account_number: this.booking?.payment_info?.account_number || '6352083860228',
        account_name: this.booking?.payment_info?.account_name || 'NGUYEN LE MINH TUAN',
        amount: this.booking?.payment_info?.amount || amount,
        description: this.booking?.payment_info?.description || description
      }
    },
    vietQrUrl() {
      if (this.booking?.payment_info?.qr_url) return this.booking.payment_info.qr_url
      const bank = encodeURIComponent(String(this.paymentInfo.bank_code))
      const acc = encodeURIComponent(String(this.paymentInfo.account_number))
      const amount = encodeURIComponent(String(this.paymentInfo.amount))
      const des = encodeURIComponent(String(this.paymentInfo.description))
      const holder = encodeURIComponent(String(this.paymentInfo.account_name))
      return `https://vietqr.app/img?bank=${bank}&acc=${acc}&template=compact&amount=${amount}&des=${des}&showinfo=true&holder=${holder}`
    },
    formattedCountdown() {
      const total = Math.max(0, this.remainingSeconds)
      const minutes = String(Math.floor(total / 60)).padStart(2, '0')
      const seconds = String(total % 60).padStart(2, '0')
      return `${minutes}:${seconds}`
    }
  },
  methods: {
    getBookingStatus(isInitial) {
      if (isInitial) {
        this.isLoading = true
        this.loadError = ''
      }

      axios
        .get(`http://127.0.0.1:8000/api/bookings/${this.$route.params.id}/status`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
            Accept: 'application/json'
          }
        })
        .then((response) => {
          if (response.data.status == 1) {
            this.booking = response.data.data
            if (typeof this.booking?.remaining_seconds === 'number') {
              this.remainingSeconds = this.booking.remaining_seconds
            }
            if (this.isStoppedStatus) {
              this.dungPolling()
            } else if (isInitial) {
              this.batDauPolling()
            }
          } else if (isInitial) {
            this.loadError = response.data.message || 'Không thể tải trạng thái đơn.'
          }
        })
        .catch((error) => {
          if (isInitial) {
            this.loadError = error.response?.data?.message || 'Không thể tải trạng thái đơn.'
          }
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    xacThucDaThanhToan() {
      if (!this.booking) return
      this.isVerifying = true
      this.toastMessage = ''

      axios
        .post(
          `http://127.0.0.1:8000/api/bookings/${this.booking.id}/verify-payment`,
          {},
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
              Accept: 'application/json'
            }
          }
        )
        .then((response) => {
          if (response.data.data) {
            this.booking = response.data.data
            if (typeof this.booking?.remaining_seconds === 'number') {
              this.remainingSeconds = this.booking.remaining_seconds
            }
          }

          if (response.data.status == 1) {
            this.toastType = 'success'
            this.toastMessage = response.data.message || 'Xác thực thanh toán thành công!'
            this.dungPolling()
          } else {
            this.toastType = 'warning'
            this.toastMessage =
              response.data.message || 'Chưa tìm thấy giao dịch chuyển khoản phù hợp.'
          }
        })
        .catch((error) => {
          if (error.response?.data?.data) {
            this.booking = error.response.data.data
          }
          this.toastType = 'warning'
          this.toastMessage =
            error.response?.data?.message || 'Không thể kiểm tra lịch sử giao dịch lúc này.'
        })
        .finally(() => {
          this.isVerifying = false
        })
    },
    batDauPolling() {
      this.dungPolling()
      this.pollingTimer = setInterval(() => {
        if (!this.isStoppedStatus) {
          this.getBookingStatus(false)
        }
      }, 5000)

      this.countdownTimer = setInterval(() => {
        if (this.remainingSeconds > 0 && !this.isStoppedStatus) {
          this.remainingSeconds -= 1
          if (this.remainingSeconds === 0) {
            this.getBookingStatus(false)
          }
        }
      }, 1000)
    },
    dungPolling() {
      if (this.pollingTimer) {
        clearInterval(this.pollingTimer)
        this.pollingTimer = null
      }
      if (this.countdownTimer) {
        clearInterval(this.countdownTimer)
        this.countdownTimer = null
      }
    },
    saoChep(giaTri, tenTruong) {
      navigator.clipboard.writeText(giaTri).then(() => {
        this.copiedField = tenTruong
        setTimeout(() => {
          if (this.copiedField === tenTruong) this.copiedField = ''
        }, 2000)
      })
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
