<template>
  <article class="mr-vehicle-card h-100 d-flex flex-column">
    <div class="mr-vehicle-media" :style="{ height: imageHeight }">
      <img :src="xe.hinhAnh" :alt="xe.tenXe" class="mr-vehicle-img" />
    </div>

    <div class="mr-vehicle-body d-flex flex-column flex-grow-1">
      <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
        <span class="mr-plate">{{ xe.bienSo }}</span>
        <span class="mr-status" :class="statusClass">{{ statusLabel }}</span>
      </div>

      <h3 class="mr-vehicle-title mb-1">{{ xe.tenXe }}</h3>
      <p class="mr-vehicle-sub mb-3">{{ xe.hangXe }} · {{ xe.loaiXe }} · {{ xe.mauSac }} · {{ xe.namSanXuat }}</p>

      <div class="mr-vehicle-meta d-flex justify-content-between align-items-center py-2 mb-3">
        <span class="mr-mono text-secondary" style="font-size: 12px;">{{ xe.maXe }}</span>
        <span class="mr-rating">
          <template v-if="xe.review_count > 0">
            <i class="bi bi-star-fill mr-star-icon" aria-hidden="true"></i>
            <span class="mr-mono text-dark">{{ Number(xe.average_rating || 0).toFixed(1) }}</span>
            <span class="text-secondary"> ({{ xe.review_count }})</span>
          </template>
          <span v-else class="text-secondary">Chưa có đánh giá</span>
        </span>
      </div>

      <div class="d-flex justify-content-between align-items-end gap-3 mt-auto">
        <div>
          <span class="d-block text-secondary" style="font-size: 12px;">Giá thuê mỗi ngày</span>
          <strong class="mr-vehicle-price">{{ dinhDangTien(xe.giaThue) }}đ</strong>
        </div>
        <button type="button" class="btn btn-outline-secondary btn-sm" @click="$emit('chon-xe', xe)">
          Xem xe
        </button>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  xe: {
    type: Object,
    required: true
  },
  imageHeight: {
    type: String,
    default: '216px'
  }
})

defineEmits(['chon-xe'])

const statusLabel = computed(() => {
  const raw = String(props.xe?.tinhTrang || '').trim().toLowerCase()
  if (raw === 'san_sang' || raw === 'sẵn sàng') return 'Sẵn sàng'
  if (raw === 'dang_thue') return 'Đang thuê'
  if (raw === 'bao_tri') return 'Bảo trì'
  return props.xe?.tinhTrang || 'Sẵn sàng'
})

const statusClass = computed(() => {
  const raw = String(props.xe?.tinhTrang || '').trim().toLowerCase()
  if (raw === 'san_sang' || raw === 'sẵn sàng') return 'mr-status--ok'
  if (raw === 'dang_thue') return 'mr-status--live'
  return 'mr-status--warn'
})

function dinhDangTien(giaThue) {
  return new Intl.NumberFormat('vi-VN').format(giaThue || 0)
}
</script>

<style scoped>
.mr-vehicle-card {
  background-color: var(--surface);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-md);
  overflow: hidden;
  transition: border-color var(--dur-fast) var(--ease);
}

.mr-vehicle-card:hover {
  border-color: var(--hairline-strong);
}

.mr-vehicle-media {
  width: 100%;
  background-color: var(--surface-subtle);
  border-bottom: 1px solid var(--hairline);
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mr-vehicle-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.mr-vehicle-body {
  padding: 20px;
}

.mr-vehicle-title {
  font-size: 17px;
  font-weight: 500;
  line-height: 1.3;
  color: var(--text-primary);
}

.mr-vehicle-sub {
  font-size: 13px;
  color: var(--text-secondary);
}

.mr-vehicle-meta {
  border-top: 1px solid var(--hairline);
  border-bottom: 1px solid var(--hairline);
  font-size: 12px;
}

.mr-rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
}

.mr-star-icon {
  color: var(--accent);
  font-size: 12px;
}

.mr-vehicle-price {
  font-size: 18px;
  font-weight: 600 !important;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}
</style>
