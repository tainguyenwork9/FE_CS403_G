<template>
  <div class="container py-5 mr-enter">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-5">
        <div class="card">
          <div class="card-body p-4 p-md-5">
            <div class="mb-4">
              <p class="mr-page-context">Bảo mật tài khoản</p>
              <h1 class="h3 mb-1">Đổi mật khẩu</h1>
              <p class="text-secondary small mb-0">Cập nhật mật khẩu mới cho tài khoản MotoRent</p>
            </div>

            <form v-on:submit.prevent="editMatKhau">
              <div class="mb-3">
                <label class="form-label">Mật khẩu hiện tại</label>
                <input v-model="edit_mat_khau.matKhauCu" type="password" class="form-control" placeholder="Mật khẩu hiện tại" required />
              </div>

              <div class="mb-3">
                <label class="form-label">Mật khẩu mới</label>
                <input v-model="edit_mat_khau.matKhauMoi" type="password" class="form-control" placeholder="Tối thiểu 6 ký tự" required />
              </div>

              <div class="mb-4">
                <label class="form-label">Xác nhận mật khẩu mới</label>
                <input v-model="edit_mat_khau.xacNhanMatKhauMoi" type="password" class="form-control" placeholder="Nhập lại mật khẩu mới" required />
              </div>

              <button type="submit" class="btn btn-primary w-100 py-2" :disabled="isLoading">
                <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                {{ isLoading ? 'Đang cập nhật' : 'Cập nhật mật khẩu' }}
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
          if (Boolean(response.data?.status)) {
            this.toastType = 'success'
            this.toastMessage = response.data?.message || 'Đổi mật khẩu thành công.'
            this.edit_mat_khau = { matKhauCu: '', matKhauMoi: '', xacNhanMatKhauMoi: '' }
            setTimeout(() => this.$router.push('/ho-so-ca-nhan'), 800)
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data?.message || 'Đổi mật khẩu thất bại.'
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
