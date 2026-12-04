<template>
  <div ref="modalEl" class="modal fade" :id="modalId" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-xl modal-dialog-scrollable">
      <div class="modal-content">
        <div class="modal-header">
          <div>
            <h5 class="modal-title fw-bold">
              <i class="bi bi-receipt-cutoff text-primary me-2"></i>
              Quản lý &amp; Thanh toán phụ phí — Đơn #{{ bookingInfo?.id }}
            </h5>
            <span v-if="bookingInfo" class="small text-secondary">
              {{ bookingInfo.vehicle?.tenXe || 'Xe thuê' }}
              <span v-if="bookingInfo.vehicle?.bienSo"> ({{ bookingInfo.vehicle.bienSo }})</span>
              · Trạng thái đơn: <strong>{{ surchargeData.booking_status || bookingInfo.status }}</strong>
            </span>
          </div>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>

        <div class="modal-body">
          <div v-if="isLoading" class="text-center py-5">
            <span class="spinner-border text-primary mb-2"></span>
            <p class="text-secondary small mb-0">Đang tải thông tin phụ phí...</p>
          </div>

          <template v-else>
            <!-- Thông báo thao tác -->
            <div
              v-if="alertMessage"
              class="alert small rounded-3 d-flex justify-content-between align-items-center mb-3"
              :class="alertClass"
            >
              <span>{{ alertMessage }}</span>
              <button type="button" class="btn-close" v-on:click="alertMessage = ''"></button>
            </div>

            <!-- 3 Thẻ tổng hợp tiền phụ phí -->
            <div class="row g-3 mb-4">
              <div class="col-4">
                <div class="card bg-light border rounded-3 p-3 h-100">
                  <span class="small text-secondary d-block">Tổng phụ phí</span>
                  <strong class="fs-5 text-dark">{{ dinhDangTien(surchargeData.tong_phu_phi) }}đ</strong>
                </div>
              </div>
              <div class="col-4">
                <div class="card bg-success-subtle border border-success-subtle rounded-3 p-3 h-100">
                  <span class="small text-secondary d-block">Đã thanh toán</span>
                  <strong class="fs-5 text-success">{{ dinhDangTien(surchargeData.da_thanh_toan) }}đ</strong>
                </div>
              </div>
              <div class="col-4">
                <div class="card bg-danger-subtle border border-danger-subtle rounded-3 p-3 h-100">
                  <span class="small text-secondary d-block">Còn chưa thu</span>
                  <strong class="fs-5 text-danger">{{ dinhDangTien(surchargeData.chua_thanh_toan) }}đ</strong>
                </div>
              </div>
            </div>

            <!-- Gợi ý phụ phí 1-click (nếu mở từ bước kiểm tra trả xe PB16) -->
            <div v-if="laNhanVien && coTheThemPhuPhi && suggestedList.length" class="card border-warning mb-4 rounded-3">
              <div class="card-header bg-warning-subtle py-2">
                <strong class="small text-warning-emphasis">
                  <i class="bi bi-lightbulb me-1"></i>Gợi ý phụ phí tự động từ kết quả kiểm tra xe (1-click thêm nhanh)
                </strong>
              </div>
              <div class="card-body py-2">
                <div
                  v-for="(goiY, idx) in suggestedList"
                  :key="idx"
                  class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 py-2"
                  :class="{ 'border-top': idx > 0 }"
                >
                  <div class="small">
                    <span class="badge bg-warning text-dark me-2">{{ dinhDangLoaiPhuPhi(goiY.loai_phu_phi) }}</span>
                    <strong>{{ goiY.ten_phu_phi }}</strong>
                    <div class="text-secondary">{{ goiY.ghi_chu }}</div>
                  </div>
                  <div class="d-flex align-items-center gap-2">
                    <input
                      v-model.number="goiY.so_tien_nhap"
                      type="number"
                      min="1000"
                      step="1000"
                      class="form-control form-control-sm"
                      style="width: 140px;"
                      placeholder="Nhập số tiền"
                    />
                    <button
                      type="button"
                      class="btn btn-sm btn-primary text-nowrap"
                      :disabled="isSubmitting || !goiY.so_tien_nhap || goiY.so_tien_nhap < 1000"
                      v-on:click="themNhanhGoiY(goiY)"
                    >
                      <i class="bi bi-plus-lg me-1"></i>Thêm
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="row g-4">
              <!-- Cột trái: Danh sách phụ phí + Form thêm mới (NV) -->
              <div :class="surchargeData.chua_thanh_toan > 0 ? 'col-12 col-lg-7' : 'col-12'">
                <h6 class="fw-bold mb-2">Danh sách khoản phụ phí</h6>
                <div v-if="surchargeData.items.length" class="table-responsive mb-4">
                  <table class="table table-bordered table-striped table-hover align-middle small mb-0">
                    <thead class="table-light text-center text-nowrap">
                      <tr>
                        <th>Loại &amp; Hạng mục</th>
                        <th>Số tiền</th>
                        <th>Trạng thái</th>
                        <th v-if="laNhanVien">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="item in surchargeData.items" :key="item.id">
                        <td>
                          <span class="badge bg-light text-dark border me-1">{{ dinhDangLoaiPhuPhi(item.loai_phu_phi) }}</span>
                          <strong class="d-block mt-1">{{ item.ten_phu_phi }}</strong>
                          <span v-if="item.ghi_chu" class="text-secondary d-block">{{ item.ghi_chu }}</span>
                        </td>
                        <td class="text-end text-nowrap fw-bold text-primary">
                          {{ dinhDangTien(item.so_tien) }}đ
                        </td>
                        <td class="text-center text-nowrap">
                          <span class="badge rounded-pill" :class="layBadgeTrangThaiTT(item.trang_thai_thanh_toan)">
                            {{ dinhDangTrangThaiTT(item.trang_thai_thanh_toan) }}
                          </span>
                          <div v-if="item.phuong_thuc_thanh_toan" class="text-secondary mt-1" style="font-size: 0.75rem;">
                            {{ item.phuong_thuc_thanh_toan === 'tien_mat' ? 'Tiền mặt' : 'Chuyển khoản QR' }}
                          </div>
                        </td>
                        <td v-if="laNhanVien" class="text-center">
                          <button
                            v-if="item.trang_thai_thanh_toan === 'chua_thanh_toan'"
                            type="button"
                            class="btn btn-outline-danger btn-sm"
                            title="Hủy khoản phụ phí nhập nhầm"
                            :disabled="isSubmitting"
                            v-on:click="huyPhuPhi(item)"
                          >
                            <i class="bi bi-trash"></i>
                          </button>
                          <span v-else class="text-muted">—</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div v-else class="alert alert-light border text-center small py-3 mb-4">
                  Đơn đặt xe chưa có khoản phụ phí nào được ghi nhận.
                </div>

                <!-- Form thêm phụ phí dành cho Nhân viên -->
                <div v-if="laNhanVien && coTheThemPhuPhi" class="card bg-light border rounded-3 p-3">
                  <h6 class="fw-bold mb-3">
                    <i class="bi bi-plus-circle text-primary me-1"></i>Ghi nhận khoản phụ phí mới
                  </h6>
                  <form v-on:submit.prevent="themPhuPhi()">
                    <div class="row g-2">
                      <div class="col-12 col-sm-6">
                        <label class="form-label small fw-bold">Loại phụ phí</label>
                        <select v-model="them_phu_phi.loai_phu_phi" class="form-select form-select-sm" required>
                          <option v-for="loai in danhSachLoaiPhuPhi" :key="loai.value" :value="loai.value">
                            {{ loai.label }}
                          </option>
                        </select>
                      </div>
                      <div class="col-12 col-sm-6">
                        <label class="form-label small fw-bold">Số tiền (VNĐ) <span class="text-danger">*</span></label>
                        <input
                          v-model.number="them_phu_phi.so_tien"
                          type="number"
                          min="1000"
                          step="1000"
                          class="form-control form-control-sm"
                          placeholder="VD: 50000"
                          required
                        />
                      </div>
                      <div class="col-12">
                        <label class="form-label small fw-bold">Tên hiển thị khoản thu</label>
                        <input
                          v-model="them_phu_phi.ten_phu_phi"
                          type="text"
                          class="form-control form-control-sm"
                          placeholder="Để trống sẽ tự đặt theo loại phụ phí"
                        />
                      </div>
                      <div class="col-12">
                        <label class="form-label small fw-bold">Ghi chú chi tiết</label>
                        <textarea
                          v-model="them_phu_phi.ghi_chu"
                          rows="2"
                          class="form-control form-control-sm"
                          placeholder="VD: Giao 100%, trả 75% (thiếu 1 mức xăng)..."
                        ></textarea>
                      </div>
                      <div class="col-12 text-end mt-2">
                        <button type="submit" class="btn btn-primary btn-sm px-3 fw-semibold" :disabled="isSubmitting">
                          <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-1"></span>
                          <i v-else class="bi bi-plus-lg me-1"></i>Thêm phụ phí
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>

              <!-- Cột phải: Mã VietQR PHUPHI{id} & Xác nhận thanh toán -->
              <div v-if="surchargeData.chua_thanh_toan > 0 && surchargeData.payment_info" class="col-12 col-lg-5">
                <div class="card border-primary shadow-sm rounded-3 h-100">
                  <div class="card-header bg-primary text-white py-2">
                    <h6 class="mb-0 fw-bold">
                      <i class="bi bi-qr-code-scan me-1"></i>Thanh toán phụ phí ({{ surchargeData.payment_info.description }})
                    </h6>
                  </div>
                  <div class="card-body text-center">
                    <div class="border rounded-3 p-2 bg-light d-inline-block mb-3">
                      <img
                        :src="surchargeData.payment_info.qr_url"
                        :alt="`VietQR ${surchargeData.payment_info.description}`"
                        class="img-fluid rounded"
                        style="max-width: 220px;"
                      />
                    </div>

                    <div class="text-start small bg-light border rounded-3 p-3 mb-3">
                      <div class="d-flex justify-content-between mb-1">
                        <span class="text-secondary">Ngân hàng:</span>
                        <strong>{{ surchargeData.payment_info.bank_code }}</strong>
                      </div>
                      <div class="d-flex justify-content-between mb-1">
                        <span class="text-secondary">Chủ TK:</span>
                        <strong>{{ surchargeData.payment_info.account_name }}</strong>
                      </div>
                      <div class="d-flex justify-content-between align-items-center mb-1">
                        <span class="text-secondary">Số tài khoản:</span>
                        <div>
                          <strong class="font-monospace me-1">{{ surchargeData.payment_info.account_number }}</strong>
                          <button
                            type="button"
                            class="btn btn-link btn-sm p-0 text-decoration-none"
                            v-on:click="saoChep(surchargeData.payment_info.account_number, 'acc')"
                          >
                            {{ copiedField === 'acc' ? 'Đã chép' : 'Copy' }}
                          </button>
                        </div>
                      </div>
                      <div class="d-flex justify-content-between mb-1">
                        <span class="text-secondary">Số tiền cần thu:</span>
                        <strong class="text-danger fs-6">{{ dinhDangTien(surchargeData.payment_info.amount) }}đ</strong>
                      </div>
                      <div class="d-flex justify-content-between align-items-center border-top pt-2 mt-2">
                        <span class="text-secondary">Nội dung CK:</span>
                        <div>
                          <strong class="text-primary font-monospace fs-6 me-1">{{ surchargeData.payment_info.description }}</strong>
                          <button
                            type="button"
                            class="btn btn-link btn-sm p-0 text-decoration-none"
                            v-on:click="saoChep(surchargeData.payment_info.description, 'des')"
                          >
                            {{ copiedField === 'des' ? 'Đã chép' : 'Copy' }}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div class="d-grid gap-2">
                      <button
                        type="button"
                        class="btn btn-success fw-semibold shadow-sm"
                        :disabled="isVerifying || isSubmitting"
                        v-on:click="xacThucChuyenKhoanSePay()"
                      >
                        <span v-if="isVerifying" class="spinner-border spinner-border-sm me-2"></span>
                        <i v-else class="bi bi-shield-check me-1"></i>
                        {{ isVerifying ? 'Đang đối soát SePay...' : 'Xác thực chuyển khoản phụ phí (SePay)' }}
                      </button>

                      <button
                        v-if="laNhanVien"
                        type="button"
                        class="btn btn-outline-primary fw-semibold"
                        :disabled="isSubmitting || isVerifying"
                        v-on:click="xacNhanThuTienMat()"
                      >
                        <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                        <i v-else class="bi bi-cash-coin me-1"></i>
                        Thu tiền mặt tại quầy (1-click)
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Đóng</button>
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
  name: 'XuLyPhuPhiModal',
  props: {
    modalId: {
      type: String,
      default: 'xuLyPhuPhiModal'
    },
    mode: {
      type: String,
      default: 'customer'
    }
  },
  emits: ['updated'],
  data() {
    return {
      activeMode: this.mode,
      bookingInfo: null,
      surchargeData: {
        booking_id: null,
        booking_status: '',
        items: [],
        tong_phu_phi: 0,
        da_thanh_toan: 0,
        chua_thanh_toan: 0,
        payment_info: null
      },
      suggestedList: [],
      them_phu_phi: {
        loai_phu_phi: 'qua_gio',
        ten_phu_phi: '',
        so_tien: 25000,
        ghi_chu: ''
      },
      danhSachLoaiPhuPhi: [
        { value: 'qua_gio', label: 'Quá giờ trả xe' },
        { value: 'thieu_xang', label: 'Thiếu xăng' },
        { value: 'hu_hong', label: 'Hư hỏng xe' },
        { value: 've_sinh', label: 'Vệ sinh xe' },
        { value: 'vi_pham_hop_dong', label: 'Thiếu phụ kiện / Vi phạm HĐ' },
        { value: 'khac', label: 'Phụ phí khác' }
      ],
      isLoading: false,
      isSubmitting: false,
      isVerifying: false,
      alertMessage: '',
      alertType: 'success',
      copiedField: ''
    }
  },
  computed: {
    laNhanVien() {
      return this.activeMode === 'staff'
    },
    coTheThemPhuPhi() {
      return (this.surchargeData.booking_status || this.bookingInfo?.status) === 'IN_PROGRESS'
    },
    alertClass() {
      if (this.alertType === 'danger') return 'alert-danger'
      if (this.alertType === 'warning') return 'alert-warning'
      return 'alert-success'
    }
  },
  methods: {
    authHeaders() {
      return {
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        Accept: 'application/json'
      }
    },
    open(booking, suggestions, customMode) {
      this.activeMode = customMode || this.mode
      this.bookingInfo = Object.assign({}, booking)
      this.alertMessage = ''
      this.them_phu_phi = {
        loai_phu_phi: 'qua_gio',
        ten_phu_phi: '',
        so_tien: 25000,
        ghi_chu: ''
      }
      this.suggestedList = Array.isArray(suggestions)
        ? suggestions.map((s) => ({
            ...s,
            so_tien_nhap: s.so_tien_goi_y ?? ''
          }))
        : []

      Modal.getOrCreateInstance(this.$refs.modalEl).show()
      this.getPhuPhi(booking.id)
    },
    getPhuPhi(bookingId) {
      this.isLoading = true

      axios
        .get(`${API_BASE}/bookings/${bookingId}/surcharges`, {
          headers: this.authHeaders()
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            this.ganDuLieuPhuPhi(response.data.data)
          } else {
            this.alertType = 'danger'
            this.alertMessage = response.data?.message || 'Không thể tải danh sách phụ phí.'
          }
        })
        .catch((error) => {
          this.alertType = 'danger'
          this.alertMessage =
            error.response?.data?.message || 'Không thể tải danh sách phụ phí.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    ganDuLieuPhuPhi(data) {
      if (!data) return
      this.surchargeData = {
        booking_id: data.booking_id,
        booking_status: data.booking_status || this.bookingInfo?.status || '',
        items: data.items || [],
        tong_phu_phi: data.tong_phu_phi || 0,
        da_thanh_toan: data.da_thanh_toan || 0,
        chua_thanh_toan: data.chua_thanh_toan || 0,
        payment_info: data.payment_info || null
      }
    },
    themNhanhGoiY(goiY) {
      this.them_phu_phi = {
        loai_phu_phi: goiY.loai_phu_phi,
        ten_phu_phi: goiY.ten_phu_phi,
        so_tien: Number(goiY.so_tien_nhap),
        ghi_chu: goiY.ghi_chu || ''
      }
      this.themPhuPhi(goiY)
    },
    themPhuPhi(goiYRef) {
      if (!this.bookingInfo?.id) return
      this.isSubmitting = true
      this.alertMessage = ''

      axios
        .post(
          `${API_BASE}/staff/bookings/${this.bookingInfo.id}/surcharges`,
          {
            loai_phu_phi: this.them_phu_phi.loai_phu_phi,
            ten_phu_phi: this.them_phu_phi.ten_phu_phi.trim() || null,
            so_tien: Number(this.them_phu_phi.so_tien),
            ghi_chu: this.them_phu_phi.ghi_chu.trim() || null
          },
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            this.ganDuLieuPhuPhi(response.data.data)
            this.alertType = 'success'
            this.alertMessage = response.data?.message || 'Đã thêm khoản phụ phí.'
            if (goiYRef) {
              this.suggestedList = this.suggestedList.filter((item) => item !== goiYRef)
            }
            this.them_phu_phi.ten_phu_phi = ''
            this.them_phu_phi.ghi_chu = ''
            this.$emit('updated', { message: this.alertMessage, data: response.data?.data })
          } else {
            this.alertType = 'danger'
            this.alertMessage = response.data?.message || 'Không thể thêm phụ phí.'
          }
        })
        .catch((error) => {
          const errors = error.response?.data?.errors
          this.alertType = 'danger'
          this.alertMessage = errors
            ? Object.values(errors).flat().join(' ')
            : error.response?.data?.message || 'Không thể thêm phụ phí.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    huyPhuPhi(item) {
      this.isSubmitting = true
      this.alertMessage = ''

      axios
        .delete(`${API_BASE}/staff/surcharges/${item.id}`, {
          headers: this.authHeaders()
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            this.ganDuLieuPhuPhi(response.data.data)
            this.alertType = 'success'
            this.alertMessage = response.data?.message || 'Đã hủy khoản phụ phí.'
            this.$emit('updated', { message: this.alertMessage, data: response.data?.data })
          } else {
            this.alertType = 'danger'
            this.alertMessage = response.data?.message || 'Không thể hủy khoản phụ phí.'
          }
        })
        .catch((error) => {
          this.alertType = 'danger'
          this.alertMessage =
            error.response?.data?.message || 'Không thể hủy khoản phụ phí.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    xacNhanThuTienMat() {
      if (!this.bookingInfo?.id) return
      this.isSubmitting = true
      this.alertMessage = ''

      axios
        .post(
          `${API_BASE}/staff/bookings/${this.bookingInfo.id}/surcharges/confirm-cash`,
          {},
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            this.ganDuLieuPhuPhi(response.data.data)
            this.alertType = 'success'
            this.alertMessage = response.data?.message || 'Đã xác nhận thu tiền mặt phụ phí.'
            this.$emit('updated', { message: this.alertMessage, data: response.data?.data })
          } else {
            this.alertType = 'danger'
            this.alertMessage = response.data?.message || 'Không thể xác nhận thu tiền mặt.'
          }
        })
        .catch((error) => {
          this.alertType = 'danger'
          this.alertMessage =
            error.response?.data?.message || 'Không thể xác nhận thu tiền mặt.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    xacThucChuyenKhoanSePay() {
      if (!this.bookingInfo?.id) return
      this.isVerifying = true
      this.alertMessage = ''

      axios
        .post(
          `${API_BASE}/bookings/${this.bookingInfo.id}/surcharges/verify-payment`,
          {},
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (response.data?.data) {
            this.ganDuLieuPhuPhi(response.data.data)
          }
          if (Boolean(response.data?.status)) {
            this.alertType = 'success'
            this.alertMessage = response.data?.message || 'Xác thực chuyển khoản phụ phí thành công!'
            this.$emit('updated', { message: this.alertMessage, data: response.data?.data })
          } else {
            this.alertType = 'warning'
            this.alertMessage =
              response.data?.message || 'Chưa tìm thấy giao dịch chuyển khoản phụ phí phù hợp.'
          }
        })
        .catch((error) => {
          if (error.response?.data?.data) {
            this.ganDuLieuPhuPhi(error.response.data.data)
          }
          this.alertType = error.response?.status === 422 ? 'warning' : 'danger'
          this.alertMessage =
            error.response?.data?.message || 'Không thể đối soát giao dịch SePay lúc này.'
        })
        .finally(() => {
          this.isVerifying = false
        })
    },
    saoChep(giaTri, field) {
      navigator.clipboard.writeText(String(giaTri)).then(() => {
        this.copiedField = field
        setTimeout(() => {
          if (this.copiedField === field) this.copiedField = ''
        }, 2000)
      })
    },
    dinhDangLoaiPhuPhi(loai) {
      const map = {
        qua_gio: 'Quá giờ',
        thieu_xang: 'Thiếu xăng',
        hu_hong: 'Hư hỏng',
        ve_sinh: 'Vệ sinh',
        vi_pham_hop_dong: 'Vi phạm HĐ',
        khac: 'Khác'
      }
      return map[loai] || loai
    },
    dinhDangTrangThaiTT(st) {
      const map = {
        chua_thanh_toan: 'Chưa thanh toán',
        da_thanh_toan: 'Đã thanh toán',
        da_huy: 'Đã hủy'
      }
      return map[st] || st
    },
    layBadgeTrangThaiTT(st) {
      if (st === 'da_thanh_toan') return 'bg-success-subtle text-success-emphasis'
      if (st === 'da_huy') return 'bg-secondary-subtle text-secondary-emphasis'
      return 'bg-warning-subtle text-warning-emphasis'
    },
    dinhDangTien(gia) {
      return new Intl.NumberFormat('vi-VN').format(gia || 0)
    }
  }
}
</script>

<style></style>
