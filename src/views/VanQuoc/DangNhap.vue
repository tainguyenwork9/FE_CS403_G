<template>
  <div class="container py-5 mr-enter">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-5">
        <div class="card">
          <div class="card-body p-4 p-md-5">
            <div class="mb-4">
              <p class="mr-page-context">MotoRent</p>
              <h1 class="h3 mb-1">Đăng nhập</h1>
              <p class="text-secondary small mb-0">Truy cập tài khoản để đặt xe và theo dõi đơn thuê</p>
            </div>

            <form v-on:submit.prevent="xuLyDangNhap">
              <div class="mb-3">
                <label class="form-label">Tên đăng nhập</label>
                <input v-model="form_login.tenDangNhap" type="text" class="form-control" placeholder="Tên đăng nhập" required />
              </div>

              <div class="mb-3">
                <label class="form-label">Mật khẩu</label>
                <div class="input-group">
                  <input
                    v-model="form_login.matKhau"
                    :type="hienMatKhau ? 'text' : 'password'"
                    class="form-control"
                    placeholder="Mật khẩu"
                    required
                  />
                  <button type="button" class="btn btn-outline-secondary" v-on:click="hienMatKhau = !hienMatKhau" aria-label="Hiện hoặc ẩn mật khẩu">
                    <i :class="hienMatKhau ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
              </div>

              <div class="d-flex justify-content-between align-items-center mb-4">
                <div class="form-check">
                  <input id="ghiNhoDangNhap" v-model="ghiNhoDangNhap" class="form-check-input" type="checkbox" />
                  <label class="form-check-label small text-secondary" for="ghiNhoDangNhap">
                    Ghi nhớ đăng nhập
                  </label>
                </div>
              </div>

              <button type="submit" class="btn btn-primary w-100 py-2" :disabled="isLoading">
                <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                {{ isLoading ? 'Đang đăng nhập' : 'Đăng nhập' }}
              </button>
            </form>

            <div v-if="toastMessage" class="alert mt-4 mb-0" :class="toastType === 'success' ? 'alert-success' : 'alert-danger'" role="status">
              {{ toastMessage }}
            </div>

            <p class="text-center text-secondary small mt-4 mb-0">
              Chưa có tài khoản?
              <router-link to="/dang-ky" class="text-primary fw-medium">Đăng ký</router-link>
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
      form_login: {
        tenDangNhap: '',
        matKhau: ''
      },
      hienMatKhau: false,
      ghiNhoDangNhap: false,
      isLoading: false,
      toastMessage: '',
      toastType: 'success'
    }
  },
  methods: {
    xuLyDangNhap() {
      this.isLoading = true
      this.toastMessage = ''

      axios
        .post(
          'http://127.0.0.1:8000/api/login',
          {
            tenDangNhap: this.form_login.tenDangNhap,
            matKhau: this.form_login.matKhau
          },
          { headers: { Accept: 'application/json' } }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            const payload = response.data.data || response.data
            localStorage.setItem('auth_token', payload.token || response.data.token)
            localStorage.setItem('auth_user', JSON.stringify(payload.user || response.data.user))
            if (this.ghiNhoDangNhap) {
              localStorage.setItem('remember_login', '1')
            } else {
              localStorage.removeItem('remember_login')
            }
            sessionStorage.setItem('app_session_active', '1')
            window.dispatchEvent(new Event('auth:updated'))
            this.toastType = 'success'
            this.toastMessage = response.data?.message || 'Đăng nhập thành công.'
            window.location.assign('/')
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data?.message || 'Đăng nhập thất bại.'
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
