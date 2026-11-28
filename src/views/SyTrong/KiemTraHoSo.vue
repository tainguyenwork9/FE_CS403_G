<template>
  <div class="container py-4 py-lg-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
      <div>
        <p class="text-primary fw-semibold mb-1">KHU VỰC NHÂN VIÊN</p>
        <h1 class="h2 fw-bold mb-1">Kiểm tra hồ sơ</h1>
        <p class="text-secondary mb-0">Xem xét giấy tờ xác thực trước khi khách hàng đặt xe.</p>
      </div>
      <button type="button" class="btn btn-outline-primary shadow-sm" :disabled="isLoading" v-on:click="getHoSo()">
        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="bi bi-arrow-clockwise me-2"></i>
        Cập nhật danh sách
      </button>
    </div>

    <!-- Thẻ thống kê nhanh -->
    <div class="row g-3 mb-4">
      <div class="col-12 col-md-4">
        <div class="card border shadow-sm rounded-4 p-4 h-100">
          <span class="small text-secondary d-block mb-1">Tổng hồ sơ</span>
          <strong class="display-6 fw-bold text-dark">{{ listHoSo.length }}</strong>
        </div>
      </div>
      <div class="col-12 col-md-4">
        <div class="card border shadow-sm rounded-4 p-4 h-100">
          <span class="small text-secondary d-block mb-1">Chờ duyệt</span>
          <strong class="display-6 fw-bold text-warning">{{ soLuongChoDuyet }}</strong>
        </div>
      </div>
      <div class="col-12 col-md-4">
        <div class="card border shadow-sm rounded-4 p-4 h-100">
          <span class="small text-secondary d-block mb-1">Đã xử lý</span>
          <strong class="display-6 fw-bold text-success">{{ soLuongDaXuLy }}</strong>
        </div>
      </div>
    </div>

    <!-- Thông báo -->
    <div v-if="toastMessage" class="alert rounded-4 mb-4 d-flex justify-content-between align-items-center" :class="toastType === 'success' ? 'alert-success' : 'alert-danger'" role="status">
      <span>{{ toastMessage }}</span>
      <button type="button" class="btn-close" v-on:click="toastMessage = ''"></button>
    </div>

    <!-- Bảng danh sách hồ sơ -->
    <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4">
      <div class="card-header bg-white py-3">
        <div class="row g-3 align-items-center">
          <div class="col-12 col-lg-5">
            <div class="input-group">
              <span class="input-group-text bg-light"><i class="bi bi-search text-secondary"></i></span>
              <input v-model="tuKhoa" type="search" class="form-control" placeholder="Tìm theo tên, CCCD hoặc GPLX" />
            </div>
          </div>
          <div class="col-12 col-lg-7">
            <div class="d-flex flex-wrap justify-content-lg-end gap-2">
              <button
                v-for="boLoc in cacBoLoc"
                :key="boLoc.giaTri"
                type="button"
                class="btn btn-sm rounded-pill px-3"
                :class="boLocTrangThai === boLoc.giaTri ? 'btn-primary fw-semibold' : 'btn-outline-secondary'"
                v-on:click="boLocTrangThai = boLoc.giaTri"
              >
                {{ boLoc.nhan }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="card-body">
        <div v-if="isLoading" class="text-center py-5">
          <span class="spinner-border text-primary mb-2"></span>
          <p class="text-secondary mb-0">Đang tải danh sách hồ sơ...</p>
        </div>

        <div v-else class="table-responsive">
          <table class="table table-bordered table-striped table-hover align-middle mb-0">
            <thead class="text-center text-nowrap table-light">
              <tr>
                <th>STT</th>
                <th>Khách hàng</th>
                <th>Giấy tờ</th>
                <th>Ngày gửi</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="(value, index) in hoSoHienThi" :key="value.maHoSo">
                <tr class="text-center">
                  <td>{{ index + 1 }}</td>
                  <td class="text-start">
                    <strong class="d-block">{{ value.hoTen }}</strong>
                    <span class="small text-secondary">{{ value.email }}</span>
                  </td>
                  <td class="text-start small">
                    <span class="d-block">CCCD: <strong>{{ value.soCCCD }}</strong></span>
                    <span class="text-secondary">GPLX: {{ value.soGPLX }}</span>
                  </td>
                  <td class="small text-nowrap">{{ value.ngayGui }}</td>
                  <td>
                    <span class="badge rounded-pill px-3 py-2" :class="trangThaiClass(value.trangThai)">
                      {{ value.trangThai }}
                    </span>
                  </td>
                  <td class="text-nowrap">
                    <button
                      type="button"
                      class="btn btn-outline-primary btn-sm me-1 shadow-sm"
                      data-bs-toggle="modal"
                      data-bs-target="#detailHoSoModal"
                      v-on:click="Object.assign(edit_ho_so, value)"
                    >
                      <i class="bi bi-eye"></i>
                    </button>
                    <template v-if="value.trangThai === 'Chờ duyệt'">
                      <button
                        type="button"
                        class="btn btn-success btn-sm me-1 shadow-sm"
                        :disabled="isSubmitting"
                        v-on:click="changeStatus(value, 'Đã duyệt')"
                      >
                        <i class="bi bi-check-lg"></i>
                      </button>
                      <button
                        type="button"
                        class="btn btn-danger btn-sm shadow-sm"
                        :disabled="isSubmitting"
                        v-on:click="changeStatus(value, 'Từ chối')"
                      >
                        <i class="bi bi-x-lg"></i>
                      </button>
                    </template>
                  </td>
                </tr>
              </template>
              <tr v-if="!hoSoHienThi.length">
                <td colspan="6" class="text-center text-secondary py-4">
                  Không có hồ sơ phù hợp với bộ lọc hiện tại.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Chi Tiết Hồ Sơ (Bootstrap 5) -->
    <div class="modal fade" id="detailHoSoModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <div>
              <h5 class="modal-title fw-bold">Chi tiết hồ sơ — {{ edit_ho_so.hoTen }}</h5>
              <span class="small text-secondary">{{ edit_ho_so.email }}</span>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3 mb-4">
              <div class="col-12 col-md-6">
                <span class="small text-secondary d-block">Số CCCD</span>
                <strong>{{ edit_ho_so.soCCCD || 'Chưa cập nhật' }}</strong>
              </div>
              <div class="col-12 col-md-6">
                <span class="small text-secondary d-block">Số GPLX</span>
                <strong>{{ edit_ho_so.soGPLX || 'Chưa cập nhật' }}</strong>
              </div>
              <div class="col-12">
                <span class="small text-secondary d-block">Trạng thái hồ sơ</span>
                <span class="badge rounded-pill mt-1" :class="trangThaiClass(edit_ho_so.trangThai)">
                  {{ edit_ho_so.trangThai }}
                </span>
              </div>
            </div>

            <div class="border-top pt-3 mb-4">
              <h6 class="fw-bold mb-3">Căn cước công dân</h6>
              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <span class="small text-secondary d-block mb-2">Mặt trước</span>
                  <img v-if="edit_ho_so.anhCCCDMatTruoc" :src="edit_ho_so.anhCCCDMatTruoc" alt="CCCD mặt trước" class="img-fluid rounded border w-100" />
                  <p v-else class="small text-muted">Chưa tải ảnh</p>
                </div>
                <div class="col-12 col-md-6">
                  <span class="small text-secondary d-block mb-2">Mặt sau</span>
                  <img v-if="edit_ho_so.anhCCCDMatSau" :src="edit_ho_so.anhCCCDMatSau" alt="CCCD mặt sau" class="img-fluid rounded border w-100" />
                  <p v-else class="small text-muted">Chưa tải ảnh</p>
                </div>
              </div>
            </div>

            <div class="border-top pt-3">
              <h6 class="fw-bold mb-3">Giấy phép lái xe</h6>
              <img v-if="edit_ho_so.anhGPLX" :src="edit_ho_so.anhGPLX" alt="Ảnh GPLX" class="img-fluid rounded border" style="max-width: 360px;" />
              <p v-else class="small text-muted">Chưa tải ảnh</p>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Đóng</button>
            <button
              v-if="edit_ho_so.trangThai === 'Chờ duyệt'"
              type="button"
              class="btn btn-danger px-4 shadow-sm"
              :disabled="isSubmitting"
              data-bs-dismiss="modal"
              v-on:click="changeStatus(edit_ho_so, 'Từ chối')"
            >
              Từ chối
            </button>
            <button
              v-if="edit_ho_so.trangThai === 'Chờ duyệt'"
              type="button"
              class="btn btn-success px-4 shadow-sm"
              :disabled="isSubmitting"
              data-bs-dismiss="modal"
              v-on:click="changeStatus(edit_ho_so, 'Đã duyệt')"
            >
              Xác thực tài khoản
            </button>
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
      listHoSo: [],
      edit_ho_so: {},
      tuKhoa: '',
      boLocTrangThai: 'Tat ca',
      isLoading: false,
      isSubmitting: false,
      toastMessage: '',
      toastType: 'success',
      cacBoLoc: [
        { giaTri: 'Tat ca', nhan: 'Tất cả' },
        { giaTri: 'Chờ duyệt', nhan: 'Chờ duyệt' },
        { giaTri: 'Đã duyệt', nhan: 'Đã duyệt' },
        { giaTri: 'Từ chối', nhan: 'Từ chối' }
      ]
    }
  },
  created() {
    this.getHoSo()
  },
  computed: {
    hoSoHienThi() {
      const tuKhoaChuanHoa = this.tuKhoa.trim().toLowerCase()
      return this.listHoSo.filter((hoSo) => {
        const dungTrangThai =
          this.boLocTrangThai === 'Tat ca' || hoSo.trangThai === this.boLocTrangThai
        const dungTuKhoa =
          !tuKhoaChuanHoa ||
          [hoSo.hoTen, hoSo.soCCCD, hoSo.soGPLX]
            .filter(Boolean)
            .some((giaTri) => String(giaTri).toLowerCase().includes(tuKhoaChuanHoa))
        return dungTrangThai && dungTuKhoa
      })
    },
    soLuongChoDuyet() {
      return this.listHoSo.filter((hoSo) => hoSo.trangThai === 'Chờ duyệt').length
    },
    soLuongDaXuLy() {
      return this.listHoSo.filter((hoSo) => hoSo.trangThai !== 'Chờ duyệt').length
    }
  },
  methods: {
    getHoSo() {
      this.isLoading = true

      axios
        .get('http://127.0.0.1:8000/api/admin/profiles', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
            Accept: 'application/json'
          }
        })
        .then((response) => {
          if (response.data.status == 1) {
            this.listHoSo = (response.data.data || []).map((hoSo) => ({
              ...hoSo,
              trangThai: this.dinhDangTrangThai(hoSo.trangThai),
              ngayGui: hoSo.ngayGui
                ? new Date(hoSo.ngayGui).toLocaleDateString('vi-VN')
                : ''
            }))
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data.message || 'Không thể tải danh sách hồ sơ.'
          }
        })
        .catch((error) => {
          this.toastType = 'error'
          this.toastMessage =
            error.response?.data?.message || 'Không thể tải danh sách hồ sơ.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    changeStatus(hoSo, trangThai) {
      const action = trangThai === 'Đã duyệt' ? 'duyet' : 'tu_choi'
      this.isSubmitting = true
      this.toastMessage = ''

      axios
        .post(
          'http://127.0.0.1:8000/api/admin/profiles/update-status',
          {
            maHoSo: hoSo.maHoSo,
            action: action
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
            this.toastMessage = response.data.message || 'Cập nhật trạng thái hồ sơ thành công.'
            this.getHoSo()
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data.message || 'Không thể cập nhật hồ sơ.'
          }
        })
        .catch((error) => {
          this.toastType = 'error'
          this.toastMessage =
            error.response?.data?.message || 'Không thể cập nhật hồ sơ.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    trangThaiClass(trangThai) {
      if (trangThai === 'Đã duyệt') return 'bg-success-subtle text-success-emphasis'
      if (trangThai === 'Từ chối') return 'bg-danger-subtle text-danger-emphasis'
      return 'bg-warning-subtle text-warning-emphasis'
    },
    dinhDangTrangThai(status) {
      return (
        { cho_duyet: 'Chờ duyệt', da_duyet: 'Đã duyệt', tu_choi: 'Từ chối' }[status] || status
      )
    }
  }
}
</script>

<style></style>
