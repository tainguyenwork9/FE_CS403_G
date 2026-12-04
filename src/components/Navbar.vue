<template>
  <header class="navbar">
    <div class="container navbar-content">
      <router-link to="/" class="logo" aria-label="MotoRent home">
        <svg class="brand-mark" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect width="36" height="36" rx="10" fill="#0284c7"/>
          <path d="M10 24C10 21 12 18 15 18H21C24 18 26 21 26 24" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="13" cy="25" r="3.5" stroke="white" stroke-width="2.5"/>
          <circle cx="23" cy="25" r="3.5" stroke="white" stroke-width="2.5"/>
          <path d="M19 18L17 12H21" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span class="logo-text">Moto<span class="highlight">Rent</span></span>
      </router-link>

      <nav class="nav-links">
        <router-link to="/" class="nav-item">Trang chủ</router-link>
        <router-link to="/tim-kiem-xe" class="nav-item">Xe thuê</router-link>

        <template v-if="isLoggedIn && isCustomer">
          <router-link to="/don-dat-xe" class="nav-item">Đơn đặt xe</router-link>
          <router-link :to="{ path: '/don-dat-xe', query: { tab: 'history' } }" class="nav-item">Lịch sử thuê</router-link>
          <router-link to="/ho-so-ca-nhan" class="nav-item">Hồ sơ</router-link>
          <router-link to="/doi-mat-khau" class="nav-item">Đổi mật khẩu</router-link>
        </template>

        <template v-if="isLoggedIn && isStaffOnly">
          <router-link to="/quan-ly-xe" class="nav-item">Quản lý xe</router-link>
          <router-link to="/quan-ly-don-hang" class="nav-item">Quản lý đơn</router-link>
          <router-link to="/quan-ly-tra-xe" class="nav-item">Trả xe</router-link>
          <router-link to="/quan-ly-danh-gia" class="nav-item">Đánh giá</router-link>
          <router-link to="/kiem-tra-ho-so" class="nav-item">Duyệt hồ sơ</router-link>
        </template>

        <template v-if="isLoggedIn && isAdmin">
          <div v-if="showAdminOpsMenu" ref="opsDropdownRef" class="ops-dropdown">
            <button
              type="button"
              class="nav-item nav-dropdown-btn d-inline-flex align-items-center gap-1"
              :class="{ 'router-link-active': isOpsRouteActive || opsMenuOpen }"
              :aria-expanded="opsMenuOpen"
              @click.stop="toggleOpsMenu"
            >
              <span>Vận hành</span>
              <i class="bi" :class="opsMenuOpen ? 'bi-chevron-up' : 'bi-chevron-down'" style="font-size: 0.75rem;"></i>
            </button>
            <ul v-if="opsMenuOpen" class="ops-dropdown-menu shadow border rounded-3">
              <li>
                <router-link to="/quan-ly-xe" class="ops-dropdown-item" @click="closeOpsMenu">
                  <i class="bi bi-bicycle text-primary"></i>
                  <span>Quản lý xe</span>
                </router-link>
              </li>
              <li>
                <router-link to="/quan-ly-don-hang" class="ops-dropdown-item" @click="closeOpsMenu">
                  <i class="bi bi-card-checklist text-primary"></i>
                  <span>Quản lý đơn đặt xe</span>
                </router-link>
              </li>
              <li>
                <router-link to="/quan-ly-tra-xe" class="ops-dropdown-item" @click="closeOpsMenu">
                  <i class="bi bi-clipboard-check text-primary"></i>
                  <span>Trả xe &amp; Kiểm tra</span>
                </router-link>
              </li>
              <li>
                <router-link to="/quan-ly-danh-gia" class="ops-dropdown-item" @click="closeOpsMenu">
                  <i class="bi bi-star text-primary"></i>
                  <span>Quản lý đánh giá</span>
                </router-link>
              </li>
              <li>
                <router-link to="/kiem-tra-ho-so" class="ops-dropdown-item" @click="closeOpsMenu">
                  <i class="bi bi-shield-check text-primary"></i>
                  <span>Duyệt hồ sơ KYC</span>
                </router-link>
              </li>
            </ul>
          </div>

          <router-link to="/quan-ly-khach-hang" class="nav-item">Khách hàng</router-link>
          <router-link to="/quan-ly-nhan-vien" class="nav-item">Nhân viên</router-link>
          <router-link to="/thong-ke" class="nav-item">Thống kê</router-link>
        </template>

        <template v-if="!isLoggedIn">
          <a href="#why-us" class="nav-item">Vì sao chọn</a>
          <a href="#process" class="nav-item">Quy trình</a>
        </template>
      </nav>

      <div class="nav-actions">
        <template v-if="isLoggedIn">
          <span class="role-badge d-none d-xl-inline-flex align-items-center gap-1">
            <i class="bi bi-person-circle"></i>
            {{ userDisplayName }}
          </span>
          <button type="button" class="logout-btn" @click="dangXuat">Đăng xuất</button>
        </template>

        <template v-else>
          <router-link to="/dang-nhap" class="login-btn">Đăng nhập</router-link>
          <router-link to="/dang-ky" class="signup-btn">Đăng ký</router-link>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'

const route = useRoute()
const showAdminOpsMenu = false
const OPS_PATHS = ['/quan-ly-xe', '/quan-ly-don-hang', '/quan-ly-tra-xe', '/quan-ly-danh-gia', '/kiem-tra-ho-so']

const normalizeRole = (role) => String(role || '').trim().toLowerCase()

const loadAuthToken = () => {
  const token = localStorage.getItem('auth_token')
  if (!token || token === 'undefined' || token === 'null') return null
  return token
}

const loadAuthUser = () => {
  try {
    const rawUser = localStorage.getItem('auth_user')
    if (!rawUser || rawUser === 'undefined' || rawUser === 'null') return null
    return JSON.parse(rawUser)
  } catch (error) {
    return null
  }
}

const authToken = ref(loadAuthToken())
const authUser = ref(loadAuthUser())
const opsMenuOpen = ref(false)
const opsDropdownRef = ref(null)

const syncAuthState = () => {
  authToken.value = loadAuthToken()
  authUser.value = loadAuthUser()
}

const toggleOpsMenu = () => {
  opsMenuOpen.value = !opsMenuOpen.value
}

const closeOpsMenu = () => {
  opsMenuOpen.value = false
}

const handleDocumentClick = (event) => {
  if (!opsMenuOpen.value) return
  if (opsDropdownRef.value && !opsDropdownRef.value.contains(event.target)) {
    opsMenuOpen.value = false
  }
}

const handleKeydown = (event) => {
  if (event.key === 'Escape' && opsMenuOpen.value) {
    opsMenuOpen.value = false
  }
}

watch(
  () => route.fullPath,
  () => {
    opsMenuOpen.value = false
  }
)

onMounted(() => {
  window.addEventListener('storage', syncAuthState)
  window.addEventListener('auth:updated', syncAuthState)
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', syncAuthState)
  window.removeEventListener('auth:updated', syncAuthState)
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleKeydown)
})

const isLoggedIn = computed(() => Boolean(authToken.value && authUser.value))
const isCustomer = computed(() => ['khach_hang', 'customer'].includes(normalizeRole(authUser.value?.vaiTro)))
const isStaffOnly = computed(() => normalizeRole(authUser.value?.vaiTro) === 'nhan_vien')
const isAdmin = computed(() => normalizeRole(authUser.value?.vaiTro) === 'admin')
const isOpsRouteActive = computed(() => OPS_PATHS.includes(route.path))
const userDisplayName = computed(() => {
  const role = normalizeRole(authUser.value?.vaiTro)
  const roleLabel = role === 'admin' ? 'Admin' : role === 'nhan_vien' ? 'Nhân viên' : ''
  const name = authUser.value?.tenDangNhap || authUser.value?.hoTen || 'Tài khoản'
  return roleLabel ? `${name} (${roleLabel})` : name
})

function dangXuat() {
  const token = localStorage.getItem('auth_token')
  axios
    .post(
      'http://127.0.0.1:8000/api/logout',
      {},
      {
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
          Accept: 'application/json'
        }
      }
    )
    .catch(() => {})
    .finally(() => {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('auth_user')
      localStorage.removeItem('remember_login')
      authToken.value = null
      authUser.value = null
      window.dispatchEvent(new Event('auth:updated'))
      window.location.assign('/')
    })
}
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(18px);
  border-bottom: 1px solid rgba(148, 163, 184, 0.2);
}

.navbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 78px;
  gap: 1.25rem;
}

.logo {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  color: var(--text-main);
  font-weight: 800;
  letter-spacing: -0.04em;
}

.brand-mark {
  width: 36px;
  height: 36px;
}

.logo-text {
  font-size: 1.7rem;
}

.highlight {
  color: var(--primary-color);
}

.nav-links {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1.35rem;
}

.nav-item {
  color: var(--text-muted);
  font-weight: 600;
  transition: var(--transition);
}

.nav-dropdown-btn {
  background: transparent;
  border: 0;
  padding: 0;
  cursor: pointer;
}

.ops-dropdown {
  position: relative;
}

.ops-dropdown-menu {
  position: absolute;
  top: calc(100% + 12px);
  left: 0;
  min-width: 230px;
  background: #ffffff;
  list-style: none;
  margin: 0;
  padding: 0.45rem;
  z-index: 1050;
}

.ops-dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.55rem 0.85rem;
  border-radius: 0.5rem;
  color: #334155;
  font-size: 0.92rem;
  font-weight: 500;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.ops-dropdown-item:hover,
.ops-dropdown-item.router-link-active {
  background-color: #eff6ff;
  color: var(--primary-color);
  font-weight: 600;
}

.nav-item:hover,
.nav-item.router-link-active {
  color: var(--primary-color);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.role-badge {
  font-size: 0.85rem;
  font-weight: 600;
  color: #334155;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  padding: 0.45rem 0.9rem;
}

.login-btn,
.profile-btn,
.signup-btn,
.logout-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  padding: 0.65rem 1.15rem;
  font-weight: 700;
  transition: var(--transition);
  border: 0;
}

.login-btn,
.profile-btn {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
}

.signup-btn {
  background: #e5e7eb;
  color: #111827;
  border: 1px solid #d1d5db;
  box-shadow: none;
}

.logout-btn {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
}

.signup-btn:hover,
.logout-btn:hover {
  transform: translateY(-1px);
  filter: brightness(0.97);
}
</style>
