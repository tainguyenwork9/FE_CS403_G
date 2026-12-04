<template>
  <div ref="modalEl" class="modal fade" :id="modalId" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-lg modal-dialog-scrollable">
      <div class="modal-content">
        <div class="modal-header">
          <div>
            <h5 class="modal-title fw-bold">
              <i class="bi bi-clipboard2-check text-primary me-2"></i>
              {{ tieuDeModal }}
            </h5>
            <span v-if="bookingInfo" class="small text-secondary">
              Đơn #{{ bookingInfo.id }} ({{ bookingInfo.transfer_code }}) ·
              {{ bookingInfo.vehicle?.tenXe || 'Xe thuê' }}
              <span v-if="bookingInfo.vehicle?.bienSo">({{ bookingInfo.vehicle.bienSo }})</span>
            </span>
          </div>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>

        <div class="modal-body">
          <div v-if="isLoading" class="text-center py-5">
            <span class="spinner-border text-primary mb-2"></span>
            <p class="text-secondary small mb-0">Đang tải thông tin biên bản giao nhận xe...</p>
          </div>

          <template v-else>
            <div v-if="errorMessage" class="alert alert-danger small rounded-3">
              <i class="bi bi-exclamation-triangle me-1"></i>{{ errorMessage }}
            </div>
            <div v-if="successMessage" class="alert alert-success small rounded-3">
              <i class="bi bi-check-circle me-1"></i>{{ successMessage }}
            </div>

            <!-- Trạng thái xác nhận 2 chiều -->
            <div v-if="handover?.giao_xe" class="bg-light border rounded-3 p-3 mb-4 small">
              <div class="row g-2 align-items-center">
                <div class="col-12 col-sm-6">
                  <span class="text-secondary me-2">Nhân viên giao xe:</span>
                  <span
                    class="badge rounded-pill"
                    :class="handover.giao_xe.nv_xac_nhan_giao ? 'bg-success-subtle text-success-emphasis' : 'bg-secondary-subtle text-secondary-emphasis'"
                  >
                    {{ handover.giao_xe.nv_xac_nhan_giao ? 'Đã lập biên bản' : 'Chưa xác nhận' }}
                  </span>
                </div>
                <div class="col-12 col-sm-6">
                  <span class="text-secondary me-2">Khách hàng nhận xe:</span>
                  <span
                    class="badge rounded-pill"
                    :class="handover.giao_xe.kh_xac_nhan_nhan ? 'bg-success-subtle text-success-emphasis' : 'bg-warning-subtle text-warning-emphasis'"
                  >
                    {{ handover.giao_xe.kh_xac_nhan_nhan ? 'Đã xác nhận nhận xe' : 'Đang chờ xác nhận' }}
                  </span>
                </div>
                <div v-if="handover.giao_xe.thoi_gian_nhan_thuc_te" class="col-12 text-secondary">
                  Thời gian hoàn tất bàn giao: <strong>{{ dinhDangNgayGio(handover.giao_xe.thoi_gian_nhan_thuc_te) }}</strong>
                </div>
              </div>
            </div>

            <!-- CHẾ ĐỘ NHÂN VIÊN LẬP / CẬP NHẬT BIÊN BẢN (đơn PAID hoặc CONFIRMED) -->
            <form v-if="laFormNhanVien" v-on:submit.prevent="luuBienBanGiaoXe()">
              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Số công-tơ-mét (ODO) lúc giao <span class="text-danger">*</span></label>
                  <div class="input-group">
                    <input
                      v-model.number="form_giao.so_km_nhan"
                      type="number"
                      class="form-control"
                      min="0"
                      placeholder="VD: 12400"
                      required
                    />
                    <span class="input-group-text">km</span>
                  </div>
                </div>

                <div class="col-12 col-md-6">
                  <label class="form-label fw-bold small">Mức xăng lúc giao <span class="text-danger">*</span></label>
                  <select v-model="form_giao.muc_xang_nhan" class="form-select" required>
                    <option v-for="muc in cacMucXang" :key="muc" :value="muc">{{ muc }}</option>
                  </select>
                </div>

                <div class="col-12">
                  <label class="form-label fw-bold small d-block">Phụ kiện bàn giao kèm theo</label>
                  <div class="row g-2">
                    <div v-for="pk in danhSachPhuKienMau" :key="pk" class="col-12 col-sm-6">
                      <div class="form-check border rounded-3 px-3 py-2 bg-light">
                        <input
                          :id="`pk-${modalId}-${pk}`"
                          v-model="form_giao.phu_kien_giao"
                          :value="pk"
                          class="form-check-input ms-0 me-2"
                          type="checkbox"
                        />
                        <label class="form-check-label small" :for="`pk-${modalId}-${pk}`">{{ pk }}</label>
                      </div>
                    </div>
                  </div>
                  <div class="input-group input-group-sm mt-2">
                    <input
                      v-model="phuKienThem"
                      type="text"
                      class="form-control"
                      placeholder="Thêm phụ kiện khác (VD: Giá đỡ điện thoại)..."
                      v-on:keyup.enter.prevent="themPhuKienKhac()"
                    />
                    <button type="button" class="btn btn-outline-primary" v-on:click="themPhuKienKhac()">
                      <i class="bi bi-plus-lg"></i> Thêm
                    </button>
                  </div>
                  <div v-if="phuKienTuNhap.length" class="d-flex flex-wrap gap-1 mt-2">
                    <span
                      v-for="item in phuKienTuNhap"
                      :key="item"
                      class="badge bg-primary-subtle text-primary-emphasis rounded-pill px-2 py-1"
                    >
                      {{ item }}
                      <button
                        type="button"
                        class="btn-close ms-1"
                        style="font-size: 0.55rem;"
                        v-on:click="xoaPhuKienKhac(item)"
                      ></button>
                    </span>
                  </div>
                </div>

                <div class="col-12">
                  <label class="form-label fw-bold small">Tình trạng xe lúc giao (ngoại quan, trầy xước sẵn có)</label>
                  <textarea
                    v-model="form_giao.tinh_trang_nhan"
                    rows="3"
                    class="form-control"
                    placeholder="VD: Xe nguyên vẹn, sơn đẹp, phanh & đèn hoạt động tốt..."
                  ></textarea>
                </div>

                <div class="col-12">
                  <label class="form-label fw-bold small">Ảnh chụp hiện trạng xe lúc giao (tối đa 4MB)</label>
                  <input ref="handoverFileInput" type="file" class="form-control" accept="image/*" v-on:change="onChonAnhGiao" />
                  <div v-if="previewAnhGiao || form_giao.hinh_anh_nhan" class="mt-2 border rounded-3 p-2 bg-light text-center">
                    <img
                      :src="previewAnhGiao || form_giao.hinh_anh_nhan"
                      alt="Ảnh giao xe"
                      class="img-fluid rounded"
                      style="max-height: 200px; object-fit: contain;"
                    />
                  </div>
                </div>

                <div class="col-12">
                  <div class="form-check form-switch border border-primary-subtle bg-primary-subtle rounded-3 p-3 ps-5">
                    <input
                      :id="`taiQuay-${modalId}`"
                      v-model="form_giao.xac_nhan_tai_quay"
                      class="form-check-input"
                      type="checkbox"
                    />
                    <label class="form-check-label fw-semibold small" :for="`taiQuay-${modalId}`">
                      Khách hàng đã ký nhận trực tiếp tại quầy (chốt thẳng trạng thái Đang thuê — IN_PROGRESS)
                    </label>
                    <div class="small text-secondary mt-1">
                      Bỏ chọn nếu muốn gửi biên bản lên ứng dụng để khách hàng tự bấm xác nhận nhận xe 2 chiều.
                    </div>
                  </div>
                </div>
              </div>

              <div class="modal-footer px-0 pb-0 mt-4">
                <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Đóng</button>
                <button type="submit" class="btn btn-primary px-4 fw-semibold shadow-sm" :disabled="isSubmitting">
                  <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                  <i v-else class="bi bi-check2-square me-1"></i>
                  {{ form_giao.xac_nhan_tai_quay ? 'Bàn giao & Chốt đang thuê' : 'Lưu biên bản giao xe' }}
                </button>
              </div>
            </form>

            <!-- CHẾ ĐỘ XEM BIÊN BẢN (Khách hàng xác nhận nhận xe hoặc xem lại biên bản đã giao/trả) -->
            <div v-else>
              <div v-if="!handover" class="alert alert-light border text-center py-4 mb-0">
                <i class="bi bi-file-earmark-text fs-2 text-secondary d-block mb-2"></i>
                Đơn đặt xe này chưa có biên bản bàn giao từ nhân viên vận hành.
              </div>

              <template v-else>
                <h6 class="fw-bold text-primary mb-3">
                  <i class="bi bi-box-arrow-right me-1"></i>Thông tin lúc bàn giao xe
                </h6>
                <div class="row g-3 small mb-4">
                  <div class="col-6 col-md-4">
                    <span class="text-secondary d-block">Số km (ODO) lúc nhận</span>
                    <strong class="fs-6">{{ dinhDangSo(handover.giao_xe?.so_km_nhan) }} km</strong>
                  </div>
                  <div class="col-6 col-md-4">
                    <span class="text-secondary d-block">Mức xăng lúc nhận</span>
                    <strong class="fs-6">{{ handover.giao_xe?.muc_xang_nhan || 'Chưa ghi nhận' }}</strong>
                  </div>
                  <div class="col-12 col-md-4">
                    <span class="text-secondary d-block">Thời điểm nhận thực tế</span>
                    <strong>{{ dinhDangNgayGio(handover.giao_xe?.thoi_gian_nhan_thuc_te) || 'Đang chờ xác nhận' }}</strong>
                  </div>
                  <div class="col-12">
                    <span class="text-secondary d-block mb-1">Phụ kiện bàn giao</span>
                    <div v-if="handover.giao_xe?.phu_kien_giao?.length" class="d-flex flex-wrap gap-2">
                      <span
                        v-for="(pk, idx) in handover.giao_xe.phu_kien_giao"
                        :key="idx"
                        class="badge bg-light text-dark border px-3 py-2"
                      >
                        <i class="bi bi-check2 text-success me-1"></i>{{ pk }}
                      </span>
                    </div>
                    <span v-else class="text-muted">Không ghi nhận phụ kiện đi kèm.</span>
                  </div>
                  <div class="col-12">
                    <span class="text-secondary d-block mb-1">Tình trạng xe lúc bàn giao</span>
                    <div class="bg-light border rounded-3 p-2">
                      {{ handover.giao_xe?.tinh_trang_nhan || 'Không có ghi chú thêm.' }}
                    </div>
                  </div>
                  <div v-if="handover.giao_xe?.hinh_anh_nhan" class="col-12">
                    <span class="text-secondary d-block mb-1">Ảnh hiện trạng lúc giao</span>
                    <img
                      :src="handover.giao_xe.hinh_anh_nhan"
                      alt="Ảnh hiện trạng giao xe"
                      class="img-fluid rounded-3 border"
                      style="max-height: 240px; object-fit: contain;"
                    />
                  </div>
                </div>

                <!-- Thông tin lúc trả xe (nếu đã kiểm tra trả xe) -->
                <div v-if="handover.tra_xe?.da_kiem_tra_tra_xe" class="border-top pt-3 mb-3">
                  <h6 class="fw-bold text-success mb-3">
                    <i class="bi bi-box-arrow-in-left me-1"></i>Thông tin kiểm tra lúc trả xe
                  </h6>
                  <div class="row g-3 small">
                    <div class="col-6 col-md-4">
                      <span class="text-secondary d-block">Số km lúc trả</span>
                      <strong>
                        {{ dinhDangSo(handover.tra_xe.so_km_tra) }} km
                        <span v-if="handover.tra_xe.so_km_da_di !== null" class="text-primary">
                          (+{{ dinhDangSo(handover.tra_xe.so_km_da_di) }} km)
                        </span>
                      </strong>
                    </div>
                    <div class="col-6 col-md-4">
                      <span class="text-secondary d-block">Mức xăng lúc trả</span>
                      <strong>{{ handover.tra_xe.muc_xang_tra }}</strong>
                    </div>
                    <div class="col-6 col-md-4">
                      <span class="text-secondary d-block">Trả trễ</span>
                      <strong>{{ handover.tra_xe.so_gio_tre > 0 ? `${handover.tra_xe.so_gio_tre} giờ` : 'Đúng hạn' }}</strong>
                    </div>
                    <div class="col-6 col-md-6">
                      <span class="text-secondary d-block">Phụ kiện hoàn trả</span>
                      <span class="badge" :class="handover.tra_xe.phu_kien_tra_du ? 'bg-success-subtle text-success-emphasis' : 'bg-danger-subtle text-danger-emphasis'">
                        {{ handover.tra_xe.phu_kien_tra_du ? 'Đầy đủ' : 'Thiếu / hư hỏng phụ kiện' }}
                      </span>
                    </div>
                    <div class="col-6 col-md-6">
                      <span class="text-secondary d-block">Kết luận kiểm tra</span>
                      <strong>{{ dinhDangKetLuan(handover.tra_xe.ket_luan_kiem_tra) }}</strong>
                    </div>
                    <div v-if="handover.tra_xe.tinh_trang_tra" class="col-12">
                      <span class="text-secondary d-block mb-1">Ghi chú kiểm tra trả xe</span>
                      <div class="bg-light border rounded-3 p-2">{{ handover.tra_xe.tinh_trang_tra }}</div>
                    </div>
                    <div v-if="handover.tra_xe.hinh_anh_tra" class="col-12">
                      <span class="text-secondary d-block mb-1">Ảnh hiện trạng lúc trả</span>
                      <img
                        :src="handover.tra_xe.hinh_anh_tra"
                        alt="Ảnh kiểm tra trả xe"
                        class="img-fluid rounded-3 border"
                        style="max-height: 240px; object-fit: contain;"
                      />
                    </div>
                  </div>
                </div>
              </template>

              <div class="modal-footer px-0 pb-0 mt-3">
                <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Đóng</button>
                <button
                  v-if="coTheKhachXacNhanNhan"
                  type="button"
                  class="btn btn-success px-4 fw-semibold shadow-sm"
                  :disabled="isSubmitting"
                  v-on:click="khachXacNhanNhanXe()"
                >
                  <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                  <i v-else class="bi bi-check2-circle me-1"></i>
                  Xác nhận đã nhận xe
                </button>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { Modal } from 'bootstrap'

const API_BASE = 'http://127.0.0.1:8000/api'
const PHU_KIEN_MAU = [
  '2 mũ bảo hiểm',
  'Áo mưa',
  'Giấy đăng ký xe photo',
  'Bảo hiểm xe máy',
  'Chìa khóa / Smartkey',
  'Gương chiếu hậu đầy đủ'
]

export default {
  name: 'NhanXeModal',
  props: {
    modalId: {
      type: String,
      default: 'nhanXeModal'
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
      handover: null,
      form_giao: {
        so_km_nhan: 0,
        muc_xang_nhan: '100%',
        phu_kien_giao: ['2 mũ bảo hiểm', 'Áo mưa', 'Giấy đăng ký xe photo'],
        tinh_trang_nhan: '',
        hinh_anh_nhan: '',
        xac_nhan_tai_quay: false
      },
      fileAnhGiao: null,
      previewAnhGiao: '',
      phuKienThem: '',
      danhSachPhuKienMau: PHU_KIEN_MAU,
      cacMucXang: ['100%', '75%', '50%', '25%', '0%'],
      isLoading: false,
      isSubmitting: false,
      errorMessage: '',
      successMessage: ''
    }
  },
  computed: {
    laFormNhanVien() {
      return (
        this.activeMode === 'staff' &&
        ['PAID', 'CONFIRMED'].includes(this.bookingInfo?.status)
      )
    },
    coTheKhachXacNhanNhan() {
      return (
        this.activeMode === 'customer' &&
        ['PAID', 'CONFIRMED'].includes(this.bookingInfo?.status) &&
        Boolean(this.handover?.giao_xe?.nv_xac_nhan_giao) &&
        !this.handover?.giao_xe?.kh_xac_nhan_nhan
      )
    },
    tieuDeModal() {
      if (this.laFormNhanVien) return 'Lập biên bản bàn giao xe (PB14)'
      if (this.coTheKhachXacNhanNhan) return 'Biên bản bàn giao & Xác nhận nhận xe'
      return 'Chi tiết biên bản giao nhận xe'
    },
    phuKienTuNhap() {
      return (this.form_giao.phu_kien_giao || []).filter(
        (item) => !this.danhSachPhuKienMau.includes(item)
      )
    }
  },
  methods: {
    authHeaders() {
      return {
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        Accept: 'application/json'
      }
    },
    open(booking, customMode) {
      this.activeMode = customMode || this.mode
      this.bookingInfo = Object.assign({}, booking)
      this.handover = null
      this.errorMessage = ''
      this.successMessage = ''
      this.fileAnhGiao = null
      this.previewAnhGiao = ''
      this.phuKienThem = ''
      if (this.$refs.handoverFileInput) this.$refs.handoverFileInput.value = ''
      this.form_giao = {
        so_km_nhan: 0,
        muc_xang_nhan: '100%',
        phu_kien_giao: ['2 mũ bảo hiểm', 'Áo mưa', 'Giấy đăng ký xe photo'],
        tinh_trang_nhan: '',
        hinh_anh_nhan: '',
        xac_nhan_tai_quay: false
      }

      Modal.getOrCreateInstance(this.$refs.modalEl).show()
      this.taiBienBan(booking.id)
    },
    taiBienBan(bookingId) {
      this.isLoading = true
      this.errorMessage = ''

      axios
        .get(`${API_BASE}/bookings/${bookingId}/handover`, {
          headers: this.authHeaders()
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            const data = response.data.data || {}
            if (data.booking) this.bookingInfo = data.booking
            this.handover = data.handover || null

            if (this.handover?.giao_xe) {
              const g = this.handover.giao_xe
              this.form_giao.so_km_nhan = g.so_km_nhan ?? 0
              this.form_giao.muc_xang_nhan = g.muc_xang_nhan || '100%'
              this.form_giao.phu_kien_giao = Array.isArray(g.phu_kien_giao)
                ? [...g.phu_kien_giao]
                : []
              this.form_giao.tinh_trang_nhan = g.tinh_trang_nhan || ''
              this.form_giao.hinh_anh_nhan = g.hinh_anh_nhan || ''
            }
          } else {
            this.errorMessage = response.data?.message || 'Không thể tải biên bản giao nhận.'
          }
        })
        .catch((error) => {
          this.errorMessage =
            error.response?.data?.message || 'Không thể tải biên bản giao nhận.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    onChonAnhGiao(event) {
      const file = event.target.files?.[0] || null
      this.fileAnhGiao = file
      this.previewAnhGiao = file ? URL.createObjectURL(file) : ''
    },
    themPhuKienKhac() {
      const text = this.phuKienThem.trim()
      if (!text) return
      if (!this.form_giao.phu_kien_giao.includes(text)) {
        this.form_giao.phu_kien_giao.push(text)
      }
      this.phuKienThem = ''
    },
    xoaPhuKienKhac(item) {
      this.form_giao.phu_kien_giao = this.form_giao.phu_kien_giao.filter((x) => x !== item)
    },
    luuBienBanGiaoXe() {
      if (!this.bookingInfo?.id) return
      this.isSubmitting = true
      this.errorMessage = ''
      this.successMessage = ''

      let payload
      if (this.fileAnhGiao) {
        payload = new FormData()
        payload.append('so_km_nhan', String(this.form_giao.so_km_nhan))
        payload.append('muc_xang_nhan', this.form_giao.muc_xang_nhan)
        payload.append('phu_kien_giao', JSON.stringify(this.form_giao.phu_kien_giao || []))
        payload.append('tinh_trang_nhan', this.form_giao.tinh_trang_nhan || '')
        payload.append('xac_nhan_tai_quay', this.form_giao.xac_nhan_tai_quay ? '1' : '0')
        payload.append('file_hinh_anh_nhan', this.fileAnhGiao)
      } else {
        payload = {
          so_km_nhan: Number(this.form_giao.so_km_nhan),
          muc_xang_nhan: this.form_giao.muc_xang_nhan,
          phu_kien_giao: this.form_giao.phu_kien_giao || [],
          tinh_trang_nhan: this.form_giao.tinh_trang_nhan || null,
          hinh_anh_nhan: this.form_giao.hinh_anh_nhan || null,
          xac_nhan_tai_quay: Boolean(this.form_giao.xac_nhan_tai_quay)
        }
      }

      axios
        .post(`${API_BASE}/staff/bookings/${this.bookingInfo.id}/handover`, payload, {
          headers: this.authHeaders()
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            const msg = response.data?.message || 'Lập biên bản bàn giao thành công.'
            Modal.getOrCreateInstance(this.$refs.modalEl).hide()
            this.$emit('updated', { message: msg, data: response.data?.data })
          } else {
            this.errorMessage = response.data?.message || 'Không thể lưu biên bản bàn giao.'
          }
        })
        .catch((error) => {
          const errors = error.response?.data?.errors
          this.errorMessage = errors
            ? Object.values(errors).flat().join(' ')
            : error.response?.data?.message || 'Không thể lưu biên bản bàn giao.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    khachXacNhanNhanXe() {
      if (!this.bookingInfo?.id) return
      this.isSubmitting = true
      this.errorMessage = ''

      axios
        .post(
          `${API_BASE}/bookings/${this.bookingInfo.id}/confirm-pickup`,
          {},
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            const msg = response.data?.message || 'Xác nhận nhận xe thành công!'
            Modal.getOrCreateInstance(this.$refs.modalEl).hide()
            this.$emit('updated', { message: msg, data: response.data?.data })
          } else {
            this.errorMessage = response.data?.message || 'Không thể xác nhận nhận xe.'
          }
        })
        .catch((error) => {
          this.errorMessage =
            error.response?.data?.message || 'Không thể xác nhận nhận xe.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    dinhDangKetLuan(ketLuan) {
      const map = {
        binh_thuong: 'Xe bình thường',
        phat_sinh_phu_phi: 'Phát sinh phụ phí',
        hu_hong_can_bao_tri: 'Hư hỏng cần bảo trì'
      }
      return map[ketLuan] || ketLuan || 'Chưa kết luận'
    },
    dinhDangSo(val) {
      if (val === null || val === undefined) return '—'
      return new Intl.NumberFormat('vi-VN').format(val)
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
