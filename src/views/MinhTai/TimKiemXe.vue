<template>
  <div class="container py-4 py-lg-5 mr-enter">
    <div class="mr-page-header">
      <div>
        <p class="mr-page-context">Đội xe MotoRent</p>
        <h1 class="mr-page-title">Tìm xe máy sẵn sàng</h1>
        <p class="mr-page-subtitle">Lọc theo loại xe, hãng và mức giá theo ngày 24 giờ</p>
      </div>
      <span class="mr-mono text-secondary" style="font-size: 13px;">
        {{ xeDaLoc.length }} xe phù hợp
      </span>
    </div>

    <div class="row g-4 align-items-start">
      <aside class="col-12 col-lg-3">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <h2 class="h6 mb-0">Bộ lọc</h2>
            <button type="button" class="btn btn-link btn-sm text-primary text-decoration-none p-0" v-on:click="datLaiBoLoc">
              Đặt lại
            </button>
          </div>
          <div class="card-body">
            <div class="mb-3">
              <label class="form-label">Loại xe</label>
              <select v-model="loaiXe" class="form-select">
                <option value="Tat ca">Tất cả loại xe</option>
                <option v-for="loai in danhSachLoaiXe" :key="loai" :value="loai">{{ loai }}</option>
              </select>
            </div>

            <div class="mb-3">
              <label class="form-label">Hãng xe</label>
              <select v-model="hangXe" class="form-select">
                <option value="Tat ca">Tất cả hãng xe</option>
                <option v-for="hang in danhSachHangXe" :key="hang" :value="hang">{{ hang }}</option>
              </select>
            </div>

            <div>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <label class="form-label mb-0">Giá tối đa / ngày</label>
                <span class="mr-mono text-primary" style="font-size: 13px;">{{ dinhDangTien(giaThue) }}đ</span>
              </div>
              <input v-model.number="giaThue" type="range" class="form-range" min="50000" max="500000" step="25000" />
              <div class="d-flex justify-content-between mr-mono text-secondary" style="font-size: 12px;">
                <span>50.000đ</span>
                <span>500.000đ</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <section class="col-12 col-lg-9">
        <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-3">
          <p class="text-secondary mb-0" style="font-size: 14px;">
            Hiển thị <strong class="text-dark mr-mono">{{ xeDaLoc.length }}</strong> xe sẵn sàng
          </p>
          <select v-model="sapXep" class="form-select form-select-sm" style="max-width: 200px;">
            <option value="giaTang">Giá thấp đến cao</option>
            <option value="giaGiam">Giá cao đến thấp</option>
            <option value="tenXe">Tên xe A–Z</option>
          </select>
        </div>

        <div v-if="isLoading" class="card text-center p-5">
          <span class="spinner-border spinner-border-sm text-secondary mx-auto mb-2"></span>
          <p class="text-secondary small mb-0">Đang tải danh sách xe</p>
        </div>

        <div v-else-if="toastMessage" class="alert alert-danger" role="alert">
          {{ toastMessage }}
        </div>

        <div v-else-if="xeDaLoc.length" class="row g-4">
          <div v-for="(value, index) in xeDaLoc" :key="value.maXe || index" class="col-12 col-md-6">
            <VehicleCard :xe="value" image-height="224px" v-on:chon-xe="chonXe" />
          </div>
        </div>

        <div v-else class="card text-center p-5">
          <h2 class="h5 mb-2">Không có xe phù hợp với bộ lọc</h2>
          <p class="text-secondary small mb-3">Nới rộng khoảng giá hoặc đặt lại điều kiện lọc để xem thêm lựa chọn</p>
          <div>
            <button type="button" class="btn btn-outline-secondary" v-on:click="datLaiBoLoc">Đặt lại bộ lọc</button>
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
          if (Boolean(response.data?.status)) {
            this.listXe = response.data.data || []
          } else {
            this.toastMessage = response.data?.message || 'Không thể tải danh sách xe.'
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
