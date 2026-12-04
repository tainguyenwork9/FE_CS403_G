<template>
  <div class="card border shadow-sm rounded-4 mt-4">
    <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
      <div>
        <h5 class="card-title fw-bold mb-0">
          <i class="bi bi-chat-square-quote text-primary me-2"></i>Đánh giá từ khách hàng
        </h5>
      </div>
      <span class="badge rounded-pill bg-warning-subtle text-warning-emphasis px-3 py-2">
        <i class="bi bi-star-fill text-warning me-1"></i>
        {{ summary.average_rating > 0 ? `${summary.average_rating} / 5` : 'Chưa có đánh giá' }}
        ({{ summary.total_reviews }} lượt)
      </span>
    </div>

    <div class="card-body">
      <div v-if="isLoading" class="text-center py-4">
        <span class="spinner-border spinner-border-sm text-primary me-2"></span>
        <span class="small text-secondary">Đang tải đánh giá của xe...</span>
      </div>

      <template v-else>
        <!-- Tổng quan số sao & phân bổ -->
        <div class="row g-3 align-items-center bg-light border rounded-3 p-3 mb-4">
          <div class="col-12 col-md-4 text-center border-end-md">
            <div class="display-5 fw-bold text-dark lh-1">
              {{ summary.average_rating > 0 ? summary.average_rating.toFixed(1) : '0.0' }}
            </div>
            <div class="my-2">
              <i
                v-for="s in 5"
                :key="s"
                class="bi me-1"
                :class="s <= Math.round(summary.average_rating) ? 'bi-star-fill text-warning' : 'bi-star text-secondary'"
              ></i>
            </div>
            <div class="small text-secondary">{{ summary.total_reviews }} đánh giá công khai</div>
          </div>

          <div class="col-12 col-md-8">
            <div v-for="star in [5, 4, 3, 2, 1]" :key="star" class="d-flex align-items-center gap-2 mb-1 small">
              <span class="text-nowrap fw-semibold" style="width: 44px;">{{ star }} <i class="bi bi-star-fill text-warning"></i></span>
              <div class="progress flex-grow-1" style="height: 8px;">
                <div
                  class="progress-bar bg-warning"
                  role="progressbar"
                  :style="{ width: tiLeSao(star) + '%' }"
                ></div>
              </div>
              <span class="text-secondary text-end" style="width: 36px;">
                {{ summary.rating_breakdown?.[String(star)] || 0 }}
              </span>
            </div>
          </div>
        </div>

        <!-- Danh sách đánh giá công khai -->
        <div v-if="listReview.length" class="d-flex flex-column gap-3">
          <div v-for="item in listReview" :key="item.id" class="border rounded-3 p-3">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <div>
                <strong class="d-block text-dark">{{ item.customer?.hoTen || 'Khách hàng MotoRent' }}</strong>
                <div>
                  <i
                    v-for="s in 5"
                    :key="s"
                    class="bi small me-1"
                    :class="s <= item.so_sao ? 'bi-star-fill text-warning' : 'bi-star text-secondary'"
                  ></i>
                </div>
              </div>
              <span class="small text-secondary text-nowrap">{{ dinhDangNgay(item.created_at) }}</span>
            </div>

            <p class="mb-0 small text-dark" style="white-space: pre-line;">
              {{ item.noi_dung || 'Khách hàng đã đánh giá chất lượng dịch vụ.' }}
            </p>

            <!-- Phản hồi chính thức của MotoRent -->
            <div v-if="item.phan_hoi" class="bg-primary-subtle border-start border-4 border-primary rounded-2 p-3 mt-3 small">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <strong class="text-primary">
                  <i class="bi bi-reply-fill me-1"></i>Phản hồi từ MotoRent
                  <span v-if="item.nhan_vien_phan_hoi_ten" class="fw-normal text-secondary">
                    ({{ item.nhan_vien_phan_hoi_ten }})
                  </span>
                </strong>
                <span v-if="item.ngay_phan_hoi" class="text-secondary" style="font-size: 0.78rem;">
                  {{ dinhDangNgay(item.ngay_phan_hoi) }}
                </span>
              </div>
              <div class="text-dark" style="white-space: pre-line;">{{ item.phan_hoi }}</div>
            </div>
          </div>
        </div>

        <div v-else class="text-center py-4 text-secondary small">
          <i class="bi bi-chat-dots fs-3 d-block mb-2"></i>
          Chưa có đánh giá nào cho mẫu xe này. Hãy trở thành khách hàng đầu tiên trải nghiệm và chia sẻ cảm nhận!
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

const API_BASE = 'http://127.0.0.1:8000/api'

export default {
  name: 'DanhGiaXeSection',
  props: {
    maXe: {
      type: [String, Number],
      required: true
    }
  },
  data() {
    return {
      listReview: [],
      summary: {
        total_reviews: 0,
        average_rating: 0,
        rating_breakdown: { '5': 0, '4': 0, '3': 0, '2': 0, '1': 0 }
      },
      isLoading: false
    }
  },
  created() {
    this.getReviews()
  },
  watch: {
    maXe() {
      this.getReviews()
    }
  },
  methods: {
    getReviews() {
      if (!this.maXe) return
      this.isLoading = true

      axios
        .get(`${API_BASE}/vehicles/${this.maXe}/reviews`, {
          headers: { Accept: 'application/json' }
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            const data = response.data.data || {}
            this.listReview = data.items || []
            if (data.summary) {
              this.summary = data.summary
            }
          }
        })
        .catch(() => {})
        .finally(() => {
          this.isLoading = false
        })
    },
    tiLeSao(star) {
      const total = Number(this.summary.total_reviews || 0)
      if (total <= 0) return 0
      const count = Number(this.summary.rating_breakdown?.[String(star)] || 0)
      return Math.round((count / total) * 100)
    },
    dinhDangNgay(isoString) {
      if (!isoString) return ''
      return new Date(isoString).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    }
  }
}
</script>

<style></style>
