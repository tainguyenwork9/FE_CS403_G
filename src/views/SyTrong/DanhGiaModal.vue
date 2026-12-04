<template>
  <div ref="modalEl" class="modal fade" :id="modalId" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header bg-primary text-white">
          <h5 class="modal-title text-white fw-bold">
            <i class="bi bi-star-fill me-2"></i>Đánh giá dịch vụ — Đơn #{{ bookingInfo?.id }}
          </h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>

        <form v-on:submit.prevent="guiDanhGia()">
          <div class="modal-body">
            <div v-if="errorMessage" class="alert alert-danger small rounded-3">
              {{ errorMessage }}
            </div>

            <div v-if="bookingInfo" class="d-flex align-items-center gap-3 bg-light border rounded-3 p-3 mb-4">
              <img
                v-if="bookingInfo.vehicle?.hinhAnh"
                :src="bookingInfo.vehicle.hinhAnh"
                :alt="bookingInfo.vehicle?.tenXe"
                class="rounded border bg-white p-1"
                style="width: 72px; height: 54px; object-fit: contain;"
              />
              <div class="small">
                <div class="fw-bold text-dark fs-6">{{ bookingInfo.vehicle?.tenXe || `Xe #${bookingInfo.car_id}` }}</div>
                <div class="text-secondary">
                  {{ bookingInfo.vehicle?.maXe }}
                  <span v-if="bookingInfo.vehicle?.bienSo"> · {{ bookingInfo.vehicle.bienSo }}</span>
                </div>
              </div>
            </div>

            <div class="text-center mb-4">
              <label class="form-label fw-bold d-block mb-2">Trải nghiệm chuyến thuê xe của bạn thế nào?</label>
              <div class="d-inline-flex gap-2">
                <button
                  v-for="star in 5"
                  :key="star"
                  type="button"
                  class="btn btn-link p-1 text-decoration-none"
                  v-on:mouseenter="hoverSao = star"
                  v-on:mouseleave="hoverSao = 0"
                  v-on:click="form_danh_gia.so_sao = star"
                  :aria-label="`Chọn ${star} sao`"
                >
                  <i
                    class="bi fs-2"
                    :class="star <= (hoverSao || form_danh_gia.so_sao) ? 'bi-star-fill text-warning' : 'bi-star text-secondary'"
                  ></i>
                </button>
              </div>
              <div class="small fw-semibold text-primary mt-1">
                {{ nhanSoSao(hoverSao || form_danh_gia.so_sao) }} ({{ hoverSao || form_danh_gia.so_sao }}/5 sao)
              </div>
            </div>

            <div class="mb-2">
              <label class="form-label fw-bold small">Nhận xét chi tiết (tùy chọn)</label>
              <textarea
                v-model="form_danh_gia.noi_dung"
                rows="4"
                maxlength="2000"
                class="form-control"
                placeholder="Chia sẻ cảm nhận về chất lượng xe, thái độ phục vụ và quy trình giao nhận..."
              ></textarea>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Hủy</button>
            <button type="submit" class="btn btn-primary px-4 fw-semibold shadow-sm" :disabled="isSubmitting">
              <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-send me-1"></i>
              Gửi đánh giá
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
  name: 'DanhGiaModal',
  props: {
    modalId: {
      type: String,
      default: 'danhGiaModal'
    }
  },
  emits: ['reviewed'],
  data() {
    return {
      bookingInfo: null,
      form_danh_gia: {
        so_sao: 5,
        noi_dung: ''
      },
      hoverSao: 0,
      isSubmitting: false,
      errorMessage: ''
    }
  },
  methods: {
    open(booking) {
      this.bookingInfo = Object.assign({}, booking)
      this.form_danh_gia = {
        so_sao: 5,
        noi_dung: ''
      }
      this.hoverSao = 0
      this.errorMessage = ''
      Modal.getOrCreateInstance(this.$refs.modalEl).show()
    },
    guiDanhGia() {
      if (!this.bookingInfo?.id) return
      this.isSubmitting = true
      this.errorMessage = ''

      axios
        .post(
          `${API_BASE}/bookings/${this.bookingInfo.id}/review`,
          {
            so_sao: Number(this.form_danh_gia.so_sao),
            noi_dung: this.form_danh_gia.noi_dung.trim() || null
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
            Modal.getOrCreateInstance(this.$refs.modalEl).hide()
            this.$emit('reviewed', {
              message: response.data?.message || 'Cảm ơn bạn đã gửi đánh giá dịch vụ!',
              data: response.data?.data
            })
          } else {
            this.errorMessage = response.data?.message || 'Không thể gửi đánh giá.'
          }
        })
        .catch((error) => {
          const errors = error.response?.data?.errors
          this.errorMessage = errors
            ? Object.values(errors).flat().join(' ')
            : error.response?.data?.message || 'Không thể gửi đánh giá.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    nhanSoSao(soSao) {
      const map = {
        1: 'Rất không hài lòng',
        2: 'Chưa hài lòng',
        3: 'Bình thường',
        4: 'Hài lòng',
        5: 'Tuyệt vời'
      }
      return map[soSao] || 'Tuyệt vời'
    }
  }
}
</script>

<style></style>
