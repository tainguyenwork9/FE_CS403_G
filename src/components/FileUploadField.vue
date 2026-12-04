<template>
  <div>
    <label :for="id" class="form-label">{{ label }}</label>
    <label :for="id" class="mr-upload-box d-flex flex-column align-items-center justify-content-center text-center">
      <img v-if="preview" :src="preview" :alt="`Xem trước ${label}`" class="mr-upload-preview mb-2" />
      <i v-else class="bi bi-upload mr-upload-icon mb-2" aria-hidden="true"></i>
      <span class="mr-upload-title">{{ preview ? 'Thay ảnh khác' : 'Chọn ảnh tải lên' }}</span>
      <span class="mr-upload-hint mt-1">JPG hoặc PNG</span>
    </label>
    <input :id="id" class="visually-hidden" type="file" accept="image/jpeg,image/png" @change="$emit('change', $event)" />
  </div>
</template>

<script setup>
defineProps({
  id: {
    type: String,
    required: true
  },
  label: {
    type: String,
    required: true
  },
  preview: {
    type: String,
    default: ''
  }
})

defineEmits(['change'])
</script>

<style scoped>
.mr-upload-box {
  min-height: 136px;
  padding: 16px;
  border: 1px dashed var(--hairline-strong);
  border-radius: var(--radius-sm);
  background-color: var(--surface-subtle);
  cursor: pointer;
  transition: border-color var(--dur-fast) var(--ease), background-color var(--dur-fast) var(--ease);
}

.mr-upload-box:hover {
  border-color: var(--accent);
  background-color: var(--accent-soft);
}

.mr-upload-icon {
  font-size: 18px;
  color: var(--text-muted);
}

.mr-upload-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
}

.mr-upload-hint {
  font-size: 12px;
  color: var(--text-muted);
}

.mr-upload-preview {
  width: 100%;
  height: 80px;
  object-fit: cover;
  border-radius: var(--radius-xs);
}
</style>
