<template>
  <div class="container py-4 py-lg-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
      <div>
        <p class="text-primary fw-semibold mb-1">VẬN HÀNH TRẢ XE</p>
        <h1 class="h2 fw-bold mb-1">Trả xe &amp; Kiểm tra hiện trạng</h1>
        <p class="text-secondary mb-0">
          Tiếp nhận yêu cầu trả xe từ khách, đối chiếu thông số lúc giao, ghi nhận phụ phí phát sinh và chốt hoàn tất chuyến thuê.
        </p>
      </div>
      <div class="d-flex gap-2">
        <router-link to="/quan-ly-don-hang" class="btn btn-outline-secondary shadow-sm">
          <i class="bi bi-card-list me-1"></i>Quản lý đơn
        </router-link>
        <button type="button" class="btn btn-outline-primary shadow-sm" :disabled="isLoading" v-on:click="getReturns()">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="bi bi-arrow-clockwise me-2"></i>
          Làm mới
        </button>
      </div>
    </div>

    <!-- 4 Thẻ thống kê trả xe -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đang thuê (IN_PROGRESS)</span>
          <strong class="fs-2 fw-bold text-primary">{{ summary.dang_thue }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Khách đã báo trả xe</span>
          <strong class="fs-2 fw-bold text-info">{{ summary.khach_bao_tra }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đã kiểm tra / Chờ thu phí</span>
          <strong class="fs-2 fw-bold text-warning">{{ summary.da_kiem_tra_cho_thu_phu_phi }}</strong>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border shadow-sm rounded-4 p-3 h-100">
          <span class="small text-secondary d-block mb-1">Đang quá hạn trả xe</span>
          <strong class="fs-2 fw-bold text-danger">{{ summary.qua_han_tra_xe }}</strong>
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

    <!-- Bảng danh sách đơn đang thuê / chờ kiểm tra trả xe -->
    <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4">
      <div class="card-header bg-white py-3">
        <div class="row g-3 align-items-center">
          <div class="col-12 col-lg-5">
            <div class="input-group">
              <span class="input-group-text bg-light"><i class="bi bi-search text-secondary"></i></span>
              <input
                v-model="tuKhoa"
                type="search"
                class="form-control"
                placeholder="Lọc nhanh theo mã đơn, tên khách, SĐT, tên xe, biển số..."
              />
            </div>
          </div>
          <div class="col-12 col-lg-7">
            <div class="d-flex flex-wrap justify-content-lg-end gap-2">
              <button
                v-for="tab in cacBoLoc"
                :key="tab.value"
                type="button"
                class="btn btn-sm rounded-pill px-3"
                :class="boLoc === tab.value ? 'btn-primary fw-semibold' : 'btn-outline-secondary'"
                v-on:click="chonBoLoc(tab.value)"
              >
                {{ tab.label }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="card-body">
        <div v-if="isLoading" class="text-center py-5">
          <span class="spinner-border text-primary mb-2"></span>
          <p class="text-secondary mb-0">Đang tải danh sách đơn đang thuê...</p>
        </div>

        <div v-else-if="danhSachHienThi.length" class="table-responsive">
          <table class="table table-bordered table-striped table-hover align-middle mb-0">
            <thead class="text-center text-nowrap table-light">
              <tr>
                <th>Đơn hàng</th>
                <th>Khách hàng</th>
                <th>Xe thuê</th>
                <th>Hạn trả xe</th>
                <th>Tình trạng kiểm tra</th>
                <th>Phụ phí chưa thu</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in danhSachHienThi" :key="item.id">
                <td>
                  <div class="fw-bold text-dark">#{{ item.id }}</div>
                  <span class="badge bg-light text-secondary border font-monospace small">{{ item.transfer_code }}</span>
                </td>
                <td>
                  <div class="fw-semibold">{{ item.customer?.hoTen || `Khách #${item.customer?.maTaiKhoan}` }}</div>
                  <div v-if="item.customer?.soDienThoai" class="small text-secondary">{{ item.customer.soDienThoai }}</div>
                </td>
                <td>
                  <div class="fw-semibold">{{ item.vehicle?.tenXe || 'Xe thuê' }}</div>
                  <div class="small text-secondary">
                    {{ item.vehicle?.maXe }}
                    <span v-if="item.vehicle?.bienSo"> · {{ item.vehicle.bienSo }}</span>
                  </div>
                </td>
                <td class="small text-nowrap">
                  <div class="fw-semibold">{{ dinhDangNgayGio(item.end_date) }}</div>
                  <span v-if="item.qua_han_tra_xe" class="badge bg-danger-subtle text-danger-emphasis mt-1">
                    <i class="bi bi-exclamation-circle me-1"></i>Quá hạn trả xe
                  </span>
                  <span v-else class="badge bg-light text-secondary border mt-1">Trong hạn</span>
                </td>
                <td class="text-center small">
                  <div class="d-flex flex-column align-items-center gap-1">
                    <span
                      v-if="item.handover?.tra_xe?.da_kiem_tra_tra_xe"
                      class="badge rounded-pill bg-success-subtle text-success-emphasis"
                    >
                      Đã kiểm tra: {{ dinhDangKetLuan(item.handover.tra_xe.ket_luan_kiem_tra) }}
                    </span>
                    <span
                      v-else-if="item.handover?.tra_xe?.kh_yeu_cau_tra"
                      class="badge rounded-pill bg-info-subtle text-info-emphasis"
                    >
                      Khách đã báo trả xe
                    </span>
                    <span v-else class="badge rounded-pill bg-secondary-subtle text-secondary-emphasis">
                      Đang lưu thông
                    </span>
                    <span v-if="item.handover?.tra_xe?.so_gio_tre > 0" class="text-danger fw-semibold">
                      Trễ {{ item.handover.tra_xe.so_gio_tre }} giờ
                    </span>
                  </div>
                </td>
                <td class="text-end text-nowrap">
                  <strong :class="item.tong_phu_phi_chua_thu > 0 ? 'text-danger' : 'text-secondary'">
                    {{ dinhDangTien(item.tong_phu_phi_chua_thu) }}đ
                  </strong>
                </td>
                <td class="text-center text-nowrap">
                  <button
                    type="button"
                    class="btn btn-primary btn-sm me-1 shadow-sm"
                    v-on:click="moModalKiemTra(item)"
                  >
                    <i class="bi bi-clipboard-check me-1"></i>
                    {{ item.handover?.tra_xe?.da_kiem_tra_tra_xe ? 'Xem / Sửa KT' : 'Kiểm tra trả xe' }}
                  </button>
                  <button
                    type="button"
                    class="btn btn-outline-warning btn-sm me-1 shadow-sm"
                    v-on:click="moModalPhuPhi(item, [])"
                  >
                    <i class="bi bi-receipt me-1"></i>Phụ phí
                  </button>
                  <button
                    v-if="item.handover?.tra_xe?.da_kiem_tra_tra_xe && item.tong_phu_phi_chua_thu <= 0"
                    type="button"
                    class="btn btn-success btn-sm shadow-sm"
                    :disabled="isSubmitting"
                    v-on:click="chotHoanTatDon(item)"
                  >
                    <i class="bi bi-check2-all me-1"></i>Chốt hoàn tất
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="text-center py-5 text-secondary">
          <i class="bi bi-check2-circle fs-1 d-block mb-2"></i>
          Hiện không có đơn thuê xe nào trong danh sách này.
        </div>
      </div>
    </div>

    <!-- Modal Kiểm Tra Xe Lúc Trả (PB16) -->
    <div ref="inspectModalEl" class="modal fade" id="inspectReturnModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-xl modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <div>
              <h5 class="modal-title fw-bold">
                <i class="bi bi-search text-primary me-2"></i>
                Kiểm tra tình trạng xe khi trả — Đơn #{{ selectedItem?.id }}
              </h5>
              <span v-if="selectedItem" class="small text-secondary">
                {{ selectedItem.vehicle?.tenXe }} ({{ selectedItem.vehicle?.bienSo }}) · Khách:
                <strong>{{ selectedItem.customer?.hoTen }}</strong>
              </span>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>

          <div class="modal-body">
            <div v-if="modalError" class="alert alert-danger small rounded-3">
              <i class="bi bi-exclamation-triangle me-1"></i>{{ modalError }}
            </div>
            <div v-if="modalSuccess" class="alert alert-success small rounded-3">
              <i class="bi bi-check-circle me-1"></i>{{ modalSuccess }}
            </div>

            <div v-if="selectedItem" class="row g-4">
              <!-- Cột trái: Đối chiếu thông số lúc bàn giao (handover.giao_xe) -->
              <div class="col-12 col-lg-5">
                <div class="card bg-light border rounded-4 h-100">
                  <div class="card-header bg-white py-3">
                    <h6 class="fw-bold mb-0 text-primary">
                      <i class="bi bi-file-earmark-check me-1"></i>Thông số lúc bàn giao (Đối chiếu)
                    </h6>
                  </div>
                  <div class="card-body small">
                    <div class="d-flex justify-content-between mb-2">
                      <span class="text-secondary">Thời gian thuê dự kiến:</span>
                      <strong class="text-end">{{ dinhDangNgayGio(selectedItem.start_date) }} → {{ dinhDangNgayGio(selectedItem.end_date) }}</strong>
                    </div>

                    <template v-if="giaoXeInfo">
                      <div class="d-flex justify-content-between border-top pt-2 mb-2">
                        <span class="text-secondary">Số km (ODO) lúc giao:</span>
                        <strong class="fs-6 text-dark">{{ dinhDangSo(giaoXeInfo.so_km_nhan) }} km</strong>
                      </div>
                      <div class="d-flex justify-content-between mb-2">
                        <span class="text-secondary">Mức xăng lúc giao:</span>
                        <strong class="fs-6 text-dark">{{ giaoXeInfo.muc_xang_nhan || 'Chưa ghi' }}</strong>
                      </div>
                      <div class="mb-2">
                        <span class="text-secondary d-block mb-1">Phụ kiện đã bàn giao:</span>
                        <div v-if="giaoXeInfo.phu_kien_giao?.length" class="d-flex flex-wrap gap-1">
                          <span
                            v-for="(pk, idx) in giaoXeInfo.phu_kien_giao"
                            :key="idx"
                            class="badge bg-white text-dark border"
                          >
                            {{ pk }}
                          </span>
                        </div>
                        <span v-else class="text-muted">Không có danh sách phụ kiện.</span>
                      </div>
                      <div class="mb-2">
                        <span class="text-secondary d-block mb-1">Tình trạng lúc giao:</span>
                        <div class="bg-white border rounded p-2">
                          {{ giaoXeInfo.tinh_trang_nhan || 'Không có ghi chú.' }}
                        </div>
                      </div>
                      <div v-if="giaoXeInfo.hinh_anh_nhan" class="mt-2">
                        <span class="text-secondary d-block mb-1">Ảnh lúc giao:</span>
                        <img
                          :src="giaoXeInfo.hinh_anh_nhan"
                          alt="Ảnh xe lúc giao"
                          class="img-fluid rounded border w-100"
                          style="max-height: 180px; object-fit: contain;"
                        />
                      </div>
                    </template>
                    <div v-else class="alert alert-warning small mt-2 mb-0">
                      Đơn này chưa có biên bản giao xe chi tiết (bàn giao nhanh). Vẫn có thể ghi nhận thông số lúc trả bình thường.
                    </div>

                    <div v-if="selectedItem.ghi_chu" class="border-top pt-2 mt-3">
                      <span class="text-secondary d-block mb-1">Ghi chú đơn / Khách báo trả:</span>
                      <div class="bg-white border rounded p-2" style="white-space: pre-line;">{{ selectedItem.ghi_chu }}</div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Cột phải: Form ghi nhận kiểm tra xe lúc trả -->
              <div class="col-12 col-lg-7">
                <form v-on:submit.prevent="luuKiemTraTraXe()">
                  <div class="row g-3">
                    <div class="col-12 col-sm-6">
                      <label class="form-label fw-bold small">Số km (ODO) lúc trả <span class="text-danger">*</span></label>
                      <div class="input-group">
                        <input
                          v-model.number="form_tra.so_km_tra"
                          type="number"
                          class="form-control"
                          :min="giaoXeInfo?.so_km_nhan ?? 0"
                          required
                        />
                        <span class="input-group-text">km</span>
                      </div>
                      <div v-if="quangDuongDaDi !== null" class="form-text text-primary fw-medium">
                        Quãng đường đã di chuyển: {{ dinhDangSo(quangDuongDaDi) }} km
                      </div>
                    </div>

                    <div class="col-12 col-sm-6">
                      <label class="form-label fw-bold small">Mức xăng lúc trả <span class="text-danger">*</span></label>
                      <select v-model="form_tra.muc_xang_tra" class="form-select" required>
                        <option v-for="muc in cacMucXang" :key="muc" :value="muc">{{ muc }}</option>
                      </select>
                      <div v-if="canhBaoThieuXang" class="form-text text-warning fw-semibold">
                        <i class="bi bi-fuel-pump me-1"></i>Thấp hơn mức xăng lúc giao ({{ giaoXeInfo?.muc_xang_nhan }})!
                      </div>
                    </div>

                    <div class="col-12">
                      <label class="form-label fw-bold small d-block">Phụ kiện hoàn trả <span class="text-danger">*</span></label>
                      <div class="d-flex gap-3">
                        <div class="form-check">
                          <input id="pkDuTrue" v-model="form_tra.phu_kien_tra_du" :value="true" class="form-check-input" type="radio" />
                          <label class="form-check-label small" for="pkDuTrue">Hoàn trả đầy đủ phụ kiện</label>
                        </div>
                        <div class="form-check">
                          <input id="pkDuFalse" v-model="form_tra.phu_kien_tra_du" :value="false" class="form-check-input" type="radio" />
                          <label class="form-check-label small text-danger" for="pkDuFalse">Thiếu / hư hỏng phụ kiện</label>
                        </div>
                      </div>
                    </div>

                    <div class="col-12">
                      <label class="form-label fw-bold small">Ghi chú tình trạng ngoại quan &amp; kỹ thuật khi trả</label>
                      <textarea
                        v-model="form_tra.tinh_trang_tra"
                        rows="3"
                        class="form-control"
                        placeholder="VD: Xe sạch đẹp, thiếu 1 mức xăng / trầy xước nhẹ yếm phải..."
                      ></textarea>
                    </div>

                    <div class="col-12">
                      <label class="form-label fw-bold small">Ảnh chụp hiện trạng lúc trả (tối đa 4MB)</label>
                      <input ref="returnFileInput" type="file" class="form-control" accept="image/*" v-on:change="onChonAnhTra" />
                      <div v-if="previewAnhTra || form_tra.hinh_anh_tra" class="mt-2 border rounded-3 p-2 bg-light text-center">
                        <img
                          :src="previewAnhTra || form_tra.hinh_anh_tra"
                          alt="Ảnh trả xe"
                          class="img-fluid rounded"
                          style="max-height: 160px; object-fit: contain;"
                        />
                      </div>
                    </div>

                    <div class="col-12">
                      <label class="form-label fw-bold small">Kết luận kiểm tra <span class="text-danger">*</span></label>
                      <select v-model="form_tra.ket_luan_kiem_tra" class="form-select" required>
                        <option value="binh_thuong">Bình thường — Tự động hoàn tất đơn (COMPLETED) và mở lại xe</option>
                        <option value="phat_sinh_phu_phi">Phát sinh phụ phí — Chuyển sang ghi nhận &amp; thu phụ phí (PB17)</option>
                        <option value="hu_hong_can_bao_tri">Hư hỏng cần bảo trì — Thu đền bù &amp; tự chuyển xe sang Bảo trì</option>
                      </select>
                    </div>

                    <div class="col-12 d-flex flex-wrap justify-content-end gap-2 pt-2">
                      <button type="submit" class="btn btn-primary px-4 fw-semibold shadow-sm" :disabled="isSubmitting">
                        <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                        <i v-else class="bi bi-save me-1"></i>
                        Lưu kết quả kiểm tra
                      </button>
                    </div>
                  </div>
                </form>

                <!-- Khu vực gợi ý phụ phí tự động sau khi lưu kiểm tra -->
                <div v-if="inspectResult" class="card border-warning mt-4 rounded-4">
                  <div class="card-header bg-warning-subtle d-flex justify-content-between align-items-center py-2">
                    <strong class="small text-warning-emphasis">
                      <i class="bi bi-lightbulb me-1"></i>
                      Gợi ý phụ phí tự động ({{ inspectResult.goi_y_phu_phi?.length || 0 }} khoản)
                    </strong>
                    <span v-if="inspectResult.handover?.tra_xe?.so_gio_tre > 0" class="badge bg-danger">
                      Trễ {{ inspectResult.handover.tra_xe.so_gio_tre }} giờ
                    </span>
                  </div>
                  <div class="card-body">
                    <div v-if="inspectResult.goi_y_phu_phi?.length">
                      <div
                        v-for="(goiY, idx) in inspectResult.goi_y_phu_phi"
                        :key="idx"
                        class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 py-2"
                        :class="{ 'border-top': idx > 0 }"
                      >
                        <div class="small">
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
                            style="width: 130px;"
                            placeholder="Nhập số tiền"
                            :disabled="goiY.da_them"
                          />
                          <button
                            type="button"
                            class="btn btn-sm text-nowrap"
                            :class="goiY.da_them ? 'btn-success' : 'btn-primary'"
                            :disabled="isSubmitting || goiY.da_them || !goiY.so_tien_nhap || goiY.so_tien_nhap < 1000"
                            v-on:click="themNhanhPhuPhiTuGoiY(goiY)"
                          >
                            <i :class="goiY.da_them ? 'bi bi-check-lg me-1' : 'bi bi-plus-lg me-1'"></i>
                            {{ goiY.da_them ? 'Đã thêm' : '1-click thêm' }}
                          </button>
                        </div>
                      </div>
                    </div>
                    <p v-else class="small text-secondary mb-2">
                      Không phát hiện phụ phí tự động (quá giờ / thiếu xăng / thiếu phụ kiện). Bạn vẫn có thể mở bảng phụ phí để nhập tay hoặc chốt hoàn tất ngay.
                    </p>

                    <div class="d-flex flex-wrap justify-content-end gap-2 border-top pt-3 mt-2">
                      <button
                        type="button"
                        class="btn btn-warning btn-sm fw-semibold"
                        v-on:click="chuyenSangPhuPhi()"
                      >
                        <i class="bi bi-qr-code me-1"></i>Mở thanh toán phụ phí (PB17)
                      </button>
                      <button
                        type="button"
                        class="btn btn-success btn-sm fw-semibold"
                        :disabled="isSubmitting"
                        v-on:click="chotHoanTatDon(selectedItem, true)"
                      >
                        <i class="bi bi-check2-all me-1"></i>Chốt hoàn tất (không thu thêm phí)
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Đóng</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Xử Lý Phụ Phí (PB17 — Kiều Văn Quốc) -->
    <XuLyPhuPhiModal
      ref="phuPhiModal"
      modal-id="staffReturnSurchargeModal"
      mode="staff"
      v-on:updated="onPhuPhiUpdated"
    />
  </div>
</template>

<script>
import axios from 'axios'
import { Modal } from 'bootstrap'
import XuLyPhuPhiModal from '@/views/VanQuoc/XuLyPhuPhiModal.vue'

const API_BASE = 'http://127.0.0.1:8000/api'
const FUEL_MAP = { '0%': 0, '25%': 1, '50%': 2, '75%': 3, '100%': 4 }

export default {
  components: {
    XuLyPhuPhiModal
  },
  data() {
    return {
      listReturns: [],
      summary: {
        dang_thue: 0,
        khach_bao_tra: 0,
        da_kiem_tra_cho_thu_phu_phi: 0,
        qua_han_tra_xe: 0
      },
      boLoc: 'ALL',
      tuKhoa: '',
      cacBoLoc: [
        { value: 'ALL', label: 'Tất cả' },
        { value: 'cho_kiem_tra', label: 'Chờ kiểm tra' },
        { value: 'cho_thu_phu_phi', label: 'Chờ thu phụ phí' },
        { value: 'qua_han', label: 'Quá hạn' }
      ],
      selectedItem: null,
      form_tra: {
        so_km_tra: 0,
        muc_xang_tra: '100%',
        phu_kien_tra_du: true,
        tinh_trang_tra: '',
        hinh_anh_tra: '',
        ket_luan_kiem_tra: 'binh_thuong'
      },
      fileAnhTra: null,
      previewAnhTra: '',
      inspectResult: null,
      cacMucXang: ['100%', '75%', '50%', '25%', '0%'],
      isLoading: false,
      isSubmitting: false,
      toastMessage: '',
      toastType: 'success',
      modalError: '',
      modalSuccess: ''
    }
  },
  created() {
    this.getReturns()
  },
  computed: {
    danhSachHienThi() {
      const kw = this.tuKhoa.trim().toLowerCase()
      if (!kw) return this.listReturns
      return this.listReturns.filter((item) =>
        [
          String(item.id),
          item.transfer_code,
          item.customer?.hoTen,
          item.customer?.soDienThoai,
          item.vehicle?.tenXe,
          item.vehicle?.bienSo,
          item.vehicle?.maXe
        ]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(kw))
      )
    },
    giaoXeInfo() {
      return this.selectedItem?.handover?.giao_xe || null
    },
    quangDuongDaDi() {
      if (this.giaoXeInfo?.so_km_nhan === null || this.giaoXeInfo?.so_km_nhan === undefined) {
        return null
      }
      const diff = Number(this.form_tra.so_km_tra || 0) - Number(this.giaoXeInfo.so_km_nhan)
      return diff >= 0 ? diff : null
    },
    canhBaoThieuXang() {
      const nhan = FUEL_MAP[this.giaoXeInfo?.muc_xang_nhan]
      const tra = FUEL_MAP[this.form_tra.muc_xang_tra]
      return nhan !== undefined && tra !== undefined && tra < nhan
    }
  },
  methods: {
    authHeaders() {
      return {
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        Accept: 'application/json'
      }
    },
    getReturns() {
      this.isLoading = true

      axios
        .get(`${API_BASE}/staff/returns`, {
          params: { filter: this.boLoc },
          headers: this.authHeaders()
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            const data = response.data.data || {}
            this.listReturns = data.items || []
            if (data.summary) Object.assign(this.summary, data.summary)
          } else {
            this.toastType = 'error'
            this.toastMessage = response.data?.message || 'Không thể tải danh sách trả xe.'
          }
        })
        .catch((error) => {
          this.toastType = 'error'
          this.toastMessage =
            error.response?.data?.message || 'Không thể tải danh sách trả xe.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    chonBoLoc(filter) {
      this.boLoc = filter
      this.getReturns()
    },
    moModalKiemTra(item) {
      this.selectedItem = Object.assign({}, item)
      this.modalError = ''
      this.modalSuccess = ''
      this.inspectResult = null
      this.fileAnhTra = null
      this.previewAnhTra = ''
      if (this.$refs.returnFileInput) this.$refs.returnFileInput.value = ''

      const giao = item.handover?.giao_xe
      const tra = item.handover?.tra_xe
      this.form_tra = {
        so_km_tra: tra?.so_km_tra ?? giao?.so_km_nhan ?? 0,
        muc_xang_tra: tra?.muc_xang_tra || giao?.muc_xang_nhan || '100%',
        phu_kien_tra_du: tra?.da_kiem_tra_tra_xe ? Boolean(tra.phu_kien_tra_du) : true,
        tinh_trang_tra: tra?.tinh_trang_tra || '',
        hinh_anh_tra: tra?.hinh_anh_tra || '',
        ket_luan_kiem_tra: tra?.ket_luan_kiem_tra || 'binh_thuong'
      }

      Modal.getOrCreateInstance(this.$refs.inspectModalEl).show()
    },
    onChonAnhTra(event) {
      const file = event.target.files?.[0] || null
      this.fileAnhTra = file
      this.previewAnhTra = file ? URL.createObjectURL(file) : ''
    },
    luuKiemTraTraXe() {
      if (!this.selectedItem?.id) return
      this.isSubmitting = true
      this.modalError = ''
      this.modalSuccess = ''

      let payload
      if (this.fileAnhTra) {
        payload = new FormData()
        payload.append('so_km_tra', String(this.form_tra.so_km_tra))
        payload.append('muc_xang_tra', this.form_tra.muc_xang_tra)
        payload.append('phu_kien_tra_du', this.form_tra.phu_kien_tra_du ? '1' : '0')
        payload.append('tinh_trang_tra', this.form_tra.tinh_trang_tra || '')
        payload.append('ket_luan_kiem_tra', this.form_tra.ket_luan_kiem_tra)
        payload.append('file_hinh_anh_tra', this.fileAnhTra)
      } else {
        payload = {
          so_km_tra: Number(this.form_tra.so_km_tra),
          muc_xang_tra: this.form_tra.muc_xang_tra,
          phu_kien_tra_du: Boolean(this.form_tra.phu_kien_tra_du),
          tinh_trang_tra: this.form_tra.tinh_trang_tra || null,
          hinh_anh_tra: this.form_tra.hinh_anh_tra || null,
          ket_luan_kiem_tra: this.form_tra.ket_luan_kiem_tra
        }
      }

      axios
        .post(`${API_BASE}/staff/bookings/${this.selectedItem.id}/inspect-return`, payload, {
          headers: this.authHeaders()
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            const data = response.data.data || {}
            if (data.completed) {
              Modal.getOrCreateInstance(this.$refs.inspectModalEl).hide()
              this.toastType = 'success'
              this.toastMessage = response.data?.message || 'Đã hoàn tất kiểm tra và đóng đơn.'
              this.getReturns()
            } else {
              this.modalSuccess = response.data?.message || 'Đã lưu kết quả kiểm tra xe.'
              this.inspectResult = {
                ...data,
                goi_y_phu_phi: (data.goi_y_phu_phi || []).map((g) => ({
                  ...g,
                  so_tien_nhap: g.so_tien_goi_y ?? '',
                  da_them: false
                }))
              }
              this.getReturns()
            }
          } else {
            this.modalError = response.data?.message || 'Không thể lưu kết quả kiểm tra.'
          }
        })
        .catch((error) => {
          const errors = error.response?.data?.errors
          this.modalError = errors
            ? Object.values(errors).flat().join(' ')
            : error.response?.data?.message || 'Không thể lưu kết quả kiểm tra.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    themNhanhPhuPhiTuGoiY(goiY) {
      if (!this.selectedItem?.id) return
      this.isSubmitting = true
      this.modalError = ''

      axios
        .post(
          `${API_BASE}/staff/bookings/${this.selectedItem.id}/surcharges`,
          {
            loai_phu_phi: goiY.loai_phu_phi,
            ten_phu_phi: goiY.ten_phu_phi,
            so_tien: Number(goiY.so_tien_nhap),
            ghi_chu: goiY.ghi_chu || null
          },
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            goiY.da_them = true
            this.modalSuccess = response.data?.message || 'Đã thêm phụ phí gợi ý.'
            this.getReturns()
          } else {
            this.modalError = response.data?.message || 'Không thể thêm phụ phí.'
          }
        })
        .catch((error) => {
          this.modalError = error.response?.data?.message || 'Không thể thêm phụ phí.'
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    chuyenSangPhuPhi() {
      const target = this.selectedItem
      const remainingSuggestions = (this.inspectResult?.goi_y_phu_phi || []).filter((g) => !g.da_them)
      Modal.getOrCreateInstance(this.$refs.inspectModalEl).hide()
      this.$nextTick(() => {
        this.moModalPhuPhi(target, remainingSuggestions)
      })
    },
    moModalPhuPhi(item, suggestions) {
      this.$refs.phuPhiModal.open(item, suggestions || [], 'staff')
    },
    onPhuPhiUpdated(payload) {
      if (payload?.message) {
        this.toastType = 'success'
        this.toastMessage = payload.message
      }
      this.getReturns()
    },
    chotHoanTatDon(item, fromModal) {
      if (!item?.id) return
      this.isSubmitting = true
      this.modalError = ''
      this.toastMessage = ''

      axios
        .post(
          `${API_BASE}/staff/bookings/${item.id}/finalize-return`,
          {},
          { headers: this.authHeaders() }
        )
        .then((response) => {
          if (Boolean(response.data?.status)) {
            if (fromModal) {
              Modal.getOrCreateInstance(this.$refs.inspectModalEl).hide()
            }
            this.toastType = 'success'
            this.toastMessage = response.data?.message || 'Hoàn tất đơn thuê thành công.'
            this.getReturns()
          } else {
            const msg = response.data?.message || 'Không thể chốt hoàn tất đơn.'
            if (fromModal) this.modalError = msg
            else {
              this.toastType = 'error'
              this.toastMessage = msg
            }
          }
        })
        .catch((error) => {
          const msg = error.response?.data?.message || 'Không thể chốt hoàn tất đơn.'
          if (fromModal) this.modalError = msg
          else {
            this.toastType = 'error'
            this.toastMessage = msg
          }
        })
        .finally(() => {
          this.isSubmitting = false
        })
    },
    dinhDangKetLuan(ketLuan) {
      const map = {
        binh_thuong: 'Bình thường',
        phat_sinh_phu_phi: 'Có phụ phí',
        hu_hong_can_bao_tri: 'Cần bảo trì'
      }
      return map[ketLuan] || ketLuan || 'Chưa kết luận'
    },
    dinhDangSo(val) {
      if (val === null || val === undefined) return '—'
      return new Intl.NumberFormat('vi-VN').format(val)
    },
    dinhDangTien(gia) {
      return new Intl.NumberFormat('vi-VN').format(gia || 0)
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
