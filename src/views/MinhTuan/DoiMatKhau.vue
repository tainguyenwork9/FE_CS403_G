<template>
  <div class="container py-4 py-lg-5">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-6">
        <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4">
          <div class="card-body p-4 p-md-5">
            <div class="text-center mb-4">
              <div class="d-inline-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-circle mb-3" style="width: 56px; height: 56px;">
                <i class="bi bi-shield-lock fs-4"></i>
              </div>
              <p class="text-primary fw-semibold mb-1">BẢO MẬT TÀI KHOẢN</p>
              <h1 class="h3 fw-bold mb-2">Đổi mật khẩu</h1>
              <p class="text-secondary mb-0">Cập nhật mật khẩu để bảo vệ tài khoản của bạn.</p>
            </div>

            <form v-on:submit.prevent="editMatKhau">
              <div class="mb-3">
                <label class="form-label fw-bold">Mật khẩu hiện tại</label>
                <input v-model="edit_mat_khau.matKhauCu" type="password" class="form-control" placeholder="Nhập mật khẩu hiện tại" required />
              </div>

              <div class="mb-3">
                <label class="form-label fw-bold">Mật khẩu mới</label>
                <input v-model="edit_mat_khau.matKhauMoi" type="password" class="form-control" placeholder="Nhập mật khẩu mới" required />
              </div>

              <div class="mb-4">
                <label class="form-label fw-bold">Xác nhận mật khẩu mới</label>
                <input v-model="edit_mat_khau.xacNhanMatKhauMoi" type="password" class="form-control" placeholder="Nhập lại mật khẩu mới" required />
              </div>

              <button type="submit" class="btn btn-primary w-100 py-2 fw-semibold shadow-sm" :disabled="isLoading">
                <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                {{ isLoading ? 'Đang xử lý...' : 'Cập nhật mật khẩu' }}
              </button>
            </form>

            <div v-if="toastMessage" class="alert mt-4 mb-0" :class="toastType === 'success' ? 'alert-success' : 'alert-danger'" role="status">
              {{ toastMessage }}
            </div>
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
      edit_mat_khau: {
        matKhauCu: '',
        matKhauMoi: '',
        xacNhanMatKhauMoi: ''
      },
      isLoading: false,
      toastMessage: '',
      toastType: 'success'
    }
  },
  methods: {
    editMatKhau() {
      if (!this.edit_mat_khau.matKhauCu || !this.edit_mat_khau.matKhauMoi || !this.edit_mat_khau.xacNhanMatKhauMoi) {
        this.toastType = 'error'
        this.toastMessage = 'Vui lòng điền đầy đủ thông tin.'
        return
      }

      if (this.edit_mat_khau.matKhauMoi !== this.edit_mat_khau.xacNhanMatKhauMoi) {
        this.toastType = 'error'
        this.toastMessage = 'Mật khẩu mới và xác nhận mật khẩu không khớp.'
        return
      }

      this.isLoading = true
      this.toastMessage = ''

      axios
        .post(
          'http://127.0.0.1:8000/api/change-password',
          {
            matKhauCu: this.edit_mat_khau.matKhauCu,
            matKhauMoi: this.edit_mat_khau.matKhauMoi
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
              Accept: 'application/json'
            }
          }
        )
        .then((response) => {
          if (response.data.status == 1) {
            this.toastType = 'success'
            this.toastMessage = response.data.message || 'Đổi mật khẩu thành công.'
            this.edit_mat_khau = { matKhauCu: '', matKhauMoi: '', xacNhanMatKhauMoi: '' }
            setTimeout(() => this.$router.push('/ho-so-ca-nhan'), 800)
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data.message || 'Đổi mật khẩu thất bại.'
          }
        })
        .catch((error) => {
          this.toastType = 'error'
          this.toastMessage = error.response?.data?.message || 'Không thể kết nối đến máy chủ.'
        })
        .finally(() => {
          this.isLoading = false
        })
    }
  }
}
</script>

<style></style>
