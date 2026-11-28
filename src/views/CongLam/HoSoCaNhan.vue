<template>
  <div class="container py-4 py-lg-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
      <div>
        <p class="text-primary fw-semibold mb-1">TÀI KHOẢN CỦA TÔI</p>
        <h1 class="h2 fw-bold mb-1">Hồ sơ cá nhân</h1>
        <p class="text-secondary mb-0">Hoàn thiện thông tin để quá trình thuê xe diễn ra nhanh chóng.</p>
      </div>
      <span class="badge rounded-pill bg-warning-subtle text-warning-emphasis px-3 py-2 align-self-start align-self-md-auto">
        <i class="bi bi-clock me-1"></i>
        {{ trangThai }}
      </span>
    </div>

    <div v-if="isLoading" class="card border shadow-sm rounded-4 p-5 text-center">
      <span class="spinner-border text-primary mx-auto mb-3"></span>
      <p class="text-secondary mb-0">Đang tải thông tin hồ sơ...</p>
    </div>

    <form v-else v-on:submit.prevent="editHoSo">
      <div class="row g-4">
        <div class="col-12 col-lg-7">
          <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4 h-100">
            <div class="card-header bg-white py-3">
              <h5 class="card-title mb-0 fw-bold">
                <i class="bi bi-person-vcard text-primary me-2"></i>Thông tin cá nhân
              </h5>
            </div>
            <div class="card-body p-4">
              <div class="row g-3">
                <div class="col-12">
                  <label class="form-label fw-bold">Họ và tên</label>
                  <input v-model="edit_ho_so.hoTen" type="text" class="form-control" placeholder="Nguyễn Văn A" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold">Ngày sinh</label>
                  <input v-model="edit_ho_so.ngaySinh" type="date" class="form-control" required />
                </div>
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold">Số điện thoại</label>
                  <input v-model="edit_ho_so.soDienThoai" type="tel" class="form-control" placeholder="09xxxxxxxx" required />
                </div>
                <div class="col-12">
                  <label class="form-label fw-bold">Email</label>
                  <input v-model="edit_ho_so.email" type="email" class="form-control" placeholder="you@example.com" required />
                </div>
                <div class="col-12">
                  <label class="form-label fw-bold">Địa chỉ</label>
                  <textarea v-model="edit_ho_so.diaChi" class="form-control" rows="3" placeholder="Nhập địa chỉ liên hệ" required></textarea>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-lg-5">
          <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4 h-100">
            <div class="card-header bg-white py-3">
              <h5 class="card-title mb-0 fw-bold">
                <i class="bi bi-shield-check text-primary me-2"></i>Xác thực danh tính
              </h5>
            </div>
            <div class="card-body p-4">
              <div class="mb-3">
                <label class="form-label fw-bold">Số CCCD</label>
                <input v-model="edit_ho_so.soCCCD" type="text" class="form-control" placeholder="Nhập 12 số CCCD" inputmode="numeric" />
              </div>

              <div class="row g-3 mb-3">
                <div class="col-12 col-sm-6">
                  <FileUploadField
                    id="anhCCCDMatTruoc"
                    label="CCCD mặt trước"
                    :preview="previewCCCDMatTruoc"
                    v-on:change="chonTep('anhCCCDMatTruoc', $event)"
                  />
                </div>
                <div class="col-12 col-sm-6">
                  <FileUploadField
                    id="anhCCCDMatSau"
                    label="CCCD mặt sau"
                    :preview="previewCCCDMatSau"
                    v-on:change="chonTep('anhCCCDMatSau', $event)"
                  />
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label fw-bold">Số giấy phép lái xe</label>
                <input v-model="edit_ho_so.soGPLX" type="text" class="form-control" placeholder="Nhập số GPLX" />
              </div>

              <FileUploadField
                id="anhGPLX"
                label="Ảnh giấy phép lái xe"
                :preview="previewGPLX"
                v-on:change="chonTep('anhGPLX', $event)"
              />

              <p class="small text-secondary mt-3 mb-0">
                <i class="bi bi-info-circle me-1"></i>
                Chấp nhận ảnh JPG, PNG, dung lượng tối đa 5MB.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="d-flex flex-column flex-sm-row justify-content-end gap-2 mt-4">
        <button type="button" class="btn btn-outline-secondary px-4" v-on:click="getHoSo()">
          Hủy thay đổi
        </button>
        <button type="submit" class="btn btn-primary px-4 fw-semibold shadow-sm" :disabled="isSubmitting">
          <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="bi bi-check2 me-2"></i>
          {{ isSubmitting ? 'Đang lưu...' : 'Lưu hồ sơ' }}
        </button>
      </div>

      <div v-if="toastMessage" class="alert mt-4" :class="toastType === 'success' ? 'alert-success' : 'alert-danger'" role="status">
        {{ toastMessage }}
      </div>
    </form>
  </div>
</template>

<script>
import axios from 'axios'
import FileUploadField from '@/components/FileUploadField.vue'

export default {
  components: {
    FileUploadField
  },
  data() {
    return {
      edit_ho_so: {
        hoTen: '',
        ngaySinh: '',
        soDienThoai: '',
        email: '',
        diaChi: '',
        soCCCD: '',
        soGPLX: ''
      },
      anhCCCDMatTruoc: null,
      anhCCCDMatSau: null,
      anhGPLX: null,
      previewCCCDMatTruoc: '',
      previewCCCDMatSau: '',
      previewGPLX: '',
      trangThai: 'Chưa xác thực',
      isLoading: false,
      isSubmitting: false,
      toastMessage: '',
      toastType: 'success'
    }
  },
  created() {
    this.getHoSo()
  },
  methods: {
    getHoSo() {
      this.isLoading = true
      this.toastMessage = ''

      axios
        .get('http://127.0.0.1:8000/api/profile', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
            Accept: 'application/json'
          }
        })
        .then((response) => {
          if (response.data.status == 1) {
            const profile = response.data.data || {}
            const customer = profile.khachHang || {}
            const documents = profile.hoSoXacThuc || {}

            this.edit_ho_so.hoTen = customer.hoTen || ''
            this.edit_ho_so.ngaySinh = customer.ngaySinh ? String(customer.ngaySinh).slice(0, 10) : ''
            this.edit_ho_so.soDienThoai = customer.soDienThoai || ''
            this.edit_ho_so.email = customer.email || ''
            this.edit_ho_so.diaChi = customer.diaChi || ''
            this.edit_ho_so.soCCCD = documents.soCCCD || ''
            this.edit_ho_so.soGPLX = documents.soGPLX || ''
            this.trangThai = this.dinhDangTrangThai(documents.trangThai)
            this.previewCCCDMatTruoc = documents.anhCCCDMatTruoc || ''
            this.previewCCCDMatSau = documents.anhCCCDMatSau || ''
            this.previewGPLX = documents.anhGPLX || ''
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data.message || 'Không thể tải hồ sơ.'
          }
        })
        .catch((error) => {
          this.toastType = 'error'
          this.toastMessage = error.response?.data?.message || 'Không thể tải hồ sơ.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    chonTep(tenTruong, event) {
      const tep = event.target.files?.[0]
      if (!tep) return

      if (tenTruong === 'anhCCCDMatTruoc') {
        this.anhCCCDMatTruoc = tep
        this.previewCCCDMatTruoc = URL.createObjectURL(tep)
      } else if (tenTruong === 'anhCCCDMatSau') {
        this.anhCCCDMatSau = tep
        this.previewCCCDMatSau = URL.createObjectURL(tep)
      } else {
        this.anhGPLX = tep
        this.previewGPLX = URL.createObjectURL(tep)
      }
    },
    editHoSo() {
      this.isSubmitting = true
      this.toastMessage = ''

      const authHeaders = {
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        Accept: 'application/json'
      }

      axios
        .put(
          'http://127.0.0.1:8000/api/profile',
          {
            hoTen: this.edit_ho_so.hoTen,
            ngaySinh: this.edit_ho_so.ngaySinh,
            soDienThoai: this.edit_ho_so.soDienThoai,
            email: this.edit_ho_so.email,
            diaChi: this.edit_ho_so.diaChi
          },
          { headers: authHeaders }
        )
        .then((response) => {
          if (response.data.status != 1) {
            this.toastType = 'error'
            this.toastMessage = response.data.message || 'Không thể lưu thông tin cá nhân.'
            return null
          }

          const documents = [
            ['anhCCCDMatTruoc', this.anhCCCDMatTruoc],
            ['anhCCCDMatSau', this.anhCCCDMatSau],
            ['anhGPLX', this.anhGPLX]
          ].filter(([, file]) => file)

          if (documents.length || this.edit_ho_so.soCCCD || this.edit_ho_so.soGPLX) {
            const formData = new FormData()
            formData.append('soCCCD', this.edit_ho_so.soCCCD)
            formData.append('soGPLX', this.edit_ho_so.soGPLX)
            documents.forEach(([field, file]) => formData.append(field, file))

            return axios.post('http://127.0.0.1:8000/api/profile/upload-docs', formData, {
              headers: authHeaders
            })
          }

          return response
        })
        .then((docResponse) => {
          if (!docResponse) return
          if (docResponse.data.status == 1) {
            this.trangThai = 'Chờ duyệt'
            this.toastType = 'success'
            this.toastMessage = 'Hồ sơ đã được cập nhật và đang chờ kiểm tra.'
          } else {
            this.toastType = 'error'
            this.toastMessage = docResponse.data.message || 'Không thể tải lên giấy tờ.'
          }
        })
        .catch((error) => {
          const errors = error.response?.data?.errors
          this.toastType = 'error'
          this.toastMessage = errors
            ? Object.values(errors).flat().join(' ')
            : error.response?.data?.message || 'Không thể lưu hồ sơ.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    dinhDangTrangThai(status) {
      return (
        { cho_duyet: 'Chờ duyệt', da_duyet: 'Đã duyệt', tu_choi: 'Từ chối' }[status] ||
        'Chưa xác thực'
      )
    }
  }
}
</script>

<style></style>
