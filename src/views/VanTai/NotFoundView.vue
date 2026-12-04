<template>
  <div class="container py-5 mr-enter">
    <div class="card p-5 mx-auto text-center" style="max-width: 480px;">
      <p class="mr-mono text-secondary mb-2" style="font-size: 13px;">404</p>
      <h1 class="h3 mb-2">Không tìm thấy trang</h1>
      <p class="text-secondary small mb-4">
        Đường dẫn bạn yêu cầu không tồn tại hoặc đã được chuyển vị trí.
      </p>
      <div>
        <router-link to="/" class="btn btn-primary">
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
