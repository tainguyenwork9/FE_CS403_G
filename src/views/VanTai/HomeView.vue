<template>
  <div class="mr-home">
    <!-- Scene Hero: Generated editorial scene on warm #f7f4ee canvas, text on calm left space -->
    <section class="mr-hero">
      <div class="mr-hero-media" aria-hidden="true">
        <img
          :src="heroScene"
          alt="Xe tay ga MotoRent đậu trên đường ven biển buổi sớm"
          class="mr-hero-img"
          fetchpriority="high"
        />
        <div class="mr-hero-scrim"></div>
      </div>

      <div class="container mr-hero-content mr-enter">
        <div class="mr-hero-copy">
          <h1 class="mr-hero-title">
            Thuê xe máy tự lái, rõ ràng từng cây số
          </h1>
          <p class="mr-hero-sub">
            Chọn chiếc xe đang sẵn sàng, thanh toán VietQR trong 5 phút và đối chiếu biên bản giao nhận 2 chiều ngay trên ứng dụng
          </p>
          <div class="d-flex flex-wrap align-items-center gap-3">
            <router-link to="/tim-kiem-xe" class="btn btn-primary btn-lg mr-hero-cta">
              Chọn xe thuê
            </router-link>
            <a href="#quy-trinh" class="btn btn-outline-secondary btn-lg mr-hero-cta">
              Xem quy trình
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Live Fleet Collection -->
    <section class="mr-section">
      <div class="container">
        <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4 pb-3 mr-section-head">
          <div>
            <p class="mr-section-meta mb-1">
              Đội xe sẵn sàng
              <span v-if="!isLoading && listXe.length" class="mr-mono ms-2">· {{ listXe.length }} xe</span>
            </p>
            <h2 class="mr-section-title mb-0">Xe máy có thể nhận ngay</h2>
          </div>
          <router-link to="/tim-kiem-xe" class="mr-text-link">
            Xem toàn bộ đội xe <i class="bi bi-arrow-right ms-1"></i>
          </router-link>
        </div>

        <div v-if="isLoading" class="mr-empty-panel text-center">
          <span class="spinner-border spinner-border-sm text-secondary mb-2" role="status"></span>
          <p class="text-secondary small mb-0">Đang tải danh sách xe sẵn sàng</p>
        </div>

        <div v-else-if="toastMessage" class="alert alert-danger" role="alert">
          {{ toastMessage }}
        </div>

        <div v-else-if="listXe.length" class="row g-4">
          <div v-for="(value, index) in listXe.slice(0, 6)" :key="value.maXe || index" class="col-12 col-md-6 col-lg-4">
            <VehicleCard :xe="value" image-height="216px" @chon-xe="goToDetail" />
          </div>
        </div>

        <div v-else class="mr-empty-panel text-center">
          <p class="text-secondary mb-0">Hiện chưa có xe nào ở trạng thái sẵn sàng</p>
        </div>
      </div>
    </section>

    <!-- 3-Step Rental Process -->
    <section id="quy-trinh" class="mr-section mr-section-bordered">
      <div class="container">
        <div class="mb-4 pb-3 mr-section-head">
          <p class="mr-section-meta mb-1">Quy trình thuê xe</p>
          <h2 class="mr-section-title mb-0">Ba bước từ lúc đặt đến lúc lăn bánh</h2>
        </div>

        <div class="row g-4">
          <div class="col-12 col-md-4">
            <div class="mr-step-item">
              <span class="mr-step-num mr-mono">01</span>
              <h3 class="mr-step-title">Xác thực giấy tờ và chọn xe</h3>
              <p class="mr-step-desc">
                Tải ảnh CCCD và GPLX một lần trong hồ sơ. Lọc đội xe theo loại, hãng và mức giá theo ngày 24 giờ.
              </p>
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="mr-step-item">
              <span class="mr-step-num mr-mono">02</span>
              <h3 class="mr-step-title">Giữ lịch bằng VietQR</h3>
              <p class="mr-step-desc">
                Hệ thống khóa lịch ngay khi tạo đơn và đối soát giao dịch chuyển khoản tự động qua SePay trong 5 phút.
              </p>
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="mr-step-item">
              <span class="mr-step-num mr-mono">03</span>
              <h3 class="mr-step-title">Biên bản giao nhận 2 chiều</h3>
              <p class="mr-step-desc">
                Kiểm tra số công-tơ-mét, mức xăng, phụ kiện và ảnh hiện trạng cùng nhân viên rồi xác nhận nhận xe ngay trên web.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Service Commitments -->
    <section id="cam-ket" class="mr-section mr-section-bordered">
      <div class="container">
        <div class="row g-4 align-items-start">
          <div class="col-12 col-lg-4">
            <p class="mr-section-meta mb-1">Cam kết vận hành</p>
            <h2 class="mr-section-title mb-2">Minh bạch trước và sau chuyến đi</h2>
            <p class="text-secondary small mb-0">
              Mọi mốc thời gian, chi phí thuê và phụ phí phát sinh đều được ghi nhận thành biên bản điện tử gắn với từng mã đơn.
            </p>
          </div>

          <div class="col-12 col-lg-8">
            <div class="mr-commit-list">
              <div class="mr-commit-row">
                <div class="mr-commit-label">Biên bản có ảnh đối chiếu</div>
                <div class="mr-commit-text">
                  Số km, mức xăng và danh mục mũ bảo hiểm, áo mưa, giấy tờ xe được lưu rõ lúc giao và đối chiếu lại khi trả.
                </div>
              </div>
              <div class="mr-commit-row">
                <div class="mr-commit-label">Chính sách hủy và phụ phí rõ ràng</div>
                <div class="mr-commit-text">
                  Hủy đơn trong giờ đầu hoặc trước 7 ngày hoàn 100%, trước 24 giờ hoàn 70%. Trả xe có 30 phút ân hạn trước khi tính quá giờ.
                </div>
              </div>
              <div class="mr-commit-row">
                <div class="mr-commit-label">Bảo dưỡng định kỳ theo trạng thái</div>
                <div class="mr-commit-text">
                  Xe có hư hỏng sau chuyến thuê tự động chuyển sang trạng thái bảo trì và tạm ngừng nhận đặt cho tới khi hoàn tất kiểm tra.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Quiet Closing Band -->
    <section class="mr-section">
      <div class="container">
        <div class="mr-closing-band">
          <div>
            <h2 class="mr-closing-title mb-1">Sẵn sàng cho hành trình tiếp theo</h2>
            <p class="text-secondary mb-0" style="font-size: 14px;">
              Kiểm tra danh sách xe đang trống lịch và đặt giữ chỗ ngay
            </p>
          </div>
          <router-link to="/tim-kiem-xe" class="btn btn-primary btn-lg">
            Tìm xe ngay
          </router-link>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import axios from 'axios'
import VehicleCard from '@/components/VehicleCard.vue'
import heroScene from '@/assets/hero-motorent.jpg'

export default {
  components: {
    VehicleCard
  },
  data() {
    return {
      heroScene,
      listXe: [],
      isLoading: false,
      toastMessage: ''
    }
  },
  created() {
    this.getXe()
  },
  methods: {
    getXe() {
      this.isLoading = true
      this.toastMessage = ''

      axios
        .get('http://127.0.0.1:8000/api/vehicles', {
          headers: { Accept: 'application/json' }
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            this.listXe = response.data.data || []
          } else {
            this.toastMessage = response.data?.message || 'Không thể tải danh sách xe.'
          }
        })
        .catch((error) => {
          this.toastMessage =
            error.response?.data?.message || 'Không thể kết nối đến máy chủ.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    goToDetail(xe) {
      this.$router.push({ name: 'ChiTietXe', params: { maXe: xe.maXe } })
    }
  }
}
</script>

<style scoped>
.mr-home {
  background-color: var(--bg-app);
}

.mr-hero {
  position: relative;
  background-color: var(--bg-warm);
  min-height: 540px;
  display: flex;
  align-items: center;
  overflow: hidden;
  border-bottom: 1px solid var(--hairline);
}

.mr-hero-media {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.mr-hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: right center;
  display: block;
}

.mr-hero-scrim {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, rgba(247, 244, 238, 0.96) 0%, rgba(247, 244, 238, 0.86) 38%, rgba(247, 244, 238, 0.12) 68%, rgba(247, 244, 238, 0) 100%),
    linear-gradient(180deg, rgba(247, 244, 238, 0) 76%, var(--bg-app) 100%);
}

.mr-hero-content {
  position: relative;
  z-index: 2;
  padding-top: 80px;
  padding-bottom: 88px;
}

.mr-hero-copy {
  max-width: 560px;
}

.mr-hero-title {
  font-size: 52px;
  font-weight: 500;
  line-height: 1.06;
  letter-spacing: -0.025em;
  color: var(--text-primary);
  margin: 0 0 20px;
}

.mr-hero-sub {
  font-size: 18px;
  font-weight: 400;
  line-height: 1.55;
  color: var(--text-secondary);
  max-width: 32rem;
  margin: 0 0 32px;
}

.mr-hero-cta {
  height: 46px;
  display: inline-flex;
  align-items: center;
  padding: 0 20px;
}

.mr-section {
  padding: 64px 0;
}

.mr-section-bordered {
  border-top: 1px solid var(--hairline);
}

.mr-section-head {
  border-bottom: 1px solid var(--hairline);
}

.mr-section-meta {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-muted);
}

.mr-section-title {
  font-size: 28px;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.mr-text-link {
  font-size: 14px;
  font-weight: 500;
  color: var(--accent-ink);
  transition: color var(--dur-fast) var(--ease);
}

.mr-text-link:hover {
  color: var(--text-primary);
}

.mr-empty-panel {
  background-color: var(--surface);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-md);
  padding: 48px 24px;
}

.mr-step-item {
  border-top: 1px solid var(--hairline-strong);
  padding-top: 20px;
}

.mr-step-num {
  display: inline-block;
  font-size: 12px;
  color: var(--accent-ink);
  margin-bottom: 12px;
}

.mr-step-title {
  font-size: 17px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.mr-step-desc {
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-secondary);
  margin: 0;
}

.mr-commit-list {
  border-top: 1px solid var(--hairline);
}

.mr-commit-row {
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 16px 24px;
  padding: 20px 0;
  border-bottom: 1px solid var(--hairline);
}

.mr-commit-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.mr-commit-text {
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.mr-closing-band {
  background-color: var(--surface-raised);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-lg);
  padding: 36px 40px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.mr-closing-title {
  font-size: 24px;
  font-weight: 500;
  letter-spacing: -0.015em;
  color: var(--text-primary);
}

@media (max-width: 991.98px) {
  .mr-hero {
    min-height: 460px;
  }

  .mr-hero-scrim {
    background:
      linear-gradient(180deg, rgba(247, 244, 238, 0.92) 0%, rgba(247, 244, 238, 0.82) 55%, rgba(247, 244, 238, 0.25) 100%);
  }

  .mr-hero-title {
    font-size: 36px;
  }

  .mr-hero-sub {
    font-size: 16px;
  }

  .mr-commit-row {
    grid-template-columns: 1fr;
    gap: 6px;
  }

  .mr-closing-band {
    padding: 24px;
  }
}
</style>
