<template>
  <div class="container py-5 text-center">
    <div class="card border-0 shadow-sm rounded-4 p-5 mx-auto" style="max-width: 540px;">
      <h1 class="display-1 fw-bold text-primary mb-2">404</h1>
      <h2 class="h4 fw-bold mb-3">Trang không tồn tại</h2>
      <p class="text-secondary mb-4">
        Trang bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển.
      </p>
      <div>
        <router-link to="/" class="btn btn-primary px-4 fw-semibold shadow-sm">
          Về trang chủ
        </router-link>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {}
  }
}
</script>

<style></style>
