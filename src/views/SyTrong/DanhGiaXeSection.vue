<template>
  <div class="card mt-4">
    <div class="card-header d-flex justify-content-between align-items-center">
      <h2 class="h6 mb-0">Đánh giá từ khách hàng</h2>
      <span class="mr-mono small text-secondary">
        <template v-if="summary.total_reviews > 0">
          {{ Number(summary.average_rating || 0).toFixed(1) }} / 5 · {{ summary.total_reviews }} lượt
        </template>
        <template v-else>Chưa có đánh giá</template>
      </span>
    </div>

    <div class="card-body">
      <div v-if="isLoading" class="text-center py-4">
        <span class="spinner-border spinner-border-sm text-secondary me-2"></span>
        <span class="small text-secondary">Đang tải đánh giá</span>
      </div>

      <template v-else>
        <div class="row g-3 align-items-center bg-light rounded-3 p-3 mb-4" style="border: 1px solid var(--hairline);">
          <div class="col-12 col-md-4 text-center">
            <div class="fs-1 fw-medium mr-mono text-dark lh-1">
              {{ summary.average_rating > 0 ? Number(summary.average_rating).toFixed(1) : '0.0' }}
            </div>
            <div class="my-2">
              <i
                v-for="s in 5"
                :key="s"
                class="bi me-1"
                :class="s <= Math.round(summary.average_rating) ? 'bi-star-fill text-primary' : 'bi-star text-secondary'"
                style="font-size: 13px;"
              ></i>
            </div>
            <div class="small text-secondary mr-mono">{{ summary.total_reviews }} đánh giá công khai</div>
          </div>

          <div class="col-12 col-md-8">
            <div v-for="star in [5, 4, 3, 2, 1]" :key="star" class="d-flex align-items-center gap-2 mb-1 small">
              <span class="mr-mono text-secondary text-nowrap" style="width: 36px;">{{ star }} sao</span>
              <div class="progress flex-grow-1 bg-white" style="height: 6px; border: 1px solid var(--hairline);">
                <div
                  class="progress-bar"
                  role="progressbar"
                  :style="{ width: tiLeSao(star) + '%', backgroundColor: star === 5 ? 'var(--accent)' : 'var(--text-primary)' }"
                ></div>
              </div>
              <span class="mr-mono text-secondary text-end" style="width: 28px;">
                {{ summary.rating_breakdown?.[String(star)] || 0 }}
              </span>
            </div>
          </div>
        </div>

        <div v-if="listReview.length" class="d-flex flex-column gap-3">
          <div v-for="item in listReview" :key="item.id" class="pb-3" style="border-bottom: 1px solid var(--hairline);">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <div>
                <strong class="d-block text-dark">{{ item.customer?.hoTen || 'Khách hàng MotoRent' }}</strong>
                <span class="mr-mono small text-primary">{{ item.so_sao }}/5 sao</span>
              </div>
              <span class="small mr-mono text-secondary text-nowrap">{{ dinhDangNgay(item.created_at) }}</span>
            </div>

            <p class="mb-0 small text-secondary" style="white-space: pre-line;">
              {{ item.noi_dung || 'Khách hàng đã gửi đánh giá dịch vụ.' }}
            </p>

            <div v-if="item.phan_hoi" class="bg-light rounded-2 p-3 mt-3 small" style="border-left: 2px solid var(--accent);">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <strong class="text-dark">
                  Phản hồi từ MotoRent
                  <span v-if="item.nhan_vien_phan_hoi_ten" class="fw-normal text-secondary">
                    · {{ item.nhan_vien_phan_hoi_ten }}
                  </span>
                </strong>
                <span v-if="item.ngay_phan_hoi" class="mr-mono text-secondary" style="font-size: 12px;">
                  {{ dinhDangNgay(item.ngay_phan_hoi) }}
                </span>
              </div>
              <div class="text-secondary" style="white-space: pre-line;">{{ item.phan_hoi }}</div>
            </div>
          </div>
        </div>

        <div v-else class="text-center py-4 text-secondary small">
          Chưa có đánh giá nào cho mẫu xe này.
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
