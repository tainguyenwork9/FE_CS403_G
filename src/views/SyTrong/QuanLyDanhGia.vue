<template>
  <div class="container py-4 py-lg-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
      <div>
        <p class="text-primary fw-semibold mb-1">CHĂM SÓC KHÁCH HÀNG</p>
        <h1 class="h2 fw-bold mb-1">Quản lý đánh giá dịch vụ</h1>
        <p class="text-secondary mb-0">
          Theo dõi phản hồi sau chuyến thuê, gửi lời cảm ơn/giải đáp chính thức và kiểm duyệt hiển thị công khai.
        </p>
      </div>
      <button type="button" class="btn btn-outline-primary shadow-sm" :disabled="isLoading" v-on:click="getReviews()">
        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="bi bi-arrow-clockwise me-2"></i>
        Làm mới
      </button>
    </div>

    <!-- Thẻ thống kê nhanh -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-md-4 col-lg-2">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Tổng đánh giá</span>
          <strong class="fs-3 fw-bold text-dark">{{ summary.total }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Điểm trung bình</span>
          <strong class="fs-3 fw-bold text-warning">
            {{ Number(summary.average_rating || 0).toFixed(1) }} <i class="bi bi-star-fill fs-5"></i>
          </strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đã phản hồi</span>
          <strong class="fs-3 fw-bold text-success">{{ summary.replied }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Chưa phản hồi</span>
          <strong class="fs-3 fw-bold text-danger">{{ summary.unreplied }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đang hiển thị</span>
          <strong class="fs-3 fw-bold text-primary">{{ summary.visible }}</strong>
        </div>
      </div>
      <div class="col-6 col-md-4 col-lg-2">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đang ẩn</span>
          <strong class="fs-3 fw-bold text-secondary">{{ summary.hidden }}</strong>
        </div>
      </div>
    </div>

    <!-- Thông báo -->
    <div
      v-if="toastMessage"
      class="alert rounded-4 mb-4 d-flex justify-content-between align-items-center shadow-sm"
      :class="toastType === 'success' ? 'alert-success' : 'alert-danger'"
      role="status"
    >
      <span>{{ toastMessage }}</span>
      <button type="button" class="btn-close" v-on:click="toastMessage = ''"></button>
    </div>

    <!-- Card Danh sách đánh giá -->
    <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4">
      <div class="card-header bg-white py-3">
        <form class="row g-2 align-items-center" v-on:submit.prevent="timKiem()">
          <div class="col-12 col-lg-4">
            <div class="input-group">
              <span class="input-group-text bg-light"><i class="bi bi-search text-secondary"></i></span>
              <input
                v-model="tuKhoa"
                type="search"
                class="form-control"
                placeholder="Tìm mã đơn, khách hàng, xe, nội dung..."
              />
              <button type="submit" class="btn btn-primary" :disabled="isLoading">Tìm</button>
            </div>
          </div>
          <div class="col-4 col-lg-2">
            <select v-model="boLocSao" class="form-select" v-on:change="timKiem()">
              <option value="">Tất cả số sao</option>
              <option value="5">5 sao</option>
              <option value="4">4 sao</option>
              <option value="3">3 sao</option>
              <option value="2">2 sao</option>
              <option value="1">1 sao</option>
            </select>
          </div>
          <div class="col-4 col-lg-3">
            <select v-model="boLocPhanHoi" class="form-select" v-on:change="timKiem()">
              <option value="">Trạng thái phản hồi</option>
              <option value="unreplied">Chưa phản hồi</option>
              <option value="replied">Đã phản hồi</option>
            </select>
          </div>
          <div class="col-4 col-lg-3">
            <select v-model="boLocHienThi" class="form-select" v-on:change="timKiem()">
              <option value="">Trạng thái hiển thị</option>
              <option value="true">Đang hiển thị</option>
              <option value="false">Đang ẩn</option>
            </select>
          </div>
        </form>
      </div>

      <div class="card-body">
        <div v-if="isLoading" class="text-center py-5">
          <span class="spinner-border text-primary mb-2"></span>
          <p class="text-secondary mb-0">Đang tải danh sách đánh giá...</p>
        </div>

        <div v-else-if="listReview.length" class="table-responsive">
          <table class="table table-bordered table-striped table-hover align-middle mb-0">
            <thead class="text-center text-nowrap table-light">
              <tr>
                <th>Đơn &amp; Xe</th>
                <th>Khách hàng</th>
                <th>Đánh giá của khách</th>
                <th>Phản hồi của cửa hàng</th>
                <th>Hiển thị</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in listReview" :key="item.id">
                <td class="small">
                  <div class="fw-bold text-primary">Đơn #{{ item.booking_id }}</div>
                  <div class="fw-semibold text-dark">{{ item.vehicle?.tenXe || `Xe #${item.car_id}` }}</div>
                  <div v-if="item.vehicle?.bienSo" class="text-secondary">{{ item.vehicle.bienSo }}</div>
                </td>
                <td class="small">
                  <div class="fw-semibold">{{ item.customer?.hoTen || `User #${item.user_id}` }}</div>
                  <div v-if="item.customer?.soDienThoai" class="text-secondary">{{ item.customer.soDienThoai }}</div>
                  <div class="text-muted">{{ dinhDangNgayGio(item.created_at) }}</div>
                </td>
                <td class="small" style="min-width: 220px;">
                  <div class="mb-1">
                    <i
                      v-for="s in 5"
                      :key="s"
                      class="bi me-1"
                      :class="s <= item.so_sao ? 'bi-star-fill text-warning' : 'bi-star text-secondary'"
                    ></i>
                    <strong class="ms-1">({{ item.so_sao }}/5)</strong>
                  </div>
                  <div class="text-dark" style="white-space: pre-line;">
                    {{ item.noi_dung || 'Không có nhận xét chi tiết.' }}
                  </div>
                </td>
                <td class="small" style="min-width: 220px;">
                  <template v-if="item.da_phan_hoi">
                    <div class="text-dark mb-1" style="white-space: pre-line;">{{ item.phan_hoi }}</div>
                    <div class="text-muted" style="font-size: 0.78rem;">
                      NV: <strong>{{ item.nhan_vien_phan_hoi_ten || 'MotoRent' }}</strong>
                      <span v-if="item.ngay_phan_hoi"> · {{ dinhDangNgayGio(item.ngay_phan_hoi) }}</span>
                    </div>
                  </template>
                  <span v-else class="badge bg-warning-subtle text-warning-emphasis">Chưa phản hồi</span>
                </td>
                <td class="text-center text-nowrap">
                  <span
                    class="badge rounded-pill px-3 py-2"
                    :class="item.trang_thai_hien_thi ? 'bg-success-subtle text-success-emphasis' : 'bg-secondary-subtle text-secondary-emphasis'"
                  >
                    {{ item.trang_thai_hien_thi ? 'Công khai' : 'Đang ẩn' }}
                  </span>
                </td>
                <td class="text-center text-nowrap">
                  <button
                    type="button"
                    class="btn btn-primary btn-sm me-1 shadow-sm"
                    v-on:click="moModalPhanHoi(item)"
                  >
                    <i class="bi bi-reply me-1"></i>
                    {{ item.da_phan_hoi ? 'Sửa PH' : 'Phản hồi' }}
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm shadow-sm"
                    :class="item.trang_thai_hien_thi ? 'btn-outline-secondary' : 'btn-outline-success'"
                    :title="item.trang_thai_hien_thi ? 'Ẩn đánh giá khỏi trang công khai' : 'Hiển thị lại đánh giá'"
                    :disabled="isSubmitting"
                    v-on:click="doiTrangThaiHienThi(item)"
                  >
                    <i :class="item.trang_thai_hien_thi ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="text-center py-5 text-secondary">
          <i class="bi bi-star fs-1 d-block mb-2"></i>
          Không tìm thấy đánh giá nào phù hợp với bộ lọc hiện tại.
        </div>
      </div>

      <div v-if="pagination.last_page > 1" class="card-footer bg-light d-flex justify-content-between align-items-center">
        <span class="small text-secondary">
          Trang <strong>{{ pagination.current_page }}</strong> / {{ pagination.last_page }} (Tổng {{ pagination.total }} đánh giá)
        </span>
        <div class="d-flex gap-2">
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary"
            :disabled="pagination.current_page <= 1"
            v-on:click="chuyenTrang(pagination.current_page - 1)"
          >
            Trước
          </button>
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary"
            :disabled="pagination.current_page >= pagination.last_page"
            v-on:click="chuyenTrang(pagination.current_page + 1)"
          >
            Sau
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Phản Hồi Đánh Giá -->
    <div ref="replyModalEl" class="modal fade" id="replyReviewModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">
              <i class="bi bi-reply-fill text-primary me-2"></i>Phản hồi đánh giá #{{ edit_review.id }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <form v-on:submit.prevent="luuPhanHoi()">
            <div class="modal-body">
              <div v-if="modalError" class="alert alert-danger small rounded-3">{{ modalError }}</div>

              <div class="bg-light border rounded-3 p-3 small mb-3">
                <div class="d-flex justify-content-between mb-1">
                  <strong>{{ edit_review.customer?.hoTen }} · Đơn #{{ edit_review.booking_id }}</strong>
                  <span>
                    <i
                      v-for="s in 5"
                      :key="s"
                      class="bi me-1"
                      :class="s <= edit_review.so_sao ? 'bi-star-fill text-warning' : 'bi-star text-secondary'"
                    ></i>
                  </span>
                </div>
                <div class="text-secondary mb-1">Xe: {{ edit_review.vehicle?.tenXe }} ({{ edit_review.vehicle?.bienSo }})</div>
                <div class="text-dark mt-2">{{ edit_review.noi_dung || 'Không có nhận xét chi tiết.' }}</div>
              </div>

              <div class="mb-2">
                <label class="form-label fw-bold small">Nội dung phản hồi chính thức từ MotoRent <span class="text-danger">*</span></label>
                <textarea
                  v-model="edit_review.phan_hoi"
                  rows="4"
                  maxlength="2000"
                  class="form-control"
                  placeholder="VD: Cảm ơn quý khách đã tin tưởng sử dụng dịch vụ của MotoRent..."
                  required
                ></textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Hủy</button>
              <button type="submit" class="btn btn-primary px-4 fw-semibold shadow-sm" :disabled="isSubmitting">
                <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                Gửi phản hồi
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { Modal } from 'bootstrap'

const API_BASE = 'http://127.0.0.1:8000/api'

export default {
  data() {
    return {
      listReview: [],
      edit_review: {
        id: null,
        booking_id: null,
        so_sao: 5,
        noi_dung: '',
        phan_hoi: '',
        customer: null,
        vehicle: null
      },
      tuKhoa: '',
      boLocSao: '',
      boLocPhanHoi: '',
      boLocHienThi: '',
      trangHienTai: 1,
      pagination: {
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0
      },
      summary: {
        total: 0,
        visible: 0,
        hidden: 0,
        replied: 0,
        unreplied: 0,
        average_rating: 0
      },
      isLoading: false,
      isSubmitting: false,
      toastMessage: '',
      toastType: 'success',
      modalError: ''
    }
  },
  created() {
    this.getReviews()
  },
  methods: {
    authHeaders() {
      return {
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        Accept: 'application/json'
      }
    },
    getReviews() {
      this.isLoading = true

      axios
        .get(`${API_BASE}/staff/reviews`, {
          params: {
            so_sao: this.boLocSao || undefined,
            replied: this.boLocPhanHoi || undefined,
            visible: this.boLocHienThi || undefined,
            search: this.tuKhoa.trim() || undefined,
            page: this.trangHienTai,
            per_page: this.pagination.per_page
          },
          headers: this.authHeaders()
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            const data = response.data.data || {}
            this.listReview = data.items || []
            if (data.pagination) Object.assign(this.pagination, data.pagination)
            if (data.summary) Object.assign(this.summary, data.summary)
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data?.message || 'Không thể tải danh sách đánh giá.'
          }
        })
        .catch((error) => {
          this.toastType = 'error'
          this.toastMessage =
            error.response?.data?.message || 'Không thể tải danh sách đánh giá.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    moModalPhanHoi(item) {
      this.edit_review = Object.assign({}, item, { phan_hoi: item.phan_hoi || '' })
      this.modalError = ''
      Modal.getOrCreateInstance(this.$refs.replyModalEl).show()
    },
    luuPhanHoi() {
      if (!this.edit_review.id) return
      this.isSubmitting = true
      this.modalError = ''

      axios
        .post(
          `${API_BASE}/staff/reviews/${this.edit_review.id}/reply`,
          { phan_hoi: this.edit_review.phan_hoi },
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            Modal.getOrCreateInstance(this.$refs.replyModalEl).hide()
            this.toastType = 'success'
            this.toastMessage = response.data?.message || 'Đã gửi phản hồi đánh giá.'
            this.getReviews()
          } else {
            this.modalError = response.data?.message || 'Không thể gửi phản hồi.'
          }
        })
        .catch((error) => {
          const errors = error.response?.data?.errors
          this.modalError = errors
            ? Object.values(errors).flat().join(' ')
            : error.response?.data?.message || 'Không thể gửi phản hồi.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    doiTrangThaiHienThi(item) {
      this.isSubmitting = true
      this.toastMessage = ''

      axios
        .patch(
          `${API_BASE}/staff/reviews/${item.id}/visibility`,
          { trang_thai_hien_thi: !item.trang_thai_hien_thi },
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            this.toastType = 'success'
            this.toastMessage = response.data?.message || 'Đã cập nhật trạng thái hiển thị.'
            this.getReviews()
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data?.message || 'Không thể cập nhật trạng thái hiển thị.'
          }
        })
        .catch((error) => {
          this.toastType = 'error'
          this.toastMessage =
            error.response?.data?.message || 'Không thể cập nhật trạng thái hiển thị.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    timKiem() {
      this.trangHienTai = 1
      this.getReviews()
    },
    chuyenTrang(page) {
      this.trangHienTai = page
      this.getReviews()
    },
    dinhDangNgayGio(isoString) {
      if (!isoString) return ''
      return new Date(isoString).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    }
  }
}
</script>

<style></style>
