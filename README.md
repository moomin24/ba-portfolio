# Minh Nguyễn — BA Portfolio

Website tĩnh bằng HTML và CSS, không cần cài thư viện hay trả phí để chạy. Mở index.html để xem trên máy. Trang sử dụng đường dẫn tương đối nên chạy được cả trên GitHub Pages.

## Nội dung

- index.html: trang chủ, giới thiệu và dự án nổi bật.
- moc-an.html: case BA cá nhân Mộc An, có sơ đồ AS-IS/TO-BE và ví dụ UAT.
- innocent.html: nghiên cứu Innocent Drinks từ nguồn công khai.
- style.css: màu sắc, bố cục và giao diện điện thoại.
- assets/: hình và sơ đồ. Không xóa thư mục này.
- .nojekyll: giúp GitHub Pages phục vụ trực tiếp các file tĩnh.

## Đưa lên GitHub Pages

1. Đăng nhập GitHub. Tạo repository mới, ví dụ tên ba-portfolio. Chọn Public nếu dùng GitHub Free và muốn dùng Pages miễn phí.
2. Tải toàn bộ NỘI DUNG thư mục này lên gốc repository bằng Add file > Upload files, giữ nguyên thư mục assets. Commit lên nhánh main.
3. Vào Settings > Pages > Build and deployment. Ở Source chọn Deploy from a branch, chọn main và / (root), rồi Save.
4. Chờ GitHub triển khai. Trang Settings > Pages sẽ hiển thị địa chỉ website. Với repo ba-portfolio, địa chỉ thường có dạng https://USERNAME.github.io/ba-portfolio/.
5. Mở link bằng cửa sổ ẩn danh để kiểm tra. Dùng link đó trong CV hoặc LinkedIn.

## Cập nhật

Danh sách dự án nằm trong `projects.json`. Để thêm một thẻ, tải ảnh vào `assets/`, rồi sao chép một mục trong mảng JSON và đổi `title`, `cover`, `url`, `linkLabel`. Có thể bỏ `url` nếu dự án chưa có trang để mở. Thêm `"status": "In progress"` cho dự án đang làm. Lưới tự xuống hàng. `preview` là ảnh bìa báo cáo dùng cho hiệu ứng rê chuột; trường này không bắt buộc.

Giữ dấu phẩy giữa các mục JSON. Sau khi commit, GitHub Pages tự triển khai. Nếu mở index.html trực tiếp không qua máy chủ, trang dùng các thẻ HTML dự phòng.

Trước khi công khai tài liệu bổ sung, kiểm tra quyền chia sẻ. Bản này không liên kết tới tài liệu Google Docs riêng tư và không chứa kết quả triển khai giả. Có thể thêm CV hoặc email liên hệ khi đã sẵn sàng công khai.
