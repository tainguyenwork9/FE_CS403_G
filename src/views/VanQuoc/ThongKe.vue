<template>
  <div class="container py-4 py-lg-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
      <div>
        <p class="text-primary fw-semibold mb-1">KHU VỰC QUẢN TRỊ</p>
        <h1 class="h2 fw-bold mb-1">Thống kê báo cáo hệ thống</h1>
        <p class="text-secondary mb-0">
          Theo dõi doanh thu tiền thuê và phụ phí, tỷ lệ đơn thuê, tình trạng đội xe, top xe hiệu quả và chất lượng đánh giá.
        </p>
      </div>
      <button type="button" class="btn btn-outline-primary shadow-sm" :disabled="isLoading" v-on:click="getThongKe()">
        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="bi bi-arrow-clockwise me-2"></i>
        Cập nhật số liệu
      </button>
    </div>

    <!-- Bộ lọc thời gian (year, from_date, to_date) -->
    <div class="card border shadow-sm rounded-4 mb-4">
      <div class="card-body">
        <form class="row g-3 align-items-end" v-on:submit.prevent="getThongKe()">
          <div class="col-12 col-sm-6 col-lg-2">
            <label class="form-label small fw-bold">Năm biểu đồ</label>
            <select v-model.number="boLoc.year" class="form-select">
              <option v-for="nam in cacNam" :key="nam" :value="nam">Năm {{ nam }}</option>
            </select>
          </div>
          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label small fw-bold">Từ ngày (tùy chọn)</label>
            <input v-model="boLoc.from_date" type="date" class="form-control" />
          </div>
          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label small fw-bold">Đến ngày (tùy chọn)</label>
            <input v-model="boLoc.to_date" type="date" class="form-control" />
          </div>
          <div class="col-12 col-sm-6 col-lg-4 d-flex gap-2">
            <button type="submit" class="btn btn-primary fw-semibold flex-grow-1 shadow-sm" :disabled="isLoading">
              <i class="bi bi-funnel me-1"></i>Lọc báo cáo
            </button>
            <button type="button" class="btn btn-outline-secondary" :disabled="isLoading" v-on:click="datLaiBoLoc()">
              Đặt lại
            </button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="isLoading" class="card border shadow-sm rounded-4 text-center p-5">
      <span class="spinner-border text-primary mx-auto mb-3"></span>
      <p class="text-secondary mb-0">Đang tổng hợp báo cáo thống kê...</p>
    </div>

    <div v-else-if="toastMessage" class="alert alert-danger rounded-4" role="alert">
      <i class="bi bi-exclamation-triangle me-2"></i>{{ toastMessage }}
    </div>

    <template v-else-if="thongKe">
      <!-- 4 Thẻ KPI Doanh thu & Vận hành -->
      <section class="row g-3 mb-4">
        <div class="col-12 col-md-6 col-xl-3">
          <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4 p-4 h-100">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <span class="small text-secondary fw-semibold">TỔNG DOANH THU THỰC THU</span>
              <span class="badge bg-primary-subtle text-primary p-2 rounded-3"><i class="bi bi-cash-stack fs-5"></i></span>
            </div>
            <strong class="fs-3 fw-bold text-primary d-block mb-2">
              {{ dinhDangTien(thongKe.revenue?.total_revenue) }}đ
            </strong>
            <div class="small text-secondary border-top pt-2">
              <div class="d-flex justify-content-between">
                <span>Tiền thuê xe:</span>
                <strong class="text-dark">{{ dinhDangTien(thongKe.revenue?.booking_revenue) }}đ</strong>
              </div>
              <div class="d-flex justify-content-between">
                <span>Phụ phí thực thu:</span>
                <strong class="text-success">{{ dinhDangTien(thongKe.revenue?.surcharge_revenue) }}đ</strong>
              </div>
              <div class="d-flex justify-content-between">
                <span>Phụ phí chưa thu:</span>
                <strong class="text-danger">{{ dinhDangTien(thongKe.revenue?.unpaid_surcharges) }}đ</strong>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-md-6 col-xl-3">
          <div class="card border-top border-0 border-4 border-success shadow-sm rounded-4 p-4 h-100">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <span class="small text-secondary fw-semibold">TỔNG ĐƠN ĐẶT XE</span>
              <span class="badge bg-success-subtle text-success p-2 rounded-3"><i class="bi bi-receipt fs-5"></i></span>
            </div>
            <strong class="fs-2 fw-bold text-dark d-block mb-2">
              {{ thongKe.bookings?.total ?? 0 }} đơn
            </strong>
            <div class="small text-secondary border-top pt-2">
              <div class="d-flex justify-content-between">
                <span>Hoàn thành:</span>
                <strong class="text-success">{{ thongKe.bookings?.COMPLETED ?? 0 }} ({{ thongKe.bookings?.completion_rate ?? 0 }}%)</strong>
              </div>
              <div class="d-flex justify-content-between">
                <span>Đang thuê:</span>
                <strong class="text-info">{{ thongKe.bookings?.IN_PROGRESS ?? 0 }}</strong>
              </div>
              <div class="d-flex justify-content-between">
                <span>Tỷ lệ hủy đơn:</span>
                <strong class="text-danger">{{ thongKe.bookings?.cancellation_rate ?? 0 }}%</strong>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-md-6 col-xl-3">
          <div class="card border-top border-0 border-4 border-info shadow-sm rounded-4 p-4 h-100">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <span class="small text-secondary fw-semibold">TÌNH TRẠNG ĐỘI XE</span>
              <span class="badge bg-info-subtle text-info-emphasis p-2 rounded-3"><i class="bi bi-bicycle fs-5"></i></span>
            </div>
            <strong class="fs-2 fw-bold text-dark d-block mb-2">
              {{ thongKe.vehicles?.total ?? 0 }} xe
            </strong>
            <div class="small text-secondary border-top pt-2">
              <div class="d-flex justify-content-between">
                <span>Sẵn sàng:</span>
                <strong class="text-success">{{ thongKe.vehicles?.available ?? 0 }} xe</strong>
              </div>
              <div class="d-flex justify-content-between">
                <span>Đang thuê:</span>
                <strong class="text-info">{{ thongKe.vehicles?.rented ?? 0 }} xe</strong>
              </div>
              <div class="d-flex justify-content-between">
                <span>Bảo trì:</span>
                <strong class="text-warning">{{ thongKe.vehicles?.maintenance ?? 0 }} xe</strong>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-md-6 col-xl-3">
          <div class="card border-top border-0 border-4 border-warning shadow-sm rounded-4 p-4 h-100">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <span class="small text-secondary fw-semibold">CHẤT LƯỢNG DỊCH VỤ</span>
              <span class="badge bg-warning-subtle text-warning-emphasis p-2 rounded-3"><i class="bi bi-star-fill fs-5"></i></span>
            </div>
            <strong class="fs-2 fw-bold text-warning d-block mb-2">
              {{ Number(thongKe.reviews?.average_rating || 0).toFixed(1) }} / 5.0
            </strong>
            <div class="small text-secondary border-top pt-2">
              <div class="d-flex justify-content-between">
                <span>Tổng đánh giá:</span>
                <strong class="text-dark">{{ thongKe.reviews?.total ?? 0 }}</strong>
              </div>
              <div class="d-flex justify-content-between">
                <span>Đã phản hồi:</span>
                <strong class="text-success">{{ thongKe.reviews?.replied ?? 0 }} ({{ thongKe.reviews?.reply_rate ?? 0 }}%)</strong>
              </div>
              <div class="d-flex justify-content-between">
                <span>Chưa phản hồi:</span>
                <strong class="text-danger">{{ thongKe.reviews?.unreplied ?? 0 }}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Biểu đồ doanh thu 12 tháng -->
      <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4 mb-4">
        <div class="card-header bg-white py-3 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
          <div>
            <h5 class="card-title fw-bold mb-0">
              <i class="bi bi-bar-chart-line text-primary me-2"></i>Biểu đồ doanh thu 12 tháng — Năm {{ thongKe.revenue?.year || boLoc.year }}
            </h5>
            <p class="small text-secondary mb-0">Tổng hợp tiền thuê xe và phụ phí thực thu từng tháng.</p>
          </div>
          <div class="d-flex align-items-center gap-3 small">
            <span><span class="d-inline-block rounded-1 bg-primary me-1" style="width: 12px; height: 12px;"></span>Tiền thuê đơn</span>
            <span><span class="d-inline-block rounded-1 bg-warning me-1" style="width: 12px; height: 12px;"></span>Phụ phí thực thu</span>
          </div>
        </div>
        <div class="card-body">
          <div class="row g-2 align-items-end text-center" style="min-height: 250px;">
            <div v-for="thang in monthlyChart" :key="thang.month" class="col-4 col-sm-2 col-lg-1">
              <div
                class="d-flex flex-column justify-content-end align-items-center"
                style="height: 210px;"
                :title="`${thang.label}: Tổng ${dinhDangTien(thang.total_revenue)}đ (Thuê: ${dinhDangTien(thang.booking_revenue)}đ, Phụ phí: ${dinhDangTien(thang.surcharge_revenue)}đ, ${thang.booking_count} đơn)`"
              >
                <span class="small text-secondary mb-1" style="font-size: 0.7rem;">
                  {{ thang.total_revenue > 0 ? dinhDangNganGon(thang.total_revenue) : '' }}
                </span>
                <div
                  class="w-75 d-flex flex-column justify-content-end rounded-top overflow-hidden bg-light border"
                  style="height: 175px;"
                >
                  <div
                    v-if="thang.surcharge_revenue > 0"
                    class="bg-warning w-100"
                    :style="{ height: chieuCaoCot(thang.surcharge_revenue) + '%' }"
                  ></div>
                  <div
                    v-if="thang.booking_revenue > 0"
                    class="bg-primary w-100"
                    :style="{ height: chieuCaoCot(thang.booking_revenue) + '%' }"
                  ></div>
                </div>
              </div>
              <div class="fw-bold small mt-2">{{ thang.label }}</div>
              <div class="text-secondary" style="font-size: 0.72rem;">{{ thang.booking_count }} đơn</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Chi tiết đơn thuê theo trạng thái & Tài khoản / Hồ sơ -->
      <div class="row g-4 mb-4">
        <div class="col-12 col-lg-7">
          <div class="card border shadow-sm rounded-4 h-100">
            <div class="card-header bg-white py-3">
              <h5 class="card-title fw-bold mb-0">
                <i class="bi bi-pie-chart text-primary me-2"></i>Phân bổ đơn thuê theo trạng thái
              </h5>
            </div>
            <div class="card-body">
              <div v-for="row in danhSachTrangThaiDon" :key="row.key" class="mb-3">
                <div class="d-flex justify-content-between small mb-1">
                  <span class="fw-medium">{{ row.label }}</span>
                  <strong>{{ row.count }} đơn ({{ row.percent }}%)</strong>
                </div>
                <div class="progress" style="height: 8px;">
                  <div class="progress-bar" :class="row.barClass" :style="{ width: row.percent + '%' }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-lg-5">
          <div class="card border shadow-sm rounded-4 mb-4">
            <div class="card-header bg-white py-3">
              <h5 class="card-title fw-bold mb-0">
                <i class="bi bi-people text-primary me-2"></i>Tài khoản hệ thống
              </h5>
            </div>
            <div class="card-body">
              <ul class="list-group list-group-flush small">
                <li class="list-group-item d-flex justify-content-between px-0">
                  <span class="text-secondary">Tổng tài khoản</span>
                  <strong>{{ thongKe.accounts?.total ?? 0 }}</strong>
                </li>
                <li class="list-group-item d-flex justify-content-between px-0">
                  <span class="text-secondary">Khách hàng / Nhân viên / Admin</span>
                  <strong>
                    {{ thongKe.accounts?.customers ?? 0 }} / {{ thongKe.accounts?.staff ?? 0 }} / {{ thongKe.accounts?.admins ?? 0 }}
                  </strong>
                </li>
                <li class="list-group-item d-flex justify-content-between px-0">
                  <span class="text-secondary">Hoạt động / Đang bị khóa</span>
                  <span>
                    <strong class="text-success">{{ thongKe.accounts?.active ?? 0 }}</strong> /
                    <strong class="text-danger">{{ thongKe.accounts?.locked ?? 0 }}</strong>
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div class="card border shadow-sm rounded-4">
            <div class="card-header bg-white py-3">
              <h5 class="card-title fw-bold mb-0">
                <i class="bi bi-shield-check text-primary me-2"></i>Hồ sơ xác thực (KYC)
              </h5>
            </div>
            <div class="card-body">
              <ul class="list-group list-group-flush small">
                <li class="list-group-item d-flex justify-content-between px-0">
                  <span class="text-secondary">Tổng hồ sơ đã gửi</span>
                  <strong>{{ thongKe.profiles?.total ?? 0 }}</strong>
                </li>
                <li class="list-group-item d-flex justify-content-between px-0">
                  <span class="text-secondary">Chờ duyệt</span>
                  <strong class="text-warning">{{ thongKe.profiles?.pending ?? 0 }}</strong>
                </li>
                <li class="list-group-item d-flex justify-content-between px-0">
                  <span class="text-secondary">Đã duyệt</span>
                  <strong class="text-success">{{ thongKe.profiles?.approved ?? 0 }}</strong>
                </li>
                <li class="list-group-item d-flex justify-content-between px-0">
                  <span class="text-secondary">Từ chối</span>
                  <strong class="text-danger">{{ thongKe.profiles?.rejected ?? 0 }}</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- Bảng Top 5 xe doanh thu cao nhất -->
      <div class="card border-top border-0 border-4 border-primary shadow-sm rounded-4">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <div>
            <h5 class="card-title fw-bold mb-0">
              <i class="bi bi-trophy text-warning me-2"></i>Top 5 xe doanh thu cao nhất
            </h5>
            <p class="small text-secondary mb-0">Xếp hạng theo tổng doanh thu tiền thuê và lượt thuê hiệu quả.</p>
          </div>
          <router-link to="/quan-ly-xe" class="btn btn-sm btn-outline-primary">
            Quản lý đội xe
          </router-link>
        </div>
        <div class="card-body">
          <div v-if="thongKe.top_vehicles?.length" class="table-responsive">
            <table class="table table-bordered table-striped table-hover align-middle mb-0">
              <thead class="table-light text-center text-nowrap">
                <tr>
                  <th>Hạng</th>
                  <th>Xe thuê</th>
                  <th>Loại xe</th>
                  <th>Tình trạng</th>
                  <th>Lượt thuê</th>
                  <th>Doanh thu</th>
                  <th>Đánh giá</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(xe, idx) in thongKe.top_vehicles" :key="xe.maXe">
                  <td class="text-center fw-bold">
                    <span class="badge rounded-pill" :class="idx === 0 ? 'bg-warning text-dark' : 'bg-light text-dark border'">
                      #{{ idx + 1 }}
                    </span>
                  </td>
                  <td>
                    <div class="d-flex align-items-center gap-2">
                      <img
                        v-if="xe.hinhAnh"
                        :src="xe.hinhAnh"
                        :alt="xe.tenXe"
                        class="rounded border bg-light p-1"
                        style="width: 56px; height: 42px; object-fit: contain;"
                      />
                      <div class="small">
                        <div class="fw-bold text-dark">{{ xe.tenXe }}</div>
                        <div class="text-secondary">{{ xe.maXe }} · {{ xe.bienSo }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="text-center small">{{ xe.loaiXe }}</td>
                  <td class="text-center">
                    <span class="badge rounded-pill" :class="layBadgeXe(xe.tinhTrang)">
                      {{ dinhDangTinhTrangXe(xe.tinhTrang) }}
                    </span>
                  </td>
                  <td class="text-center fw-bold">{{ xe.rental_count }}</td>
                  <td class="text-end fw-bold text-primary text-nowrap">{{ dinhDangTien(xe.booking_revenue) }}đ</td>
                  <td class="text-center small text-nowrap">
                    <span v-if="xe.review_count > 0">
                      <i class="bi bi-star-fill text-warning me-1"></i>
                      <strong>{{ Number(xe.average_rating).toFixed(1) }}</strong>
                      <span class="text-secondary"> ({{ xe.review_count }})</span>
                    </span>
                    <span v-else class="text-muted">Chưa có</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="text-center py-4 text-secondary small">
            Chưa có dữ liệu doanh thu xe trong khoảng thời gian đã chọn.
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import axios from 'axios'

const API_BASE = 'http://127.0.0.1:8000/api'

export default {
  data() {
    const currentYear = new Date().getFullYear()
    return {
      thongKe: null,
      boLoc: {
        year: currentYear,
        from_date: '',
        to_date: ''
      },
      cacNam: [currentYear - 2, currentYear - 1, currentYear, currentYear + 1],
      isLoading: false,
      toastMessage: ''
    }
  },
  created() {
    this.getThongKe()
  },
  computed: {
    monthlyChart() {
      return this.thongKe?.revenue?.monthly_chart || []
    },
    maxMonthlyRevenue() {
      const maxVal = Math.max(...this.monthlyChart.map((m) => Number(m.total_revenue || 0)), 0)
      return maxVal > 0 ? maxVal : 1
    },
    danhSachTrangThaiDon() {
      const b = this.thongKe?.bookings || {}
      const total = Number(b.total || 0)
      const defs = [
        { key: 'COMPLETED', label: 'Hoàn thành (COMPLETED)', barClass: 'bg-success' },
        { key: 'IN_PROGRESS', label: 'Đang thuê (IN_PROGRESS)', barClass: 'bg-info' },
        { key: 'CONFIRMED', label: 'Đã xác nhận (CONFIRMED)', barClass: 'bg-primary' },
        { key: 'PAID', label: 'Đã thanh toán (PAID)', barClass: 'bg-primary bg-opacity-75' },
        { key: 'PENDING_PAYMENT', label: 'Chờ thanh toán (PENDING_PAYMENT)', barClass: 'bg-warning' },
        { key: 'PAYMENT_MISMATCH', label: 'Sai lệch thanh toán (PAYMENT_MISMATCH)', barClass: 'bg-danger' },
        { key: 'CANCELLED', label: 'Đã hủy (CANCELLED)', barClass: 'bg-secondary' },
        { key: 'EXPIRED', label: 'Hết hạn (EXPIRED)', barClass: 'bg-secondary bg-opacity-50' }
      ]

      return defs.map((item) => {
        const count = Number(b[item.key] || 0)
        const percent = total > 0 ? Math.round((count / total) * 100) : 0
        return { ...item, count, percent }
      })
    }
  },
  methods: {
    getThongKe() {
      this.isLoading = true
      this.toastMessage = ''

      axios
        .get(`${API_BASE}/admin/statistics`, {
          params: {
            year: this.boLoc.year || undefined,
            from_date: this.boLoc.from_date || undefined,
            to_date: this.boLoc.to_date || undefined
          },
          headers: {
            Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
            Accept: 'application/json'
          }
        })
        .then((response) => {
          if (Boolean(response.data?.status)) {
            this.thongKe = response.data.data
          } else {
            this.toastMessage = response.data?.message || 'Không thể tải số liệu thống kê.'
          }
        })
        .catch((error) => {
          this.toastMessage =
            error.response?.data?.message || 'Không thể tải số liệu thống kê.'
        })
        .finally(() => {
          this.isLoading = false
        })
    },
    datLaiBoLoc() {
      this.boLoc = {
        year: new Date().getFullYear(),
        from_date: '',
        to_date: ''
      }
      this.getThongKe()
    },
    chieuCaoCot(amount) {
      const val = Number(amount || 0)
      if (val <= 0) return 0
      return Math.max(4, Math.round((val / this.maxMonthlyRevenue) * 100))
    },
    dinhDangTinhTrangXe(tinhTrang) {
      const map = { san_sang: 'Sẵn sàng', dang_thue: 'Đang thuê', bao_tri: 'Bảo trì' }
      return map[tinhTrang] || tinhTrang
    },
    layBadgeXe(tinhTrang) {
      if (tinhTrang === 'san_sang') return 'bg-success-subtle text-success-emphasis'
      if (tinhTrang === 'dang_thue') return 'bg-info-subtle text-info-emphasis'
      return 'bg-warning-subtle text-warning-emphasis'
    },
    dinhDangTien(gia) {
      return new Intl.NumberFormat('vi-VN').format(gia || 0)
    },
    dinhDangNganGon(gia) {
      const num = Number(gia || 0)
      if (num >= 1000000) return `${(num / 1000000).toFixed(1)}tr`
      if (num >= 1000) return `${Math.round(num / 1000)}k`
      return String(num)
    }
  }
}
</script>

<style></style>
