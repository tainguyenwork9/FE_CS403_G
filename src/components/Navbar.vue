<template>
  <header class="mr-navbar">
    <div class="container mr-navbar-inner">
      <router-link to="/" class="mr-brand" aria-label="MotoRent trang chủ">
        <svg class="mr-brand-mark" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect width="28" height="28" rx="7" fill="#1f1b16" />
          <circle cx="9.5" cy="18.5" r="3" stroke="#f7f4ee" stroke-width="1.75" />
          <circle cx="19" cy="18.5" r="3" stroke="#f7f4ee" stroke-width="1.75" />
          <path d="M9.5 18.5L13 12.5H17L19 18.5" stroke="#f7f4ee" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M16 9.5H19" stroke="#f7f4ee" stroke-width="1.75" stroke-linecap="round" />
          <circle cx="7.5" cy="14" r="1.5" fill="#c2410c" />
        </svg>
        <span class="mr-brand-name">MotoRent</span>
      </router-link>

      <nav class="mr-nav-links" :class="{ 'is-open': mobileMenuOpen }">
        <router-link to="/" class="mr-nav-link" @click="mobileMenuOpen = false">Trang chủ</router-link>
        <router-link to="/tim-kiem-xe" class="mr-nav-link" @click="mobileMenuOpen = false">Xe thuê</router-link>

        <template v-if="isLoggedIn && isCustomer">
          <router-link to="/don-dat-xe" class="mr-nav-link" @click="mobileMenuOpen = false">Đơn đặt xe</router-link>
          <router-link :to="{ path: '/don-dat-xe', query: { tab: 'history' } }" class="mr-nav-link" @click="mobileMenuOpen = false">Lịch sử thuê</router-link>
          <router-link to="/ho-so-ca-nhan" class="mr-nav-link" @click="mobileMenuOpen = false">Hồ sơ</router-link>
          <router-link to="/doi-mat-khau" class="mr-nav-link" @click="mobileMenuOpen = false">Đổi mật khẩu</router-link>
        </template>

        <template v-if="isLoggedIn && isStaffOnly">
          <router-link to="/quan-ly-xe" class="mr-nav-link" @click="mobileMenuOpen = false">Quản lý xe</router-link>
          <router-link to="/quan-ly-don-hang" class="mr-nav-link" @click="mobileMenuOpen = false">Quản lý đơn</router-link>
          <router-link to="/quan-ly-tra-xe" class="mr-nav-link" @click="mobileMenuOpen = false">Trả xe</router-link>
          <router-link to="/quan-ly-danh-gia" class="mr-nav-link" @click="mobileMenuOpen = false">Đánh giá</router-link>
          <router-link to="/kiem-tra-ho-so" class="mr-nav-link" @click="mobileMenuOpen = false">Duyệt hồ sơ</router-link>
        </template>

        <template v-if="isLoggedIn && isAdmin">
          <div v-if="showAdminOpsMenu" ref="opsDropdownRef" class="ops-dropdown">
            <button
              type="button"
              class="mr-nav-link mr-nav-dropdown-btn"
              :class="{ 'router-link-active': isOpsRouteActive || opsMenuOpen }"
              :aria-expanded="opsMenuOpen"
              @click.stop="toggleOpsMenu"
            >
              <span>Vận hành</span>
              <i class="bi" :class="opsMenuOpen ? 'bi-chevron-up' : 'bi-chevron-down'"></i>
            </button>
            <ul v-if="opsMenuOpen" class="ops-dropdown-menu">
              <li>
                <router-link to="/quan-ly-xe" class="ops-dropdown-item" @click="closeOpsMenu">
                  <i class="bi bi-bicycle"></i>
                  <span>Quản lý xe</span>
                </router-link>
              </li>
              <li>
                <router-link to="/quan-ly-don-hang" class="ops-dropdown-item" @click="closeOpsMenu">
                  <i class="bi bi-card-checklist"></i>
                  <span>Quản lý đơn đặt xe</span>
                </router-link>
              </li>
              <li>
                <router-link to="/quan-ly-tra-xe" class="ops-dropdown-item" @click="closeOpsMenu">
                  <i class="bi bi-clipboard-check"></i>
                  <span>Trả xe &amp; Kiểm tra</span>
                </router-link>
              </li>
              <li>
                <router-link to="/quan-ly-danh-gia" class="ops-dropdown-item" @click="closeOpsMenu">
                  <i class="bi bi-star"></i>
                  <span>Quản lý đánh giá</span>
                </router-link>
              </li>
              <li>
                <router-link to="/kiem-tra-ho-so" class="ops-dropdown-item" @click="closeOpsMenu">
                  <i class="bi bi-shield-check"></i>
                  <span>Duyệt hồ sơ KYC</span>
                </router-link>
              </li>
            </ul>
          </div>

          <router-link to="/quan-ly-khach-hang" class="mr-nav-link" @click="mobileMenuOpen = false">Khách hàng</router-link>
          <router-link to="/quan-ly-nhan-vien" class="mr-nav-link" @click="mobileMenuOpen = false">Nhân viên</router-link>
          <router-link to="/thong-ke" class="mr-nav-link" @click="mobileMenuOpen = false">Thống kê</router-link>
        </template>

        <template v-if="!isLoggedIn">
          <a href="#quy-trinh" class="mr-nav-link" @click="mobileMenuOpen = false">Quy trình</a>
          <a href="#cam-ket" class="mr-nav-link" @click="mobileMenuOpen = false">Cam kết</a>
        </template>
      </nav>

      <div class="mr-nav-actions">
        <template v-if="isLoggedIn">
          <span class="mr-user-meta d-none d-xl-inline-flex align-items-center gap-2">
            <span class="mr-user-dot"></span>
            <span>{{ userDisplayName }}</span>
          </span>
          <button type="button" class="mr-btn-quiet" @click="dangXuat">Đăng xuất</button>
        </template>

        <template v-else>
          <router-link to="/dang-nhap" class="mr-login-link">Đăng nhập</router-link>
          <router-link to="/dang-ky" class="mr-signup-btn">Đăng ký</router-link>
        </template>

        <button
          type="button"
          class="mr-mobile-toggle d-lg-none"
          :aria-expanded="mobileMenuOpen"
          aria-label="Mở menu điều hướng"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <i class="bi" :class="mobileMenuOpen ? 'bi-x-lg' : 'bi-list'"></i>
        </button>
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
const mobileMenuOpen = ref(false)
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
  mobileMenuOpen.value = false
}

const handleDocumentClick = (event) => {
  if (!opsMenuOpen.value) return
  if (opsDropdownRef.value && !opsDropdownRef.value.contains(event.target)) {
    opsMenuOpen.value = false
  }
}

const handleKeydown = (event) => {
  if (event.key === 'Escape') {
    opsMenuOpen.value = false
    mobileMenuOpen.value = false
  }
}

watch(
  () => route.fullPath,
  () => {
    opsMenuOpen.value = false
    mobileMenuOpen.value = false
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
  return roleLabel ? `${name} · ${roleLabel}` : name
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
.mr-navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: rgba(250, 249, 246, 0.94);
  border-bottom: 1px solid var(--hairline);
}

.mr-navbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 64px;
  gap: 24px;
  position: relative;
}

.mr-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--text-primary);
  flex-shrink: 0;
}

.mr-brand-mark {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
}

.mr-brand-name {
  font-size: 17px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.015em;
}

.mr-nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
}

.mr-nav-link {
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  padding: 6px 0;
  transition: color var(--dur-fast) var(--ease);
}

.mr-nav-link:hover,
.mr-nav-link.router-link-active {
  color: var(--text-primary);
}

.mr-nav-link.router-link-active {
  box-shadow: inset 0 -2px 0 var(--accent);
}

.mr-nav-dropdown-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.ops-dropdown {
  position: relative;
}

.ops-dropdown-menu {
  position: absolute;
  top: calc(100% + 12px);
  left: 0;
  min-width: 224px;
  background-color: var(--surface);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-float);
  list-style: none;
  margin: 0;
  padding: 6px;
  z-index: 1050;
}

.ops-dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: var(--radius-xs);
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  transition: background-color var(--dur-fast) var(--ease), color var(--dur-fast) var(--ease);
}

.ops-dropdown-item i {
  font-size: 16px;
  color: var(--text-muted);
  width: 18px;
  text-align: center;
}

.ops-dropdown-item:hover,
.ops-dropdown-item.router-link-active {
  background-color: var(--surface-subtle);
  color: var(--text-primary);
}

.ops-dropdown-item.router-link-active i {
  color: var(--accent-ink);
}

.mr-nav-actions {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
}

.mr-user-meta {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-secondary);
}

.mr-user-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--sem-positive);
}

.mr-login-link {
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  padding: 6px 4px;
  transition: color var(--dur-fast) var(--ease);
}

.mr-login-link:hover {
  color: var(--text-primary);
}

.mr-signup-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 16px;
  border-radius: var(--radius-sm);
  background-color: var(--text-primary);
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  transition: background-color var(--dur-fast) var(--ease), transform var(--dur-fast) var(--ease);
}

.mr-signup-btn:hover {
  background-color: #362f27;
  color: #ffffff;
}

.mr-signup-btn:active {
  transform: scale(0.98);
}

.mr-btn-quiet {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 14px;
  border-radius: var(--radius-sm);
  background-color: var(--surface-raised);
  border: 1px solid var(--hairline-strong);
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease), transform var(--dur-fast) var(--ease);
}

.mr-btn-quiet:hover {
  background-color: #e4ddd0;
}

.mr-btn-quiet:active {
  transform: scale(0.98);
}

.mr-mobile-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--hairline-strong);
  background-color: var(--surface);
  color: var(--text-primary);
  font-size: 18px;
}

@media (max-width: 991.98px) {
  .mr-nav-links {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    padding: 12px 16px 16px;
    background-color: var(--surface);
    border-bottom: 1px solid var(--hairline);
    box-shadow: var(--shadow-float);
  }

  .mr-nav-links.is-open {
    display: flex;
  }

  .mr-nav-link {
    width: 100%;
    padding: 8px 4px;
  }
}
</style>
