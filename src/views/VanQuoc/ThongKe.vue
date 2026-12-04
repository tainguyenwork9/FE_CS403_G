<template>
  <div class="container py-4 py-lg-5 mr-enter">
    <div class="mr-page-header">
      <div>
        <p class="mr-page-context">Quản trị hệ thống · Năm {{ thongKe?.revenue?.year || boLoc.year }}</p>
        <h1 class="mr-page-title">Thống kê doanh thu và vận hành</h1>
        <p class="mr-page-subtitle">Theo dõi tiền thuê xe, phụ phí thực thu, tình trạng đội xe và đánh giá khách hàng</p>
      </div>
      <button type="button" class="btn btn-outline-secondary" :disabled="isLoading" v-on:click="getThongKe()">
        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="bi bi-arrow-clockwise me-1"></i>
        Cập nhật
      </button>
    </div>

    <!-- Bộ lọc thời gian -->
    <div class="card mb-4">
      <div class="card-body py-3">
        <form class="row g-3 align-items-end" v-on:submit.prevent="getThongKe()">
          <div class="col-12 col-sm-4 col-lg-2">
            <label class="form-label">Năm biểu đồ</label>
            <select v-model.number="boLoc.year" class="form-select mr-mono">
              <option v-for="nam in cacNam" :key="nam" :value="nam">{{ nam }}</option>
            </select>
          </div>
          <div class="col-6 col-sm-4 col-lg-3">
            <label class="form-label">Từ ngày</label>
            <input v-model="boLoc.from_date" type="date" class="form-control mr-mono" />
          </div>
          <div class="col-6 col-sm-4 col-lg-3">
            <label class="form-label">Đến ngày</label>
            <input v-model="boLoc.to_date" type="date" class="form-control mr-mono" />
          </div>
          <div class="col-12 col-lg-4 d-flex gap-2">
            <button type="submit" class="btn btn-ink flex-grow-1" :disabled="isLoading">
              Áp dụng lọc
            </button>
            <button type="button" class="btn btn-outline-secondary" :disabled="isLoading" v-on:click="datLaiBoLoc()">
              Đặt lại
            </button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="isLoading" class="card text-center p-5">
      <span class="spinner-border spinner-border-sm text-secondary mx-auto mb-2"></span>
      <p class="text-secondary small mb-0">Đang tổng hợp báo cáo</p>
    </div>

    <div v-else-if="toastMessage" class="alert alert-danger" role="alert">
      {{ toastMessage }}
    </div>

    <template v-else-if="thongKe">
      <!-- 4 Stat Cards thuần số liệu (label, figure, comparison meta) -->
      <section class="row g-3 mb-4">
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="mr-stat-card">
            <span class="mr-stat-label">Tổng doanh thu thực thu</span>
            <strong class="mr-stat-value text-primary">{{ dinhDangTien(thongKe.revenue?.total_revenue) }}đ</strong>
            <span class="mr-stat-meta">
              Thuê xe {{ dinhDangTien(thongKe.revenue?.booking_revenue) }}đ · Phụ phí {{ dinhDangTien(thongKe.revenue?.surcharge_revenue) }}đ
            </span>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="mr-stat-card">
            <span class="mr-stat-label">Đơn đặt xe</span>
            <strong class="mr-stat-value">{{ thongKe.bookings?.total ?? 0 }}</strong>
            <span class="mr-stat-meta">
              Hoàn thành {{ thongKe.bookings?.completion_rate ?? 0 }}% · Hủy {{ thongKe.bookings?.cancellation_rate ?? 0 }}%
            </span>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="mr-stat-card">
            <span class="mr-stat-label">Đội xe sẵn sàng</span>
            <strong class="mr-stat-value">{{ thongKe.vehicles?.available ?? 0 }} / {{ thongKe.vehicles?.total ?? 0 }}</strong>
            <span class="mr-stat-meta">
              Đang thuê {{ thongKe.vehicles?.rented ?? 0 }} · Bảo trì {{ thongKe.vehicles?.maintenance ?? 0 }}
            </span>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="mr-stat-card">
            <span class="mr-stat-label">Đánh giá dịch vụ</span>
            <strong class="mr-stat-value">{{ Number(thongKe.reviews?.average_rating || 0).toFixed(1) }} / 5</strong>
            <span class="mr-stat-meta">
              {{ thongKe.reviews?.total ?? 0 }} lượt · {{ thongKe.reviews?.reply_rate ?? 0 }}% đã phản hồi
            </span>
          </div>
        </div>
      </section>

      <!-- Moment chính: Biểu đồ doanh thu 12 tháng (8 cột) + Xếp hạng Top 5 xe (4 cột) -->
      <div class="row g-4 mb-4">
        <div class="col-12 col-lg-8">
          <div class="card h-100">
            <div class="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div>
                <h2 class="h6 mb-0">Doanh thu theo tháng — {{ thongKe.revenue?.year || boLoc.year }}</h2>
                <span class="small text-secondary">
                  <template v-if="activeMonthItem">
                    Tháng {{ activeMonthItem.month }}:
                    <strong class="mr-mono text-dark">{{ dinhDangTien(activeMonthItem.total_revenue) }}đ</strong>
                    (thuê {{ dinhDangTien(activeMonthItem.booking_revenue) }}đ, phụ phí {{ dinhDangTien(activeMonthItem.surcharge_revenue) }}đ · {{ activeMonthItem.booking_count }} đơn)
                  </template>
                  <template v-else>
                    Di chuột hoặc bấm từng tháng để xem chi tiết
                  </template>
                </span>
              </div>
              <div class="d-flex align-items-center gap-3 small text-secondary">
                <span class="d-inline-flex align-items-center gap-1">
                  <span class="mr-legend-dot mr-legend-dot--accent"></span>Tháng cao nhất
                </span>
                <span class="d-inline-flex align-items-center gap-1">
                  <span class="mr-legend-dot mr-legend-dot--base"></span>Tiền thuê
                </span>
                <span class="d-inline-flex align-items-center gap-1">
                  <span class="mr-legend-dot mr-legend-dot--sub"></span>Phụ phí
                </span>
              </div>
            </div>

            <div class="card-body">
              <div class="mr-chart-wrap">
                <!-- Trục Y lưới mảnh -->
                <div class="mr-chart-grid" aria-hidden="true">
                  <div v-for="(tick, idx) in yAxisTicks" :key="idx" class="mr-chart-grid-line">
                    <span class="mr-chart-tick mr-mono">{{ tick }}</span>
                  </div>
                </div>

                <!-- 12 cột doanh thu -->
                <div class="mr-chart-bars">
                  <button
                    v-for="thang in monthlyChart"
                    :key="thang.month"
                    type="button"
                    class="mr-bar-col"
                    :class="{ 'is-selected': selectedMonth === thang.month }"
                    v-on:mouseenter="hoveredMonth = thang.month"
                    v-on:mouseleave="hoveredMonth = null"
                    v-on:click="selectedMonth = selectedMonth === thang.month ? null : thang.month"
                  >
                    <div class="mr-bar-track">
                      <div
                        v-if="thang.total_revenue > 0"
                        class="mr-bar-stack"
                        :style="{ height: chieuCaoCot(thang.total_revenue) + '%' }"
                      >
                        <div
                          v-if="thang.surcharge_revenue > 0"
                          class="mr-bar-seg mr-bar-seg--sub"
                          :style="{ flexGrow: thang.surcharge_revenue }"
                        ></div>
                        <div
                          v-if="thang.booking_revenue > 0"
                          class="mr-bar-seg"
                          :class="thang.month === peakMonth ? 'mr-bar-seg--accent' : 'mr-bar-seg--base'"
                          :style="{ flexGrow: thang.booking_revenue }"
                        ></div>
                      </div>
                      <div v-else class="mr-bar-empty"></div>
                    </div>
                    <span class="mr-bar-label mr-mono">{{ thang.label.toLowerCase() }}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Danh sách xếp hạng Top 5 xe (khác dạng biểu đồ chính) -->
        <div class="col-12 col-lg-4">
          <div class="card h-100">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h2 class="h6 mb-0">Top 5 xe doanh thu cao</h2>
              <router-link to="/quan-ly-xe" class="small text-primary">Đội xe</router-link>
            </div>
            <div class="card-body">
              <div v-if="thongKe.top_vehicles?.length" class="d-flex flex-column gap-3">
                <div v-for="(xe, idx) in thongKe.top_vehicles" :key="xe.maXe" class="mr-rank-item">
                  <div class="d-flex justify-content-between align-items-baseline gap-2 mb-1">
                    <div class="text-truncate">
                      <span class="mr-mono text-secondary me-2" style="font-size: 12px;">0{{ idx + 1 }}</span>
                      <strong class="text-dark small">{{ xe.tenXe }}</strong>
                    </div>
                    <strong class="mr-mono small text-dark text-nowrap">{{ dinhDangTien(xe.booking_revenue) }}đ</strong>
                  </div>
                  <div class="mr-rank-bar mb-1">
                    <div
                      class="mr-rank-bar-fill"
                      :class="{ 'is-lead': idx === 0 }"
                      :style="{ width: tiLeTopXe(xe.booking_revenue) + '%' }"
                    ></div>
                  </div>
                  <div class="d-flex justify-content-between align-items-center small text-secondary" style="font-size: 12px;">
                    <span class="mr-mono">{{ xe.bienSo }} · {{ xe.rental_count }} lượt</span>
                    <span v-if="xe.review_count > 0" class="mr-mono">
                      {{ Number(xe.average_rating).toFixed(1) }} sao ({{ xe.review_count }})
                    </span>
                    <span v-else>Chưa có đánh giá</span>
                  </div>
                </div>
              </div>
              <div v-else class="text-center py-4 text-secondary small">
                Chưa có dữ liệu doanh thu xe trong kỳ đã chọn.
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Hàng thứ hai: Phân bổ đơn thuê (7 cột) + Tổng quan hệ thống (5 cột) -->
      <div class="row g-4">
        <div class="col-12 col-lg-7">
          <div class="card h-100">
            <div class="card-header">
              <h2 class="h6 mb-0">Phân bổ đơn thuê theo trạng thái</h2>
            </div>
            <div class="card-body">
              <div v-for="row in danhSachTrangThaiDon" :key="row.key" class="mb-3">
                <div class="d-flex justify-content-between align-items-center small mb-1">
                  <span class="mr-status" :class="row.statusClass">{{ row.label }}</span>
                  <span class="mr-mono text-secondary">{{ row.count }} đơn · {{ row.percent }}%</span>
                </div>
                <div class="mr-rank-bar">
                  <div
                    class="mr-rank-bar-fill"
                    :class="{ 'is-lead': row.key === 'COMPLETED' }"
                    :style="{ width: row.percent + '%' }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-lg-5">
          <div class="card mb-4">
            <div class="card-header">
              <h2 class="h6 mb-0">Phụ phí và chất lượng phục vụ</h2>
            </div>
            <div class="card-body">
              <div class="mr-kv-row">
                <span class="text-secondary">Phụ phí thực thu</span>
                <strong class="mr-mono text-dark">{{ dinhDangTien(thongKe.revenue?.surcharge_revenue) }}đ</strong>
              </div>
              <div class="mr-kv-row">
                <span class="text-secondary">Phụ phí chưa thu</span>
                <strong class="mr-mono" :class="(thongKe.revenue?.unpaid_surcharges || 0) > 0 ? 'text-primary' : 'text-dark'">
                  {{ dinhDangTien(thongKe.revenue?.unpaid_surcharges) }}đ
                </strong>
              </div>
              <div class="mr-kv-row">
                <span class="text-secondary">Đánh giá chưa phản hồi</span>
                <strong class="mr-mono text-dark">{{ thongKe.reviews?.unreplied ?? 0 }} / {{ thongKe.reviews?.total ?? 0 }}</strong>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h2 class="h6 mb-0">Tài khoản và hồ sơ xác thực</h2>
            </div>
            <div class="card-body">
              <div class="mr-kv-row">
                <span class="text-secondary">Khách hàng / Nhân viên / Admin</span>
                <strong class="mr-mono text-dark">
                  {{ thongKe.accounts?.customers ?? 0 }} / {{ thongKe.accounts?.staff ?? 0 }} / {{ thongKe.accounts?.admins ?? 0 }}
                </strong>
              </div>
              <div class="mr-kv-row">
                <span class="text-secondary">Hoạt động / Đang bị khóa</span>
                <strong class="mr-mono text-dark">
                  {{ thongKe.accounts?.active ?? 0 }} / {{ thongKe.accounts?.locked ?? 0 }}
                </strong>
              </div>
              <div class="mr-kv-row">
                <span class="text-secondary">Hồ sơ KYC (Duyệt / Chờ / Từ chối)</span>
                <strong class="mr-mono text-dark">
                  {{ thongKe.profiles?.approved ?? 0 }} / {{ thongKe.profiles?.pending ?? 0 }} / {{ thongKe.profiles?.rejected ?? 0 }}
                </strong>
              </div>
            </div>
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
      hoveredMonth: null,
      selectedMonth: null,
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
    peakMonth() {
      let bestMonth = null
      let bestVal = 0
      this.monthlyChart.forEach((m) => {
        const val = Number(m.total_revenue || 0)
        if (val > bestVal) {
          bestVal = val
          bestMonth = m.month
        }
      })
      return bestMonth
    },
    activeMonthItem() {
      const target = this.hoveredMonth || this.selectedMonth || this.peakMonth
      if (!target) return null
      return this.monthlyChart.find((m) => m.month === target) || null
    },
    yAxisTicks() {
      const maxVal = Math.max(...this.monthlyChart.map((m) => Number(m.total_revenue || 0)), 0)
      if (maxVal <= 0) return ['0đ', '', '', '']
      return [
        this.dinhDangNganGon(maxVal),
        this.dinhDangNganGon(maxVal * (2 / 3)),
        this.dinhDangNganGon(maxVal * (1 / 3)),
        '0'
      ]
    },
    maxTopVehicleRevenue() {
      const list = this.thongKe?.top_vehicles || []
      const maxVal = Math.max(...list.map((v) => Number(v.booking_revenue || 0)), 0)
      return maxVal > 0 ? maxVal : 1
    },
    danhSachTrangThaiDon() {
      const b = this.thongKe?.bookings || {}
      const total = Number(b.total || 0)
      const defs = [
        { key: 'COMPLETED', label: 'Hoàn thành', statusClass: 'mr-status--ok' },
        { key: 'IN_PROGRESS', label: 'Đang thuê', statusClass: 'mr-status--live' },
        { key: 'CONFIRMED', label: 'Đã xác nhận', statusClass: 'mr-status--live' },
        { key: 'PAID', label: 'Đã thanh toán', statusClass: 'mr-status--ok' },
        { key: 'PENDING_PAYMENT', label: 'Chờ thanh toán', statusClass: 'mr-status--warn' },
        { key: 'PAYMENT_MISMATCH', label: 'Sai lệch thanh toán', statusClass: 'mr-status--err' },
        { key: 'CANCELLED', label: 'Đã hủy', statusClass: 'mr-status--muted' },
        { key: 'EXPIRED', label: 'Hết hạn', statusClass: 'mr-status--muted' }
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
      this.selectedMonth = null
      this.getThongKe()
    },
    chieuCaoCot(amount) {
      const val = Number(amount || 0)
      if (val <= 0) return 0
      return Math.max(4, Math.round((val / this.maxMonthlyRevenue) * 100))
    },
    tiLeTopXe(amount) {
      const val = Number(amount || 0)
      if (val <= 0) return 0
      return Math.max(6, Math.round((val / this.maxTopVehicleRevenue) * 100))
    },
    dinhDangTien(gia) {
      return new Intl.NumberFormat('vi-VN').format(gia || 0)
    },
    dinhDangNganGon(gia) {
      const num = Number(gia || 0)
      if (num >= 1000000) return `${(num / 1000000).toFixed(1)}tr`
      if (num >= 1000) return `${Math.round(num / 1000)}k`
      return String(Math.round(num))
    }
  }
}
</script>

<style scoped>
.mr-legend-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 2px;
}

.mr-legend-dot--accent {
  background-color: var(--accent);
}

.mr-legend-dot--base {
  background-color: #c8bfb0;
}

.mr-legend-dot--sub {
  background-color: #6b6359;
}

.mr-chart-wrap {
  position: relative;
  height: 280px;
  padding-left: 44px;
  padding-bottom: 28px;
}

.mr-chart-grid {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  pointer-events: none;
}

.mr-chart-grid-line {
  position: relative;
  border-top: 1px dashed var(--hairline);
}

.mr-chart-tick {
  position: absolute;
  left: 0;
  top: -8px;
  font-size: 11px;
  color: var(--text-muted);
  width: 38px;
  text-align: right;
}

.mr-chart-bars {
  position: relative;
  z-index: 1;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 8px;
  align-items: end;
}

.mr-bar-col {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  background: transparent;
  border: 0;
  padding: 0;
  cursor: pointer;
}

.mr-bar-track {
  width: 100%;
  max-width: 30px;
  height: 100%;
  display: flex;
  align-items: flex-end;
}

.mr-bar-stack {
  width: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 4px 4px 0 0;
  overflow: hidden;
  transition: opacity var(--dur-fast) var(--ease);
}

.mr-bar-col:hover .mr-bar-stack,
.mr-bar-col.is-selected .mr-bar-stack {
  opacity: 0.85;
}

.mr-bar-seg {
  width: 100%;
  min-height: 2px;
}

.mr-bar-seg--base {
  background-color: #c8bfb0;
}

.mr-bar-seg--accent {
  background-color: var(--accent);
}

.mr-bar-seg--sub {
  background-color: #6b6359;
}

.mr-bar-empty {
  width: 100%;
  height: 2px;
  background-color: var(--hairline-strong);
  border-radius: 2px;
}

.mr-bar-label {
  font-size: 11px;
  color: var(--text-muted);
  line-height: 1;
}

.mr-bar-col.is-selected .mr-bar-label {
  color: var(--text-primary);
  font-weight: 500;
}

.mr-rank-bar {
  width: 100%;
  height: 5px;
  border-radius: 3px;
  background-color: var(--surface-raised);
  overflow: hidden;
}

.mr-rank-bar-fill {
  height: 100%;
  border-radius: 3px;
  background-color: #9c9387;
}

.mr-rank-bar-fill.is-lead {
  background-color: var(--accent);
}

.mr-kv-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  padding: 10px 0;
  border-bottom: 1px solid var(--hairline);
}

.mr-kv-row:first-child {
  padding-top: 0;
}

.mr-kv-row:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}
</style>
