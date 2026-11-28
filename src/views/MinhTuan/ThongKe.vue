<template>
  <div class="container py-4 py-lg-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
      <div>
        <p class="text-primary fw-semibold mb-1">KHU VỰC QUẢN TRỊ</p>
        <h1 class="h2 fw-bold mb-1">Thống kê hệ thống</h1>
        <p class="text-secondary mb-0">Theo dõi nhanh tình hình tài khoản, hồ sơ và đội xe.</p>
      </div>
      <button type="button" class="btn btn-outline-primary shadow-sm" :disabled="isLoading" v-on:click="getThongKe()">
        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="bi bi-arrow-clockwise me-2"></i>
        Cập nhật số liệu
      </button>
    </div>

    <div v-if="isLoading" class="card border shadow-sm rounded-4 text-center p-5">
      <span class="spinner-border text-primary mx-auto mb-3"></span>
      <p class="text-secondary mb-0">Đang tải số liệu...</p>
    </div>

    <div v-else-if="toastMessage" class="alert alert-danger rounded-4" role="alert">
      {{ toastMessage }}
    </div>

    <template v-else>
      <section class="row g-3 mb-4">
        <div v-for="(the, index) in cacTheTongQuan" :key="index" class="col-12 col-sm-6 col-xl-3">
          <div class="card border shadow-sm rounded-4 p-4 h-100">
            <div class="d-flex justify-content-between align-items-start gap-3">
              <div>
                <span class="small text-secondary d-block mb-2">{{ the.nhan }}</span>
                <strong class="display-6 fw-bold">{{ the.giaTri }}</strong>
              </div>
              <span class="badge p-3 rounded-3 fs-5" :class="the.mau">
                <i :class="the.icon"></i>
              </span>
            </div>
          </div>
        </div>
      </section>

      <div class="row g-4">
        <div v-for="(nhom, index) in cacNhomThongKe" :key="index" class="col-12 col-lg-4">
          <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4 h-100">
            <div class="card-header bg-white py-3">
              <h5 class="card-title fw-bold mb-1">{{ nhom.tieuDe }}</h5>
              <p class="small text-secondary mb-0">{{ nhom.moTa }}</p>
            </div>
            <div class="card-body">
              <ul class="list-group list-group-flush">
                <li v-for="(dong, idx) in nhom.danhSach" :key="idx" class="list-group-item d-flex justify-content-between align-items-center px-0">
                  <span class="text-secondary">{{ dong.nhan }}</span>
                  <strong>{{ dong.giaTri }}</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  data() {
    return {
      thongKe: null,
      isLoading: false,
      toastMessage: ''
    }
  },
  created() {
    this.getThongKe()
  },
  computed: {
    cacTheTongQuan() {
      return [
        { nhan: 'Tổng tài khoản', giaTri: this.thongKe?.accounts?.total ?? 0, icon: 'bi bi-people', mau: 'bg-primary-subtle text-primary' },
        { nhan: 'Khách hàng', giaTri: this.thongKe?.accounts?.customers ?? 0, icon: 'bi bi-person-check', mau: 'bg-info-subtle text-info-emphasis' },
        { nhan: 'Hồ sơ chờ duyệt', giaTri: this.thongKe?.profiles?.pending ?? 0, icon: 'bi bi-hourglass-split', mau: 'bg-warning-subtle text-warning-emphasis' },
        { nhan: 'Xe sẵn sàng', giaTri: this.thongKe?.vehicles?.available ?? 0, icon: 'bi bi-bicycle', mau: 'bg-success-subtle text-success-emphasis' }
      ]
    },
    cacNhomThongKe() {
      return [
        {
          tieuDe: 'Tài khoản',
          moTa: 'Phân bổ người dùng trong hệ thống.',
          danhSach: [
            { nhan: 'Khách hàng', giaTri: this.thongKe?.accounts?.customers ?? 0 },
            { nhan: 'Nhân viên', giaTri: this.thongKe?.accounts?.staff ?? 0 },
            { nhan: 'Quản trị viên', giaTri: this.thongKe?.accounts?.admins ?? 0 }
          ]
        },
        {
          tieuDe: 'Hồ sơ xác thực',
          moTa: 'Trạng thái các hồ sơ khách hàng.',
          danhSach: [
            { nhan: 'Tổng hồ sơ', giaTri: this.thongKe?.profiles?.total ?? 0 },
            { nhan: 'Đã duyệt', giaTri: this.thongKe?.profiles?.approved ?? 0 },
            { nhan: 'Từ chối', giaTri: this.thongKe?.profiles?.rejected ?? 0 }
          ]
        },
        {
          tieuDe: 'Đội xe',
          moTa: 'Tình trạng xe đang được quản lý.',
          danhSach: [
            { nhan: 'Tổng số xe', giaTri: this.thongKe?.vehicles?.total ?? 0 },
            { nhan: 'Sẵn sàng', giaTri: this.thongKe?.vehicles?.available ?? 0 },
            { nhan: 'Đang thuê', giaTri: this.thongKe?.vehicles?.rented ?? 0 }
          ]
        }
      ]
    }
  },
  methods: {
    getThongKe() {
      this.isLoading = true
      this.toastMessage = ''

      axios
        .get('http://127.0.0.1:8000/api/admin/statistics', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
            Accept: 'application/json'
          }
        })
        .then((response) => {
          if (response.data.status == 1) {
            this.thongKe = response.data.data
          } else {
            this.toastMessage = response.data.message || 'Không thể tải số liệu thống kê.'
          }
        })
        .catch((error) => {
          this.toastMessage =
            error.response?.data?.message || 'Không thể tải số liệu thống kê.'
        })
        .finally(() => {
          this.isLoading = false
        })
    }
  }
}
</script>

<style></style>
