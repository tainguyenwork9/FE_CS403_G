<template>
  <div class="container py-4 py-lg-5">
    <!-- Hero Section -->
    <section class="card border-0 shadow-sm rounded-4 mb-5 overflow-hidden bg-light">
      <div class="card-body p-4 p-lg-5">
        <div class="row g-4 align-items-center">
          <div class="col-12 col-lg-6">
            <span class="badge rounded-pill bg-primary-subtle text-primary px-3 py-2 mb-3">
              THUÊ XE MÁY TIỆN LỢI • 24/7
            </span>
            <h1 class="display-5 fw-bold mb-3">
              Di chuyển nhanh hơn cùng <span class="text-primary">MotoRent</span>
            </h1>
            <p class="text-secondary fs-5 mb-4">
              Dịch vụ cho thuê xe máy hiện đại, an toàn và tối ưu chi phí cho du lịch, công việc và di chuyển hàng ngày.
            </p>
            <div class="d-flex flex-wrap gap-2 mb-4">
              <router-link to="/tim-kiem-xe" class="btn btn-primary btn-lg px-4 fw-semibold shadow-sm">
                Tìm xe ngay
              </router-link>
              <router-link to="/dang-ky" class="btn btn-outline-primary btn-lg px-4 fw-semibold">
                Đăng ký
              </router-link>
            </div>
            <div class="row g-3 text-center text-sm-start">
              <div class="col-4">
                <strong class="fs-4 d-block text-dark">1200+</strong>
                <span class="small text-secondary">Khách hàng</span>
              </div>
              <div class="col-4">
                <strong class="fs-4 d-block text-dark">4.9/5</strong>
                <span class="small text-secondary">Đánh giá</span>
              </div>
              <div class="col-4">
                <strong class="fs-4 d-block text-dark">150+</strong>
                <span class="small text-secondary">Xe sẵn sàng</span>
              </div>
            </div>
          </div>

          <div class="col-12 col-lg-6">
            <div class="position-relative">
              <img
                src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=85"
                alt="MotoRent motorcycle rental"
                class="img-fluid rounded-4 shadow w-100"
                style="height: 380px; object-fit: cover;"
              />
              <div class="position-absolute bottom-0 start-0 m-3 bg-white rounded-3 shadow px-3 py-2">
                <span class="small text-secondary d-block">Giá từ</span>
                <strong class="text-primary">120.000đ/ngày</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Bộ sưu tập xe -->
    <section class="mb-5">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-4">
        <div>
          <span class="badge rounded-pill bg-primary-subtle text-primary mb-2">BỘ SƯU TẬP</span>
          <h2 class="h3 fw-bold mb-0">Xe máy phổ biến nhất</h2>
        </div>
        <router-link to="/tim-kiem-xe" class="btn btn-outline-primary btn-sm rounded-pill px-3">
          Xem tất cả
        </router-link>
      </div>

      <div v-if="isLoading" class="card border shadow-sm rounded-4 p-5 text-center">
        <span class="spinner-border text-primary mx-auto mb-3" role="status"></span>
        <p class="text-secondary mb-0">Đang tải danh sách xe...</p>
      </div>

      <div v-else-if="toastMessage" class="alert alert-danger rounded-4" role="alert">
        {{ toastMessage }}
      </div>

      <div v-else-if="listXe.length" class="row g-4">
        <div v-for="(value, index) in listXe" :key="index" class="col-12 col-md-6 col-lg-4">
          <VehicleCard :xe="value" image-height="220px" @chon-xe="goToDetail" />
        </div>
      </div>

      <div v-else class="card border shadow-sm rounded-4 p-5 text-center text-secondary">
        Hiện chưa có xe sẵn sàng cho thuê.
      </div>
    </section>

    <!-- Vì sao chọn -->
    <section id="why-us" class="mb-5">
      <div class="text-center mb-4">
        <span class="badge rounded-pill bg-primary-subtle text-primary mb-2">VÌ SAO CHỌN</span>
        <h2 class="h3 fw-bold">Đặt xe thật dễ, đúng chuẩn</h2>
      </div>
      <div class="row g-4">
        <div class="col-12 col-md-4">
          <div class="card h-100 border shadow-sm rounded-4 p-4">
            <h3 class="h5 fw-bold mb-2"><i class="bi bi-lightning-charge text-primary me-2"></i>Nhận xe nhanh</h3>
            <p class="text-secondary mb-0">Hỗ trợ nhận xe trong 10 phút với thủ tục đơn giản.</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="card h-100 border shadow-sm rounded-4 p-4">
            <h3 class="h5 fw-bold mb-2"><i class="bi bi-shield-check text-success me-2"></i>Bảo hiểm đầy đủ</h3>
            <p class="text-secondary mb-0">Xe được kiểm tra kỹ lưỡng và bảo hiểm theo chuẩn.</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="card h-100 border shadow-sm rounded-4 p-4">
            <h3 class="h5 fw-bold mb-2"><i class="bi bi-headset text-info me-2"></i>Hỗ trợ 24/7</h3>
            <p class="text-secondary mb-0">Đội ngũ hỗ trợ khách hàng mọi lúc khi cần hướng dẫn.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Quy trình -->
    <section id="process" class="mb-5">
      <div class="text-center mb-4">
        <span class="badge rounded-pill bg-primary-subtle text-primary mb-2">QUY TRÌNH</span>
        <h2 class="h3 fw-bold">Chỉ 3 bước thuê xe</h2>
      </div>
      <div class="row g-4">
        <div class="col-12 col-md-4">
          <div class="card h-100 border shadow-sm rounded-4 p-4">
            <span class="badge bg-primary rounded-3 fs-6 mb-3 align-self-start">01</span>
            <h3 class="h5 fw-bold mb-2">Chọn xe</h3>
            <p class="text-secondary mb-0">Lọc theo loại xe, giá thuê và thương hiệu phù hợp.</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="card h-100 border shadow-sm rounded-4 p-4">
            <span class="badge bg-primary rounded-3 fs-6 mb-3 align-self-start">02</span>
            <h3 class="h5 fw-bold mb-2">Đặt lịch</h3>
            <p class="text-secondary mb-0">Điền thông tin và xác nhận thuê nhanh chóng qua VietQR.</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="card h-100 border shadow-sm rounded-4 p-4">
            <span class="badge bg-primary rounded-3 fs-6 mb-3 align-self-start">03</span>
            <h3 class="h5 fw-bold mb-2">Nhận xe</h3>
            <p class="text-secondary mb-0">Nhận xe ngay tại quầy, xuất trình giấy tờ và bắt đầu hành trình.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="card border-0 bg-primary text-white rounded-4 shadow-sm p-4 p-md-5">
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div>
          <span class="badge bg-white text-primary mb-2">SẴN SÀNG ĐI NÀO?</span>
          <h2 class="h3 fw-bold mb-0 text-white">Thuê xe máy ngay hôm nay</h2>
        </div>
        <router-link to="/tim-kiem-xe" class="btn btn-light text-primary fw-semibold px-4 py-2">
          Khám phá xe
        </router-link>
      </div>
    </section>
  </div>
</template>

<script>
import axios from 'axios'
import VehicleCard from '@/components/VehicleCard.vue'

export default {
  components: {
    VehicleCard
  },
  data() {
    return {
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
          if (response.data.status == 1) {
            this.listXe = response.data.data || []
          } else {
            this.toastMessage = response.data.message || 'Không thể tải danh sách xe.'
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

<style></style>
