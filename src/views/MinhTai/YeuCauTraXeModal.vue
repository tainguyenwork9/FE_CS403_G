<template>
  <div ref="modalEl" class="modal fade" :id="modalId" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header bg-primary text-white">
          <h5 class="modal-title text-white fw-bold">
            <i class="bi bi-arrow-return-left me-2"></i>Yêu cầu trả xe — Đơn #{{ bookingInfo?.id }}
          </h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>

        <form v-on:submit.prevent="guiYeuCauTraXe()">
          <div class="modal-body">
            <div v-if="errorMessage" class="alert alert-danger small rounded-3">
              {{ errorMessage }}
            </div>

            <div v-if="bookingInfo" class="bg-light border rounded-3 p-3 small mb-3">
              <div class="fw-bold text-dark mb-1">{{ bookingInfo.vehicle?.tenXe || `Xe #${bookingInfo.car_id}` }}</div>
              <div class="text-secondary mb-1">
                Biển số: <strong>{{ bookingInfo.vehicle?.bienSo || '—' }}</strong>
              </div>
              <div class="text-secondary">
                Hạn trả dự kiến: <strong>{{ dinhDangNgayGio(bookingInfo.end_date) }}</strong>
              </div>
            </div>

            <div v-if="dangTreHan" class="alert alert-warning small rounded-3 mb-3">
              <i class="bi bi-clock-history me-1"></i>
              <strong>Lưu ý trả trễ:</strong> Thời điểm hiện tại đã quá hạn trả xe hơn 30 phút. Hệ thống sẽ tính phụ phí quá giờ theo quy định khi nhân viên kiểm tra xe.
            </div>

            <div class="mb-2">
              <label class="form-label fw-bold small">Ghi chú trả xe (tùy chọn)</label>
              <textarea
                v-model="ghi_chu"
                rows="3"
                maxlength="1000"
                class="form-control"
                placeholder="VD: Tôi đang mang xe ra điểm giao dịch, xe chạy tốt..."
              ></textarea>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Đóng</button>
            <button type="submit" class="btn btn-primary px-4 fw-semibold shadow-sm" :disabled="isSubmitting">
              <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-send-check me-1"></i>
              Xác nhận trả xe
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { Modal } from 'bootstrap'

const API_BASE = 'http://127.0.0.1:8000/api'

export default {
  name: 'YeuCauTraXeModal',
  props: {
    modalId: {
      type: String,
      default: 'yeuCauTraXeModal'
    }
  },
  emits: ['returned'],
  data() {
    return {
      bookingInfo: null,
      ghi_chu: '',
      isSubmitting: false,
      errorMessage: ''
    }
  },
  computed: {
    dangTreHan() {
      if (!this.bookingInfo?.end_date) return false
      const due = new Date(this.bookingInfo.end_date).getTime()
      return Date.now() > due + 30 * 60 * 1000
    }
  },
  methods: {
    open(booking) {
      this.bookingInfo = Object.assign({}, booking)
      this.ghi_chu = ''
      this.errorMessage = ''
      Modal.getOrCreateInstance(this.$refs.modalEl).show()
    },
    guiYeuCauTraXe() {
      if (!this.bookingInfo?.id) return
      this.isSubmitting = true
      this.errorMessage = ''

      axios
        .post(
          `${API_BASE}/bookings/${this.bookingInfo.id}/request-return`,
          { ghi_chu: this.ghi_chu.trim() || null },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
              Accept: 'application/json'
            }
          }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            Modal.getOrCreateInstance(this.$refs.modalEl).hide()
            this.$emit('returned', {
              message: response.data?.message || 'Đã gửi yêu cầu trả xe thành công.',
              data: response.data?.data
            })
          } else {
            this.errorMessage = response.data?.message || 'Không thể gửi yêu cầu trả xe.'
          }
        })
        .catch((error) => {
          this.errorMessage =
            error.response?.data?.message || 'Không thể gửi yêu cầu trả xe.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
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
