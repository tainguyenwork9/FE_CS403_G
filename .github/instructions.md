Plaintext
# Quy tắc code Frontend (FE_CS403_G)

Mọi trang giao diện trong dự án (cả sửa code cũ lẫn viết chức năng mới) BẮT BUỘC tuân thủ chính xác quy chuẩn dưới đây.

## 1. Công nghệ & Nguyên tắc chung
- Công nghệ: Vue 3 (BẮT BUỘC dùng Options API: `export default { data(), created(), computed(), methods() }`), Vue Router, Axios, Bootstrap 5.
- KHÔNG dùng Composition API (`<script setup>`).
- Bám sát cấu trúc JSON trả về (`{ status, message, data }`) trong `BE_CS403_G/docs/api-contract.md`.
- Giao diện & UX: Sử dụng class Bootstrap 5, thiết kế gọn gàng, hạn chế CSS tự viết (để `<style></style>` gọn hoặc trống). Luôn có trạng thái `loading` (spinner hoặc disable nút khi đang submit) và hiển thị thông báo thành công/lỗi rõ ràng khi gọi API.

## 2. Cấu trúc thư mục & Quy ước đặt tên
- Mỗi chức năng đặt trong 1 thư mục `PascalCase` (ví dụ: `Xe`, `DatXe`, `HoSo`, `ThongKe`), file chính bên trong là `index.vue`.
- Đường dẫn Route dùng `kebab-case` (ví dụ: `/admin/quan-ly-xe`, `/admin/duyet-ho-so`).
- Đặt tên biến trong `data()`:
  - Danh sách: `listXxx` hoặc `list_xxx` (ví dụ: `listXe`, `list_booking`).
  - Đối tượng thao tác CRUD: `them_xxx`, `edit_xxx`, `xoa_xxx`.
- Đặt tên hàm trong `methods`:
  - Tải danh sách: `getXxx()`
  - Thêm mới: `themXxx()` hoặc `addXxx()`
  - Cập nhật: `editXxx()` hoặc `updateXxx()`
  - Xóa: `xoaXxx()` hoặc `deleteXxx()`
  - Đổi trạng thái: `changeStatus(item)`

## 3. Cách tổ chức 1 trang CRUD
- Viết chung Danh sách, Form thêm mới (đặt trực tiếp trên trang hoặc trong modal), Modal sửa, Modal xóa, `<script>` và `<style>` trong CÙNG 1 file `.vue`.
- KHÔNG tách component con cho Modal hay Form CRUD.
- Thứ tự block trong `<script>`:
  1. `import axios from 'axios';`
  2. `data()`
  3. `created()` (ưu tiên `created()`, chỉ dùng `mounted()` khi cần thao tác DOM)
  4. `computed()` (nếu có)
  5. `methods()`
- Cách dùng Modal Bootstrap 5:
  - Mở modal bằng thuộc tính HTML: `data-bs-toggle="modal"` và `data-bs-target="#editModal"`.
  - Đóng modal bằng: `data-bs-dismiss="modal"`.
  - Đổ dữ liệu dòng đang chọn vào modal bằng: `v-on:click="Object.assign(edit_xxx, value)"` hoặc `v-on:click="Object.assign(xoa_xxx, value)"`.
- Bố cục giao diện chuẩn: dùng `row` + `card` (`card-header`, `card-body`, `card-footer`), bảng dữ liệu bọc trong `table-responsive` với class `table table-bordered table-striped table-hover align-middle`.

## 4. Cách gọi API & Xử lý Response
- KHÔNG tạo thư mục `services/`, KHÔNG tách `axios.create()` hay interceptor rườm rà. Import `axios` trực tiếp và gọi ngay trong `methods`.
- BẮT BUỘC dùng Promise `.then().catch()`, KHÔNG dùng `async/await`.
- Gọi trực tiếp URL Backend (`http://127.0.0.1:8000/api/...`) kèm header token từ `localStorage`:
  ```js
  headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}` // Giữ đúng key token hiện tại của dự án
  }
Kiểm tra kết quả trả về bằng if (response.data.status == 1):

Thành công: gọi lại hàm tải danh sách this.getXxx(), reset object them_xxx, hiện thông báo thành công (this.$toast.success(...) hoặc thư viện toast sẵn có).

Thất bại hoặc vào .catch(error): đọc lỗi từ error.response.data.errors (nếu có) hoặc response.data.message để hiện thông báo lỗi rõ ràng.

5. Quy ước tên trường dữ liệu từ Backend (KHÔNG TỰ ĐỔI TÊN FIELD)
Tài khoản & Hồ sơ: maTaiKhoan, tenDangNhap, vaiTro (khach_hang, nhan_vien, admin), hoTen, soDienThoai, soCCCD, soGPLX, trangThai.

Xe (vehicle / xes): maXe, tenXe, hangXe, bienSo, mauSac, namSanXuat, giaThue (VNĐ/ngày), loaiXe, tinhTrang (san_sang, dang_thue, bao_tri), hinhAnh.

Đơn đặt xe (Booking):

Định danh & liên kết: id, booking_id, user_id, car_id, vehicle (object thông tin xe).

Thời gian & tiền: start_date, end_date, options, total_amount, transfer_code (ví dụ THUEXE_1), expires_at, remaining_seconds.

Trạng thái (status): PENDING_PAYMENT, PAID, CONFIRMED, IN_PROGRESS, COMPLETED, CANCELLED, EXPIRED, PAYMENT_MISMATCH, is_paid (boolean).

Thông tin QR (payment_info): bank_code, account_number, account_name, amount, description, qr_url.

6. Code mẫu chuẩn (Bắt buộc bám sát phong cách này)
    <!-- 2. Danh Sách -->
    <div class="col-lg-8">
        <div class="card border-top border-0 border-4 border-primary mt-2 shadow-sm">
            <div class="card-header">
                <h5 class="card-title">Danh Sách</h5>
            </div>
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table table-bordered table-striped table-hover align-middle">
                        <thead class="text-center text-nowrap table-light">
                            <tr>
                                <th>STT</th>
                                <th>Tên</th>
                                <th>Tình trạng</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            <template v-for="(value, index) in listItem" :key="index">
                                <tr class="text-center">
                                    <td>{{ index + 1 }}</td>
                                    <td class="text-start">{{ value.ten }}</td>
                                    <td>
                                        <button v-on:click="changeStatus(value)" v-if="value.tinh_trang == 1"
                                            class="btn btn-success btn-sm w-100 shadow-sm">Đang hoạt động</button>
                                        <button v-on:click="changeStatus(value)" v-else
                                            class="btn btn-secondary btn-sm w-100 shadow-sm">Ngừng hoạt động</button>
                                    </td>
                                    <td>
                                        <button v-on:click="Object.assign(edit_item, value)"
                                            class="btn btn-warning btn-sm me-1 shadow-sm" data-bs-toggle="modal"
                                            data-bs-target="#editModal">
                                            <i class="fa fa-edit"></i>
                                        </button>
                                        <button v-on:click="Object.assign(xoa_item, value)"
                                            class="btn btn-danger btn-sm shadow-sm" data-bs-toggle="modal"
                                            data-bs-target="#deleteModal">
                                            <i class="fa fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            </template>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Modal Cập Nhật -->
<div class="modal fade" id="editModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Cập nhật</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
                <form>
                    <div class="mb-3">
                        <label class="form-label fw-bold">Tên</label>
                        <input v-model="edit_item.ten" type="text" class="form-control">
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Hủy</button>
                        <button v-on:click="editItem()" :disabled="isLoading" type="button" class="btn btn-primary px-4 shadow-sm" data-bs-dismiss="modal">Cập Nhật</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>

<!-- Modal Xóa -->
<div class="modal fade" id="deleteModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header bg-danger text-white">
                <h5 class="modal-title text-white">Xóa</h5>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body text-center py-4">
                <i class="fa fa-exclamation-triangle text-warning mb-3" style="font-size: 3rem;"></i>
                <h5 class="fw-bold fs-5">Bạn có chắc chắn muốn xóa mục này?</h5>
                <p class="text-muted small">Hành động này không thể hoàn tác.</p>
            </div>
            <div class="modal-footer justify-content-center">
                <button type="button" class="btn btn-secondary px-4 shadow-sm" data-bs-dismiss="modal">Hủy</button>
                <button v-on:click="xoaItem()" :disabled="isLoading" type="button" class="btn btn-danger px-4 shadow-sm" data-bs-dismiss="modal">Xác Nhận Xóa</button>
            </div>
        </div>
    </div>
</div>