<template>
  <footer class="mr-footer">
    <div class="container mr-footer-inner">
      <div class="d-flex align-items-center gap-2">
        <span class="mr-footer-brand">MotoRent</span>
        <span class="mr-footer-sep">·</span>
        <span class="mr-footer-note">Thuê xe máy tự lái, nhận trả minh bạch</span>
      </div>
      <div class="d-flex align-items-center gap-4">
        <router-link to="/tim-kiem-xe" class="mr-footer-link">Đội xe</router-link>
        <router-link to="/don-dat-xe" class="mr-footer-link">Đơn đặt xe</router-link>
        <span class="mr-footer-copy">&copy; {{ currentYear }} MotoRent</span>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'

const currentYear = computed(() => new Date().getFullYear())
</script>

<style scoped>
.mr-footer {
  border-top: 1px solid var(--hairline);
  background-color: var(--surface);
  padding: 24px 0;
  margin-top: auto;
  font-size: 13px;
  color: var(--text-muted);
}

.mr-footer-inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px 24px;
}

.mr-footer-brand {
  color: var(--text-primary);
  font-weight: 600;
}

.mr-footer-sep {
  color: var(--hairline-strong);
}

.mr-footer-link {
  color: var(--text-secondary);
  transition: color var(--dur-fast) var(--ease);
}

.mr-footer-link:hover {
  color: var(--text-primary);
}

.mr-footer-copy {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-muted);
}
</style>
