<template>
  <div class="container py-4 py-lg-5 mr-enter">
    <div class="mr-page-header">
      <div>
        <p class="mr-page-context">Khu vực nhân viên</p>
        <h1 class="mr-page-title">Kiểm tra hồ sơ xác thực</h1>
        <p class="mr-page-subtitle">Đối chiếu ảnh CCCD và giấy phép lái xe trước khi khách hàng đặt xe</p>
      </div>
      <button type="button" class="btn btn-outline-secondary" :disabled="isLoading" v-on:click="getHoSo()">
        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="bi bi-arrow-clockwise me-1"></i>
        Làm mới
      </button>
    </div>

    <!-- 3 thẻ số liệu -->
    <div class="row g-3 mb-4">
      <div class="col-12 col-md-4">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Tổng hồ sơ</span>
          <strong class="mr-stat-value">{{ listHoSo.length }}</strong>
        </div>
      </div>
      <div class="col-12 col-md-4">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Chờ duyệt</span>
          <strong class="mr-stat-value" :class="soLuongChoDuyet > 0 ? 'text-primary' : ''">{{ soLuongChoDuyet }}</strong>
        </div>
      </div>
      <div class="col-12 col-md-4">
        <div class="mr-stat-card">
          <span class="mr-stat-label">Đã xử lý</span>
          <strong class="mr-stat-value">{{ soLuongDaXuLy }}</strong>
        </div>
      </div>
    </div>

    <!-- Thông báo -->
    <div v-if="toastMessage" class="alert mb-4 d-flex justify-content-between align-items-center" :class="toastType === 'success' ? 'alert-success' : 'alert-danger'" role="status">
      <span>{{ toastMessage }}</span>
      <button type="button" class="btn-close" v-on:click="toastMessage = ''"></button>
    </div>

    <!-- Bảng danh sách hồ sơ -->
    <div class="card">
      <div class="card-header">
        <div class="row g-3 align-items-center">
          <div class="col-12 col-lg-5">
            <div class="input-group">
              <span class="input-group-text"><i class="bi bi-search"></i></span>
              <input v-model="tuKhoa" type="search" class="form-control" placeholder="Tìm tên, CCCD, GPLX" />
            </div>
          </div>
          <div class="col-12 col-lg-7 d-flex justify-content-lg-end">
            <div class="mr-filter-group">
              <button
                v-for="boLoc in cacBoLoc"
                :key="boLoc.giaTri"
                type="button"
                class="mr-filter-btn"
                :class="{ 'is-active': boLocTrangThai === boLoc.giaTri }"
                v-on:click="boLocTrangThai = boLoc.giaTri"
              >
                {{ boLoc.nhan }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="card-body p-0">
        <div v-if="isLoading" class="text-center py-5">
          <span class="spinner-border spinner-border-sm text-secondary mb-2"></span>
          <p class="text-secondary small mb-0">Đang tải danh sách hồ sơ</p>
        </div>

        <div v-else class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th style="width: 56px;">STT</th>
                <th>Khách hàng</th>
                <th>Giấy tờ</th>
                <th>Ngày gửi</th>
                <th>Trạng thái</th>
                <th class="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(value, index) in hoSoHienThi" :key="value.maHoSo">
                <td class="mr-mono text-secondary">{{ index + 1 }}</td>
                <td class="small">
                  <strong class="d-block text-dark">{{ value.hoTen }}</strong>
                  <span class="text-secondary">{{ value.email }}</span>
                </td>
                <td class="small mr-mono">
                  <span class="d-block text-dark">CCCD: {{ value.soCCCD }}</span>
                  <span class="text-secondary">GPLX: {{ value.soGPLX }}</span>
                </td>
                <td class="small mr-mono text-nowrap text-secondary">{{ value.ngayGui }}</td>
                <td class="text-nowrap">
                  <span class="mr-status" :class="layStatusClass(value.trangThai)">
                    {{ value.trangThai }}
                  </span>
                </td>
                <td class="text-end text-nowrap">
                  <button
                    type="button"
                    class="btn btn-outline-secondary btn-sm me-1"
                    data-bs-toggle="modal"
                    data-bs-target="#detailHoSoModal"
                    v-on:click="Object.assign(edit_ho_so, value)"
                  >
                    Xem ảnh
                  </button>
                  <template v-if="value.trangThai === 'Chờ duyệt'">
                    <button
                      type="button"
                      class="btn btn-primary btn-sm me-1"
                      :disabled="isSubmitting"
                      v-on:click="changeStatus(value, 'Đã duyệt')"
                    >
                      Duyệt
                    </button>
                    <button
                      type="button"
                      class="btn btn-outline-danger btn-sm"
                      :disabled="isSubmitting"
                      v-on:click="changeStatus(value, 'Từ chối')"
                    >
                      Từ chối
                    </button>
                  </template>
                </td>
              </tr>
              <tr v-if="!hoSoHienThi.length">
                <td colspan="6" class="text-center text-secondary small py-5">
                  Không có hồ sơ phù hợp với bộ lọc hiện tại.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Chi Tiết Hồ Sơ -->
    <div class="modal fade" id="detailHoSoModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <div>
              <h5 class="modal-title">Chi tiết hồ sơ — {{ edit_ho_so.hoTen }}</h5>
              <span class="small text-secondary">{{ edit_ho_so.email }}</span>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3 mb-4 small">
              <div class="col-12 col-md-4">
                <span class="text-secondary d-block">Số CCCD</span>
                <strong class="mr-mono">{{ edit_ho_so.soCCCD || 'Chưa cập nhật' }}</strong>
              </div>
              <div class="col-12 col-md-4">
                <span class="text-secondary d-block">Số GPLX</span>
                <strong class="mr-mono">{{ edit_ho_so.soGPLX || 'Chưa cập nhật' }}</strong>
              </div>
              <div class="col-12 col-md-4">
                <span class="text-secondary d-block">Trạng thái</span>
                <span class="mr-status mt-1" :class="layStatusClass(edit_ho_so.trangThai)">
                  {{ edit_ho_so.trangThai }}
                </span>
              </div>
            </div>

            <div class="pt-3 mb-4" style="border-top: 1px solid var(--hairline);">
              <h6 class="mb-3">Căn cước công dân</h6>
              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <span class="small text-secondary d-block mb-2">Mặt trước</span>
                  <img v-if="edit_ho_so.anhCCCDMatTruoc" :src="edit_ho_so.anhCCCDMatTruoc" alt="CCCD mặt trước" class="img-fluid rounded-2 w-100" style="border: 1px solid var(--hairline);" />
                  <p v-else class="small text-secondary">Chưa tải ảnh</p>
                </div>
                <div class="col-12 col-md-6">
                  <span class="small text-secondary d-block mb-2">Mặt sau</span>
                  <img v-if="edit_ho_so.anhCCCDMatSau" :src="edit_ho_so.anhCCCDMatSau" alt="CCCD mặt sau" class="img-fluid rounded-2 w-100" style="border: 1px solid var(--hairline);" />
                  <p v-else class="small text-secondary">Chưa tải ảnh</p>
                </div>
              </div>
            </div>

            <div class="pt-3" style="border-top: 1px solid var(--hairline);">
              <h6 class="mb-3">Giấy phép lái xe</h6>
              <img v-if="edit_ho_so.anhGPLX" :src="edit_ho_so.anhGPLX" alt="Ảnh GPLX" class="img-fluid rounded-2" style="max-width: 360px; border: 1px solid var(--hairline);" />
              <p v-else class="small text-secondary">Chưa tải ảnh</p>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Đóng</button>
            <button
              v-if="edit_ho_so.trangThai === 'Chờ duyệt'"
              type="button"
              class="btn btn-outline-danger"
              :disabled="isSubmitting"
              data-bs-dismiss="modal"
              v-on:click="changeStatus(edit_ho_so, 'Từ chối')"
            >
              Từ chối
            </button>
            <button
              v-if="edit_ho_so.trangThai === 'Chờ duyệt'"
              type="button"
              class="btn btn-primary"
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
          if (Boolean(response.data?.status)) {
            this.listHoSo = (response.data.data || []).map((hoSo) => ({
              ...hoSo,
              trangThai: this.dinhDangTrangThai(hoSo.trangThai),
              ngayGui: hoSo.ngayGui
                ? new Date(hoSo.ngayGui).toLocaleDateString('vi-VN')
                : ''
            }))
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data?.message || 'Không thể tải danh sách hồ sơ.'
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
          if (Boolean(response.data?.status)) {
            this.toastType = 'success'
            this.toastMessage = response.data?.message || 'Cập nhật trạng thái hồ sơ thành công.'
            this.getHoSo()
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data?.message || 'Không thể cập nhật hồ sơ.'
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
    layStatusClass(trangThai) {
      if (trangThai === 'Đã duyệt') return 'mr-status--ok'
      if (trangThai === 'Từ chối') return 'mr-status--err'
      return 'mr-status--warn'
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
