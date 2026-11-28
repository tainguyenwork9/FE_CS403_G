<template>
  <div class="container py-4 py-lg-5">
    <div class="mb-4">
      <p class="text-primary fw-semibold mb-1">KHÁM PHÁ ĐỘI XE</p>
      <h1 class="h2 fw-bold mb-1">Tìm chiếc xe phù hợp với bạn</h1>
      <p class="text-secondary mb-0">Lọc theo nhu cầu để tìm được người bạn đồng hành cho hành trình tiếp theo.</p>
    </div>

    <div class="row g-4 align-items-start">
      <aside class="col-12 col-lg-3">
        <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4">
          <div class="card-header bg-white d-flex justify-content-between align-items-center py-3">
            <h5 class="card-title mb-0 fw-bold">
              <i class="bi bi-sliders2 me-2 text-primary"></i>Bộ lọc
            </h5>
            <button type="button" class="btn btn-link btn-sm text-primary text-decoration-none p-0" v-on:click="datLaiBoLoc">
              Đặt lại
            </button>
          </div>
          <div class="card-body">
            <div class="mb-3">
              <label class="form-label fw-bold">Loại xe</label>
              <select v-model="loaiXe" class="form-select">
                <option value="Tat ca">Tất cả loại xe</option>
                <option v-for="loai in danhSachLoaiXe" :key="loai" :value="loai">{{ loai }}</option>
              </select>
            </div>

            <div class="mb-3">
              <label class="form-label fw-bold">Hãng xe</label>
              <select v-model="hangXe" class="form-select">
                <option value="Tat ca">Tất cả hãng xe</option>
                <option v-for="hang in danhSachHangXe" :key="hang" :value="hang">{{ hang }}</option>
              </select>
            </div>

            <div>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <label class="form-label fw-bold mb-0">Giá thuê tối đa</label>
                <span class="small text-primary fw-semibold">{{ dinhDangTien(giaThue) }}đ</span>
              </div>
              <input v-model.number="giaThue" type="range" class="form-range" min="50000" max="500000" step="25000" />
              <div class="d-flex justify-content-between small text-secondary">
                <span>50.000đ</span>
                <span>500.000đ</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <section class="col-12 col-lg-9">
        <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-3">
          <p class="text-secondary mb-0">Tìm thấy <strong class="text-dark">{{ xeDaLoc.length }}</strong> xe phù hợp</p>
          <select v-model="sapXep" class="form-select form-select-sm" style="max-width: 200px;">
            <option value="giaTang">Giá thấp đến cao</option>
            <option value="giaGiam">Giá cao đến thấp</option>
            <option value="tenXe">Tên xe A-Z</option>
          </select>
        </div>

        <div v-if="isLoading" class="card border shadow-sm rounded-4 text-center p-5">
          <span class="spinner-border text-primary mx-auto mb-3"></span>
          <p class="text-secondary mb-0">Đang tải danh sách xe...</p>
        </div>

        <div v-else-if="toastMessage" class="alert alert-danger rounded-4" role="alert">
          {{ toastMessage }}
        </div>

        <div v-else-if="xeDaLoc.length" class="row g-4">
          <div v-for="(value, index) in xeDaLoc" :key="index" class="col-12 col-md-6">
            <VehicleCard :xe="value" image-height="240px" v-on:chon-xe="chonXe" />
          </div>
        </div>

        <div v-else class="card border shadow-sm rounded-4 text-center p-5">
          <i class="bi bi-search text-secondary fs-1"></i>
          <h2 class="h5 fw-bold mt-3">Chưa tìm thấy xe phù hợp</h2>
          <p class="text-secondary mb-3">Hãy thử nới rộng bộ lọc để xem thêm lựa chọn.</p>
          <div>
            <button type="button" class="btn btn-primary" v-on:click="datLaiBoLoc">Xóa bộ lọc</button>
          </div>
        </div>
      </section>
    </div>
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
      loaiXe: 'Tat ca',
      hangXe: 'Tat ca',
      giaThue: 500000,
      sapXep: 'giaTang',
      isLoading: false,
      toastMessage: ''
    }
  },
  created() {
    this.getXe()
  },
  computed: {
    danhSachLoaiXe() {
      return [...new Set(this.listXe.map((xe) => xe.loaiXe))]
    },
    danhSachHangXe() {
      return [...new Set(this.listXe.map((xe) => xe.hangXe))]
    },
    xeDaLoc() {
      const ketQua = this.listXe.filter((xe) => {
        const dungLoaiXe = this.loaiXe === 'Tat ca' || xe.loaiXe === this.loaiXe
        const dungHangXe = this.hangXe === 'Tat ca' || xe.hangXe === this.hangXe
        const dungGiaThue = Number(xe.giaThue) <= this.giaThue
        return dungLoaiXe && dungHangXe && dungGiaThue
      })

      return [...ketQua].sort((xeA, xeB) => {
        if (this.sapXep === 'giaGiam') return xeB.giaThue - xeA.giaThue
        if (this.sapXep === 'tenXe') return xeA.tenXe.localeCompare(xeB.tenXe)
        return xeA.giaThue - xeB.giaThue
      })
    }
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
            error.response?.data?.message || 'Không thể tải danh sách xe.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    datLaiBoLoc() {
      this.loaiXe = 'Tat ca'
      this.hangXe = 'Tat ca'
      this.giaThue = 500000
      this.sapXep = 'giaTang'
    },
    chonXe(xe) {
      this.$router.push({ name: 'ChiTietXe', params: { maXe: xe.maXe } })
    },
    dinhDangTien(gia) {
      return new Intl.NumberFormat('vi-VN').format(gia || 0)
    }
  }
}
</script>

<style></style>
