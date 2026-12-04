<template>
  <div class="container py-4 py-lg-5 mr-enter">
    <div v-if="isLoading" class="card p-5 text-center">
      <span class="spinner-border spinner-border-sm text-secondary mx-auto mb-2"></span>
      <p class="text-secondary small mb-0">Đang tải thông tin thanh toán</p>
    </div>

    <div v-else-if="loadError" class="alert alert-danger p-4">
      <h2 class="h6 mb-1">Không thể tải thông tin đơn đặt xe</h2>
      <p class="small mb-3">{{ loadError }}</p>
      <router-link to="/tim-kiem-xe" class="btn btn-outline-secondary btn-sm">Quay lại đội xe</router-link>
    </div>

    <!-- Màn hình Đã thanh toán / Hợp đồng -->
    <div v-else-if="isPaid && booking" class="card mx-auto p-4 p-md-5" style="max-width: 680px;">
      <div class="mb-3">
        <span class="mr-status mr-status--ok">Đã xác thực thanh toán</span>
      </div>
      <h1 class="h2 mb-2">Đặt xe thành công</h1>
      <p class="text-secondary mb-4">
        Hệ thống đã đối soát giao dịch chuyển khoản cho đơn <span class="mr-mono text-dark">#{{ booking.id }}</span>.
      </p>

      <div class="bg-light rounded-3 p-4 mb-4" style="border: 1px solid var(--hairline);">
        <div class="d-flex justify-content-between align-items-center pb-3 mb-3" style="border-bottom: 1px solid var(--hairline);">
          <div>
            <span class="small text-secondary d-block mb-1">Mã hợp đồng</span>
            <span class="mr-plate">#HD-{{ booking.id }} · {{ booking.transfer_code }}</span>
          </div>
          <span class="mr-status mr-status--ok">{{ booking.status }}</span>
        </div>
        <div class="row g-3 small">
          <div class="col-12 col-sm-6">
            <span class="text-secondary d-block">Xe thuê</span>
            <strong>{{ booking.vehicle?.tenXe || 'Xe máy MotoRent' }}</strong>
            <span v-if="booking.vehicle?.bienSo" class="d-block mr-mono text-secondary mt-1">{{ booking.vehicle.bienSo }}</span>
          </div>
          <div class="col-12 col-sm-6">
            <span class="text-secondary d-block">Số tiền đã thanh toán</span>
            <strong class="fs-5 text-dark mr-mono">{{ dinhDangTien(booking.total_amount) }}đ</strong>
          </div>
          <div class="col-12 col-sm-6">
            <span class="text-secondary d-block">Nhận xe</span>
            <strong class="mr-mono">{{ dinhDangNgayGio(booking.start_date) }}</strong>
          </div>
          <div class="col-12 col-sm-6">
            <span class="text-secondary d-block">Trả xe</span>
            <strong class="mr-mono">{{ dinhDangNgayGio(booking.end_date) }}</strong>
          </div>
        </div>
      </div>

      <div class="d-flex flex-wrap gap-2">
        <router-link to="/don-dat-xe" class="btn btn-primary">Quản lý đơn đặt xe</router-link>
        <router-link to="/tim-kiem-xe" class="btn btn-outline-secondary">Quay lại đội xe</router-link>
      </div>
    </div>

    <!-- Màn hình Thanh toán VietQR -->
    <div v-else-if="booking">
      <div class="mr-page-header">
        <div>
          <p class="mr-page-context">Thanh toán đơn #{{ booking.id }}</p>
          <h1 class="mr-page-title">Chuyển khoản VietQR</h1>
        </div>
        <div class="px-3 py-2 rounded-3 d-flex align-items-center gap-3" :class="remainingSeconds <= 60 ? 'alert-danger' : 'bg-light'" style="border: 1px solid var(--hairline-strong);">
          <i class="bi bi-clock text-secondary"></i>
          <div>
            <span class="d-block text-secondary" style="font-size: 12px; line-height: 1.2;">Hạn giữ lịch</span>
            <strong class="fs-5 mr-mono">{{ formattedCountdown }}</strong>
          </div>
        </div>
      </div>

      <div v-if="booking.status === 'CANCELLED'" class="alert alert-info mb-4">
        <strong>Đơn đặt xe đã hủy</strong> — {{ booking.ghi_chu || 'Lịch xe đã được mở lại.' }}
      </div>

      <div v-else-if="booking.status === 'EXPIRED' || remainingSeconds <= 0" class="alert alert-danger d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <span>Đơn đặt xe đã quá hạn thanh toán 5 phút và lịch xe đã được giải phóng.</span>
        <router-link to="/tim-kiem-xe" class="btn btn-danger btn-sm">Đặt lại xe</router-link>
      </div>

      <div v-if="booking.status === 'PAYMENT_MISMATCH'" class="alert alert-warning mb-4">
        Số tiền chuyển khoản nhỏ hơn tổng tiền đơn. Vui lòng kiểm tra lại hoặc liên hệ nhân viên hỗ trợ.
      </div>

      <div class="row g-4 align-items-start">
        <div class="col-12 col-lg-7">
          <div class="card">
            <div class="card-body p-4">
              <div class="row g-4 align-items-center">
                <div class="col-12 col-md-6 text-center">
                  <div class="rounded-3 p-3 bg-light d-inline-block" style="border: 1px solid var(--hairline);">
                    <img :src="vietQrUrl" :alt="`Mã VietQR ${booking.transfer_code}`" class="img-fluid rounded-2" style="max-width: 260px;" />
                  </div>

                  <p class="small text-secondary mt-3 mb-3">
                    Quét mã QR đúng số tiền và nội dung, sau đó bấm xác thực giao dịch
                  </p>

                  <button
                    type="button"
                    class="btn btn-primary w-100"
                    :disabled="isVerifying || booking.status === 'CANCELLED'"
                    v-on:click="xacThucDaThanhToan()"
                  >
                    <span v-if="isVerifying" class="spinner-border spinner-border-sm me-2"></span>
                    {{ isVerifying ? 'Đang đối soát giao dịch' : 'Xác thực đã thanh toán' }}
                  </button>

                  <div v-if="toastMessage" class="alert small mt-3 mb-0 py-2 text-start" :class="toastType === 'success' ? 'alert-success' : 'alert-warning'" role="alert">
                    {{ toastMessage }}
                  </div>
                </div>

                <div class="col-12 col-md-6">
                  <h2 class="h6 mb-3">Thông tin chuyển khoản</h2>

                  <div class="rounded-3 p-3 mb-2" style="border: 1px solid var(--hairline);">
                    <span class="small text-secondary d-block">Ngân hàng thụ hưởng</span>
                    <strong>{{ paymentInfo.bank_code }}</strong>
                    <span class="small text-secondary d-block">{{ paymentInfo.account_name }}</span>
                  </div>

                  <div class="rounded-3 p-3 mb-2 d-flex justify-content-between align-items-center gap-2" style="border: 1px solid var(--hairline);">
                    <div>
                      <span class="small text-secondary d-block">Số tài khoản</span>
                      <strong class="fs-6 mr-mono">{{ paymentInfo.account_number }}</strong>
                    </div>
                    <button type="button" class="btn btn-sm btn-outline-secondary" v-on:click="saoChep(paymentInfo.account_number, 'account')">
                      {{ copiedField === 'account' ? 'Đã chép' : 'Sao chép' }}
                    </button>
                  </div>

                  <div class="rounded-3 p-3 mb-2 d-flex justify-content-between align-items-center gap-2" style="border: 1px solid var(--hairline);">
                    <div>
                      <span class="small text-secondary d-block">Số tiền</span>
                      <strong class="fs-5 mr-mono text-dark">{{ dinhDangTien(paymentInfo.amount) }}đ</strong>
                    </div>
                    <button type="button" class="btn btn-sm btn-outline-secondary" v-on:click="saoChep(String(paymentInfo.amount), 'amount')">
                      {{ copiedField === 'amount' ? 'Đã chép' : 'Sao chép' }}
                    </button>
                  </div>

                  <div class="rounded-3 p-3 d-flex justify-content-between align-items-center gap-2 bg-light" style="border: 1px solid var(--accent-border);">
                    <div>
                      <span class="small text-secondary d-block">Nội dung chuyển khoản</span>
                      <strong class="fs-5 mr-mono text-primary">{{ paymentInfo.description }}</strong>
                    </div>
                    <button type="button" class="btn btn-sm btn-primary" v-on:click="saoChep(paymentInfo.description, 'description')">
                      {{ copiedField === 'description' ? 'Đã chép' : 'Sao chép' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-lg-5">
          <div class="card mb-3">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h2 class="h6 mb-0">Tóm tắt đơn</h2>
              <span class="mr-status mr-status--warn">{{ booking.status }}</span>
            </div>
            <div class="card-body small">
              <div v-if="booking.vehicle" class="d-flex align-items-center gap-3 pb-3 mb-3" style="border-bottom: 1px solid var(--hairline);">
                <img v-if="booking.vehicle.hinhAnh" :src="booking.vehicle.hinhAnh" :alt="booking.vehicle.tenXe" class="rounded-2 bg-light p-1" style="width: 80px; height: 60px; object-fit: contain; border: 1px solid var(--hairline);" />
                <div>
                  <strong class="fs-6 d-block mb-1">{{ booking.vehicle.tenXe }}</strong>
                  <span class="mr-plate">{{ booking.vehicle.maXe }} · {{ booking.vehicle.bienSo }}</span>
                </div>
              </div>
              <div class="d-flex justify-content-between mb-2">
                <span class="text-secondary">Nhận xe</span>
                <strong class="mr-mono">{{ dinhDangNgayGio(booking.start_date) }}</strong>
              </div>
              <div class="d-flex justify-content-between mb-2">
                <span class="text-secondary">Trả xe</span>
                <strong class="mr-mono">{{ dinhDangNgayGio(booking.end_date) }}</strong>
              </div>
              <div class="d-flex justify-content-between pt-3 mt-2" style="border-top: 1px solid var(--hairline);">
                <span class="fw-semibold">Tổng thanh toán</span>
                <strong class="fs-5 mr-mono text-primary">{{ dinhDangTien(booking.total_amount) }}đ</strong>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-body small">
              <p class="text-secondary mb-3">
                Chuyển đúng số tiền tới <strong>{{ paymentInfo.bank_code }} {{ paymentInfo.account_number }}</strong> với nội dung <span class="mr-plate">{{ paymentInfo.description }}</span> rồi bấm xác thực để kích hoạt đơn ngay.
              </p>
              <router-link to="/don-dat-xe" class="btn btn-outline-secondary btn-sm w-100">Quay lại đơn đặt xe</router-link>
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
          if (Boolean(response.data?.status)) {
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
            this.loadError = response.data?.message || 'Không thể tải trạng thái đơn.'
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

          if (Boolean(response.data?.status)) {
            this.toastType = 'success'
            this.toastMessage = response.data?.message || 'Xác thực thanh toán thành công.'
            this.dungPolling()
          } else {
            this.toastType = 'warning'
            this.toastMessage =
              response.data?.message || 'Chưa tìm thấy giao dịch chuyển khoản phù hợp.'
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
