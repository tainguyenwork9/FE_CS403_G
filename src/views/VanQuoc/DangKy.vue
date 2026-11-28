<template>
  <div class="container py-4 py-lg-5">
    <div class="row justify-content-center">
      <div class="col-12 col-lg-8 col-xl-7">
        <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4">
          <div class="card-body p-4 p-md-5">
            <div class="text-center mb-4">
              <div class="d-inline-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-circle mb-3" style="width: 56px; height: 56px;">
                <i class="bi bi-person-plus fs-4"></i>
              </div>
              <p class="text-primary fw-semibold mb-1">MOTORIDE</p>
              <h1 class="h3 fw-bold mb-2">Tạo tài khoản mới</h1>
              <p class="text-secondary mb-0">Đăng ký nhanh để bắt đầu thuê xe thuận tiện hơn.</p>
            </div>

            <form v-on:submit.prevent="themTaiKhoan" autocomplete="off">
              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold">Họ và tên</label>
                  <input v-model="them_tai_khoan.hoTen" type="text" class="form-control" placeholder="Nguyễn Văn A" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold">Tên đăng nhập</label>
                  <input v-model="them_tai_khoan.tenDangNhap" type="text" class="form-control" placeholder="nguyenvana" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold">Email</label>
                  <input v-model="them_tai_khoan.email" type="email" class="form-control" placeholder="you@example.com" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold">Số điện thoại</label>
                  <input v-model="them_tai_khoan.soDienThoai" type="tel" class="form-control" placeholder="09xxxxxxxx" required />
                </div>
                <div class="col-12">
                  <label class="form-label fw-bold">Địa chỉ</label>
                  <input v-model="them_tai_khoan.diaChi" type="text" class="form-control" placeholder="Nhập địa chỉ liên hệ" />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold">Mật khẩu</label>
                  <input v-model="them_tai_khoan.matKhau" type="password" class="form-control" placeholder="Tối thiểu 8 ký tự" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold">Xác nhận mật khẩu</label>
                  <input v-model="them_tai_khoan.xacNhanMatKhau" type="password" class="form-control" placeholder="Nhập lại mật khẩu" required />
                </div>
              </div>

              <div class="form-check mt-4 mb-4">
                <input id="dongYDieuKhoan" v-model="dongYDieuKhoan" class="form-check-input" type="checkbox" required />
                <label class="form-check-label small text-secondary" for="dongYDieuKhoan">
                  Tôi đồng ý với điều khoản sử dụng và chính sách bảo mật của Motoride.
                </label>
              </div>

              <button type="submit" class="btn btn-primary w-100 py-2 fw-semibold shadow-sm" :disabled="isLoading">
                <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                {{ isLoading ? 'Đang xử lý...' : 'Tạo tài khoản' }}
              </button>
            </form>

            <div v-if="toastMessage" class="alert mt-4 mb-0" :class="toastType === 'success' ? 'alert-success' : 'alert-danger'" role="status">
              {{ toastMessage }}
            </div>

            <p class="text-center text-secondary small mt-4 mb-0">
              Đã có tài khoản?
              <router-link to="/dang-nhap" class="text-primary fw-semibold">Đăng nhập</router-link>
            </p>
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
      them_tai_khoan: {
        tenDangNhap: '',
        matKhau: '',
        xacNhanMatKhau: '',
        hoTen: '',
        email: '',
        soDienThoai: '',
        diaChi: ''
      },
      dongYDieuKhoan: false,
      isLoading: false,
      toastMessage: '',
      toastType: 'success'
    }
  },
  methods: {
    themTaiKhoan() {
      if (this.them_tai_khoan.matKhau !== this.them_tai_khoan.xacNhanMatKhau) {
        this.toastType = 'error'
        this.toastMessage = 'Mật khẩu xác nhận không trùng khớp.'
        return
      }

      this.isLoading = true
      this.toastMessage = ''

      axios
        .post(
          'http://127.0.0.1:8000/api/register',
          {
            tenDangNhap: this.them_tai_khoan.tenDangNhap,
            matKhau: this.them_tai_khoan.matKhau,
            hoTen: this.them_tai_khoan.hoTen,
            soDienThoai: this.them_tai_khoan.soDienThoai,
            email: this.them_tai_khoan.email,
            diaChi: this.them_tai_khoan.diaChi
          },
          { headers: { Accept: 'application/json' } }
        )
        .then((response) => {
          if (response.data.status == 1) {
            const payload = response.data.data || response.data
            localStorage.setItem('auth_token', payload.token || response.data.token)
            localStorage.setItem('auth_user', JSON.stringify(payload.user || response.data.user))
            window.dispatchEvent(new Event('auth:updated'))
            this.toastType = 'success'
            this.toastMessage = response.data.message || 'Đăng ký thành công.'
            window.location.assign('/')
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data.message || 'Đăng ký thất bại.'
          }
        })
        .catch((error) => {
          const errors = error.response?.data?.errors
          this.toastType = 'error'
          this.toastMessage = errors
            ? Object.values(errors).flat().join(' ')
            : error.response?.data?.message || 'Không thể kết nối đến máy chủ.'
        })
        .finally(() => {
          this.isLoading = false
        })
    }
  }
}
</script>

<style></style>
