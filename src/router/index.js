import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '@/views/VanTai/HomeView.vue'
import NotFoundView from '@/views/VanTai/NotFoundView.vue'
import QuanLyKhachHang from '@/views/VanTai/QuanLyKhachHang.vue'
import DangNhap from '@/views/VanQuoc/DangNhap.vue'
import DangKy from '@/views/VanQuoc/DangKy.vue'
import ThongKe from '@/views/VanQuoc/ThongKe.vue'
import KiemTraHoSo from '@/views/SyTrong/KiemTraHoSo.vue'
import QuanLyDanhGia from '@/views/SyTrong/QuanLyDanhGia.vue'
import HoSoCaNhan from '@/views/CongLam/HoSoCaNhan.vue'
import QuanLyNhanVien from '@/views/CongLam/QuanLyNhanVien.vue'
import TimKiemXe from '@/views/MinhTai/TimKiemXe.vue'
import QuanLyDonNhanVien from '@/views/MinhTai/QuanLyDonNhanVien.vue'
import QuanLyTraXe from '@/views/MinhTai/QuanLyTraXe.vue'
import DoiMatKhau from '@/views/MinhTuan/DoiMatKhau.vue'
import ChiTietXe from '@/views/MinhTuan/ChiTietXe.vue'
import ThanhToanBooking from '@/views/MinhTuan/ThanhToanBooking.vue'
import QuanLyDonDatXe from '@/views/MinhTuan/QuanLyDonDatXe.vue'
import QuanLyXe from '@/views/MinhTuan/QuanLyXe.vue'

function getValidToken() {
  const token = localStorage.getItem('auth_token')
  if (!token || token === 'undefined' || token === 'null') {
    return null
  }
  return token
}

function getAuthUser() {
  try {
    const raw = localStorage.getItem('auth_user')
    if (!raw || raw === 'undefined' || raw === 'null') return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const routes = [
  {
    path: '/',
    name: 'TrangChu',
    component: HomeView,
    meta: { layout: 'default' }
  },
  {
    path: '/dang-nhap',
    name: 'DangNhap',
    component: DangNhap,
    meta: { layout: 'default' }
  },
  {
    path: '/dang-ky',
    name: 'DangKy',
    component: DangKy,
    meta: { layout: 'default' }
  },
  {
    path: '/doi-mat-khau',
    name: 'DoiMatKhau',
    component: DoiMatKhau,
    meta: { layout: 'default', requiresAuth: true, roles: ['khach_hang'] }
  },
  {
    path: '/ho-so-ca-nhan',
    name: 'HoSoCaNhan',
    component: HoSoCaNhan,
    meta: { layout: 'default', requiresAuth: true, roles: ['khach_hang'] }
  },
  {
    path: '/tim-kiem-xe',
    name: 'TimKiemXe',
    component: TimKiemXe,
    meta: { layout: 'default' }
  },
  {
    path: '/chi-tiet-xe/:maXe',
    name: 'ChiTietXe',
    component: ChiTietXe,
    meta: { layout: 'default' }
  },
  {
    path: '/thanh-toan/:id',
    name: 'ThanhToanBooking',
    component: ThanhToanBooking,
    meta: { layout: 'default', requiresAuth: true }
  },
  {
    path: '/don-dat-xe',
    name: 'QuanLyDonDatXe',
    component: QuanLyDonDatXe,
    meta: { layout: 'default', requiresAuth: true, roles: ['khach_hang'] }
  },
  {
    path: '/lich-su-thue-xe',
    redirect: { path: '/don-dat-xe', query: { tab: 'history' } }
  },
  {
    path: '/quan-ly-xe',
    name: 'QuanLyXe',
    component: QuanLyXe,
    meta: { layout: 'default', requiresAuth: true, roles: ['nhan_vien', 'admin'] }
  },
  {
    path: '/quan-ly-don-hang',
    name: 'QuanLyDonNhanVien',
    component: QuanLyDonNhanVien,
    meta: { layout: 'default', requiresAuth: true, roles: ['nhan_vien', 'admin'] }
  },
  {
    path: '/quan-ly-tra-xe',
    name: 'QuanLyTraXe',
    component: QuanLyTraXe,
    meta: { layout: 'default', requiresAuth: true, roles: ['nhan_vien', 'admin'] }
  },
  {
    path: '/quan-ly-danh-gia',
    name: 'QuanLyDanhGia',
    component: QuanLyDanhGia,
    meta: { layout: 'default', requiresAuth: true, roles: ['nhan_vien', 'admin'] }
  },
  {
    path: '/kiem-tra-ho-so',
    name: 'KiemTraHoSo',
    component: KiemTraHoSo,
    meta: { layout: 'default', requiresAuth: true, roles: ['nhan_vien', 'admin'] }
  },
  {
    path: '/quan-ly-khach-hang',
    name: 'QuanLyKhachHang',
    component: QuanLyKhachHang,
    meta: { layout: 'default', requiresAuth: true, roles: ['admin'] }
  },
  {
    path: '/quan-ly-nhan-vien',
    name: 'QuanLyNhanVien',
    component: QuanLyNhanVien,
    meta: { layout: 'default', requiresAuth: true, roles: ['admin'] }
  },
  {
    path: '/thong-ke',
    name: 'ThongKe',
    component: ThongKe,
    meta: { layout: 'default', requiresAuth: true, roles: ['admin'] }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFoundView,
    meta: { layout: 'default' }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach((to, from, next) => {
  const token = getValidToken()
  const user = getAuthUser()
  const isAuthenticated = Boolean(token && user)
  const normalizedRole = String(user?.vaiTro || '').trim().toLowerCase()

  if (!isAuthenticated && (localStorage.getItem('auth_token') || localStorage.getItem('auth_user'))) {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  }

  if ((to.path === '/dang-nhap' || to.path === '/dang-ky') && isAuthenticated) {
    return next('/')
  }

  if (to.path === '/ho-so-ca-nhan' && isAuthenticated && ['nhan_vien', 'admin'].includes(normalizedRole)) {
    return next('/quan-ly-don-hang')
  }

  if (to.meta.requiresAuth && !isAuthenticated) {
    return next('/dang-nhap')
  }

  if (to.meta.roles && (!isAuthenticated || !to.meta.roles.includes(normalizedRole))) {
    if (isAuthenticated && ['nhan_vien', 'admin'].includes(normalizedRole)) {
      return next('/quan-ly-don-hang')
    }
    if (isAuthenticated) {
      return next('/')
    }

    return next('/dang-nhap')
  }

  next()
})

router.afterEach(() => {
  document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove())
  document.body.classList.remove('modal-open')
  document.body.style.removeProperty('overflow')
  document.body.style.removeProperty('padding-right')
})

export default router
