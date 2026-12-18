# Bảng kiểm kê màn hình — GeoAtlas

Tài liệu liệt kê **23 trang HTML** của hệ thống theo đúng tên tệp trong đề bài, vai trò được phép truy cập, chức năng chính, dữ liệu thao tác (CRUD) và các trạng thái giao diện đã xử lý (đang tải / rỗng / lỗi).

## 0. Quy ước chung

- **Tệp**: tên trang đặt tại thư mục gốc dự án; `data-page` trên `<body>` = tên tệp bỏ `.html`.
- **Phân quyền** qua `body[data-roles]` do `GeoApp.start` xử lý:

| `data-roles` | Ý nghĩa |
|---|---|
| (không có) | Công khai — mọi người xem được |
| `guest` | Chỉ khách chưa đăng nhập; đã đăng nhập → chuyển về trang chủ theo vai trò (`HOME_BY_ROLE`) |
| danh sách vai trò, ví dụ `student` hoặc `student,teacher,admin` | Chưa đăng nhập → `login.html?next=<trang>`; đăng nhập sai vai trò → `403.html?from=<trang>` |

- **Khung trang dùng chung** (chèn bởi `js/main.js`): header có logo, thanh điều hướng theo vai trò, nút bật/tắt âm thanh núi rừng, chuông thông báo kèm badge số chưa đọc, menu tài khoản (Hồ sơ, Cài đặt, Thông báo, không gian làm việc, Đăng xuất); footer với liên kết và `403.html`; bạn đồng hành **Robinson** ở các trang có `data-buddy`; **nền rừng núi động** `.fx-forest` (núi, sương, thông, đom đóm, tự đổi theo theme) phủ toàn trang, kể cả trang xác thực.
- **Trạng thái chung**: mọi danh sách đều có placeholder xoay (`Đang tải…`), trạng thái rỗng kèm biểu tượng + thông điệp + nút hành động khi phù hợp, và trạng thái lỗi khi gọi API thất bại; biểu mẫu có lỗi cạnh trường (`.field.invalid`) và toast sau khi lưu.

---

## 1. Nhóm Khách (3 màn hình)

| # | Tệp | Tiêu đề / Mục đích | Chức năng chính | Dữ liệu | Trạng thái |
|---|---|---|---|---|---|
| 1 | `index.html` | **GeoAtlas – Robinson và bài học địa lý Việt Nam** (Trang chủ) | Khối hero kính mờ + **sân khấu rừng SVG động** (Robinson đứng giữa rừng thông lúc bình minh, lửa trại, đom đóm, chim lượn, lá rơi) kèm nút **“Bật âm thanh núi rừng”**; giới thiệu khóa học (tên khóa, năm học, giới thiệu lấy từ `settings`), 9 vùng đất, 4 cách truyền đạt kiến thức, đội ngũ / vai trò, kêu gọi đăng ký & đăng nhập; điều hướng tới bản đồ xem trước | Đọc `settings`, `regions`; localStorage `geoatlas_sound` | Tải khóa học/vùng; ẩn nút đăng ký khi `allowRegistration=false`; nút hành động đổi theo trạng thái đăng nhập; bật/tắt âm thanh có phản hồi trên nút |
| 2 | `visitor-preview.html` | **Xem trước bản đồ Việt Nam** (Bản đồ mẫu công khai) | Xem bản đồ 9 vùng không cần đăng nhập: chọn vùng, xem mô tả, lớp chồng ở chế độ xem trước, giới hạn tính năng kèm lời mời đăng nhập | Đọc `regions`, `places`, `mapLayers`, `layerData` | Tải bản đồ; offline tiles; lời mời đăng ký/đăng nhập |
| 3 | `register.html` | **Tạo tài khoản GeoAtlas** | Đăng ký học sinh (kích hoạt ngay) hoặc giáo viên (chờ duyệt); chọn vai trò, họ tên, email, lớp/bộ môn, mật khẩu + thanh độ mạnh, xác nhận mật khẩu, đồng ý điều khoản; kiểm tra trùng email; màn hình hoàn tất; nếu `allowRegistration=false` hiện thông báo tạm đóng (`#reg-closed`) | Ghi `users`, `notifications` (báo admin khi có giáo viên chờ duyệt), `auditLogs` | Đang gửi; lỗi từng trường; trùng email; đóng đăng ký; hoàn tất |

## 2. Nhóm tài khoản dùng chung (2 màn hình công khai)

| # | Tệp | Tiêu đề / Mục đích | Chức năng chính | Dữ liệu | Trạng thái |
|---|---|---|---|---|---|
| 4 | `login.html` | **Đăng nhập** | Đăng nhập bằng email + mật khẩu; hiện/ẩn mật khẩu; ghi nhớ qua `session`; nút điền nhanh tài khoản demo; xử lý tài khoản bị khóa, chờ duyệt, sai mật khẩu; chuyển hướng theo `next` (chỉ chấp nhận trang hợp lệ) hoặc `HOME_BY_ROLE`; liên kết Quên mật khẩu / Đăng ký. Trang `guest`: đã đăng nhập sẽ được đưa về trang vai trò | Đọc/ghi `users` (không đổi), `auditLogs` (đăng nhập) | Đang xử lý; lỗi chung; lỗi từng trường; thông báo khóa/chờ duyệt |
| 5 | `forgot-password.html` | **Quên mật khẩu** | Luồng 3 bước: (1) nhập email → mô phỏng gửi mã; (2) nhập OTP 6 ô (tự chuyển ô, hỗ trợ dán, đếm ngược gửi lại, mã demo `123456`); (3) đặt mật khẩu mới + thanh độ mạnh | Cập nhật `users.password`, `auditLogs` | Đang gửi; email không tồn tại; OTP sai; đếm ngược; hoàn tất → về đăng nhập |

## 3. Nhóm Học sinh (5 màn hình, `data-roles="student"`)

| # | Tệp | Tiêu đề / Mục đích | Chức năng chính | Dữ liệu | Trạng thái |
|---|---|---|---|---|---|
| 6 | `student-dashboard.html` | **Chào em!** (Dashboard học sinh) | Lời chào theo giờ + tên, thống kê tiến độ (vùng đã mở khóa, địa danh đã tìm, điểm quiz trung bình, bài tập cần làm), lộ trình vùng đất (tiến độ từng vùng, nút học tiếp), bài tập gần hạn, thông báo mới, lối tắt tới bản đồ / quiz / bài nộp | Đọc `regions`, `places`, `lessons`, `quizResults`, `assignments`, `submissions`, `progress`, `notifications` | Skeleton thống kê; rỗng (chưa có bài tập / thông báo); lỗi |
| 7 | `student-map.html` | **Bản đồ hành trình** (Bản đồ tương tác) | Bản đồ Leaflet 34 tỉnh/thành tô màu theo 9 vùng; chọn vùng trên bản đồ hoặc danh sách; bộ chọn chế độ tô (Vùng miền / Địa hình / Khí hậu / Dân cư / Kinh tế — chỉ hiện lớp đang bật); ghim địa danh có popup + “đã tìm thấy”; danh sách bài học & địa danh của vùng; mở khóa vùng bằng “công cụ của Robinson” (gadget) gắn với vùng, khám phá địa danh để nhận vật phẩm; thanh tiến độ tổng số vùng đã mở khóa và địa danh đã tìm | Đọc `regions`, `places`, `lessons`, `mapLayers`, `layerData`, `progress`, `quizResults`; ghi `progress`, `auditLogs` | Đang tải bản đồ; lỗi geojson/tile (offline); vùng chưa mở khóa; lỗi |
| 8 | `student-layers.html` | **Lớp chồng bản đồ** | Bật/tắt từng lớp chồng (Địa hình, Khí hậu, Dân cư, Kinh tế) và xem nhiều lớp cùng lúc trên một bản đồ; bảng chú giải bậc màu + mô tả lớp; bảng số liệu so sánh 9 vùng theo lớp đang chọn; chỉ liệt kê lớp `active !== false` | Đọc `mapLayers`, `layerData`, `regions`, `progress` | Tải; rỗng nếu không có lớp nào bật; lỗi |
| 9 | `student-quiz.html` | **Phòng luyện quiz** | Chọn vùng để luyện (mỗi vùng 4 câu: trắc nghiệm, đúng/sai, nhìn ảnh/hình đoán vùng) hoặc “Trộn 9 vùng” 10 câu; hiển thị tiến độ câu, điểm tức thời; giải thích ngay sau mỗi câu; màn hình kết quả + xem lại từng câu; điểm cao nhất theo vùng; lịch sử làm bài; ghi kết quả vào DB | Đọc `quizQuestions`, `regions`, `quizResults`; ghi `quizResults` | Tải danh sách & lịch sử; rỗng (chưa làm bài nào / vùng chưa có câu hỏi); lỗi |
| 10 | `student-submission.html` | **Bài tập & bài nộp** | Danh sách bài tập theo trạng thái (cần làm / đã nộp / đã chấm / cần làm lại), lọc & tìm kiếm; chi tiết bài tập (mô tả, hạn nộp, thang điểm, yêu cầu); nộp bài bằng nội dung trả lời (có đếm ký tự, tối thiểu/tối đa); xem điểm, nhận xét của giáo viên; nộp lại khi bị yêu cầu làm lại; bài đã đóng thì không nộp được | Đọc `assignments`, `submissions`, `regions`; ghi `submissions`, `auditLogs` | Tải; rỗng; đã quá hạn/đã đóng; đang gửi; lỗi |

## 4. Nhóm Giáo viên (5 màn hình, `data-roles="teacher"`)

| # | Tệp | Tiêu đề / Mục đích | Chức năng chính | Dữ liệu | Trạng thái |
|---|---|---|---|---|---|
| 11 | `teacher-dashboard.html` | **Chào thầy cô!** (Dashboard giáo viên) | Thống kê lớp (số học sinh, vùng đang dạy, bài học đã đăng, bài nộp chờ chấm), tiến độ học sinh theo vùng, bài nộp chờ chấm gần đây, bài tập đang mở, lối tắt tới 4 công cụ soạn giảng | Đọc `users` (học sinh), `regions`, `places`, `lessons`, `assignments`, `submissions`, `progress`, `quizResults` | Skeleton; rỗng; lỗi |
| 12 | `teacher-region-manage.html` | **Vùng & địa danh** (CRUD vùng đất & địa danh) | Tabs Vùng đất / Địa danh; tìm kiếm không dấu, lọc theo trạng thái (hiển thị / ẩn / lưu trữ) và theo vùng; thêm/sửa vùng (tên, màu, mô tả, thứ tự, hiển thị, lưu trữ) và địa danh (tên, vùng, tọa độ, mô tả, ảnh, trạng thái xuất bản / nháp / lưu trữ); ẩn/hiện và lưu trữ/khôi phục vùng; xóa vĩnh viễn có xác nhận — vùng còn bài học/bài tập/câu quiz bị chặn xóa và được gợi ý lưu trữ; vùng mới được tạo kèm dòng dữ liệu cho các lớp chồng | CRUD `regions`, `places`; tạo `layerData` cho vùng mới; ghi `auditLogs` | Tải; rỗng; lỗi xác thực (trùng tên, thiếu trường, tọa độ ngoài Việt Nam); đang lưu; lỗi |
| 13 | `teacher-map-build.html` | **Thiết kế bản đồ & lớp chồng** | Chọn lớp chồng (Địa hình, Khí hậu, Dân cư, Kinh tế hoặc lớp tùy chỉnh); thêm/xóa lớp tùy chỉnh; xem trước bản đồ ngay bên cạnh; chỉnh tên/mô tả, bật/tắt lớp, bảng màu (4 bậc), nhãn bậc; nhập mức phân bậc cho từng vùng (9 vùng) và lưu; xem số dòng dữ liệu hiện có | CRUD `mapLayers`, `layerData`; ghi `auditLogs` | Tải; chưa chọn lớp; lỗi xác thực; đang lưu; xem trước cập nhật trực tiếp; lỗi |
| 14 | `teacher-lesson-build.html` | **Soạn & đăng bài học** | Danh sách bài học (bản nháp / đã đăng / lưu trữ) + tìm kiếm, lọc; trình soạn bài: tiêu đề, vùng, lớp chồng gắn kèm, địa danh gắn kèm, nội dung, thứ tự, trạng thái; lưu nháp, “Lưu & đăng ngay”, ẩn về nháp/lưu trữ, xóa có xác nhận | CRUD `lessons`; ghi `auditLogs` | Tải; rỗng; lỗi xác thực; đang lưu; xác nhận xóa; lỗi |
| 15 | `teacher-assignment.html` | **Giao bài & chấm bài** | Hai tab **Giao bài tập** và **Chấm bài & trả bài**; tạo & sửa bài tập (tiêu đề, vùng, mô tả, hạn nộp, thang điểm, trạng thái mở/đóng); xóa bài tập kèm bài nộp; xem danh sách bài nộp theo bài tập/trạng thái, tìm kiếm học sinh; chấm điểm + nhận xét; trả bài yêu cầu làm lại; thống kê số bài nộp & điểm trung bình; gửi thông báo cho từng học sinh khi giao bài mới, khi chấm điểm hoặc trả bài | CRUD `assignments`, `submissions`; tạo `notifications`; ghi `auditLogs` | Tải; rỗng (chưa có bài tập / bài nộp); lỗi xác thực (hạn nộp, điểm trong thang); đang lưu; xác nhận xóa; lỗi |

## 5. Nhóm Quản trị viên (3 màn hình, `data-roles="admin"`)

| # | Tệp | Tiêu đề / Mục đích | Chức năng chính | Dữ liệu | Trạng thái |
|---|---|---|---|---|---|
| 16 | `admin-dashboard.html` | **Dashboard quản trị** | Thống kê toàn hệ thống (người dùng theo vai trò, vùng, địa danh, bài học, bài nộp, lượt làm quiz); biểu đồ/thanh tỉ lệ; danh sách giáo viên **chờ duyệt** kèm nút Duyệt / Từ chối; hoạt động gần đây từ `auditLogs`; lối tắt tới Quản lý tài khoản & Cấu hình | Đọc tất cả entity chính; ghi `users` (duyệt/từ chối), `notifications`, `auditLogs` | Skeleton; rỗng (không có giáo viên chờ duyệt / chưa có hoạt động); lỗi |
| 17 | `admin-user-management.html` | **Quản lý tài khoản** | Bảng người dùng với tabs theo vai trò & trạng thái, tìm kiếm không dấu, lọc trạng thái; xem chi tiết; thêm tài khoản (mọi vai trò, đặt mật khẩu khởi tạo); sửa họ tên, email, vai trò, lớp/bộ môn, trạng thái (mật khẩu không đổi khi sửa); khóa / mở khóa; xóa tài khoản (có xác nhận, xóa lan dữ liệu liên quan); bảo vệ: không tự khóa/tự xóa, không để mất admin cuối cùng; gửi thông báo cho người dùng khi tạo tài khoản / đổi trạng thái / khóa; ghi nhật ký | CRUD `users`; `removeWhere`/cập nhật `progress`, `quizResults`, `submissions`, `notifications` khi xóa; tạo `notifications`; ghi `auditLogs` | Tải; rỗng theo bộ lọc; lỗi xác thực (trùng email, mật khẩu yếu); đang lưu; xác nhận khóa/xóa; lỗi |
| 18 | `admin-config.html` | **Cấu hình hệ thống** | (1) Thông tin khóa học: tên khóa, năm học, giới thiệu (đếm ký tự 20–600), bật/tắt **Cho phép đăng ký tài khoản mới**; lưu / khôi phục giá trị đã lưu. (2) Hiển thị vùng đất: bật/tắt từng vùng (vùng lưu trữ bị khóa công tắc), đếm “Hiển thị X / Y vùng”. (3) Lớp chồng bản đồ: bật/tắt từng lớp, hiện bảng màu/số bậc/số dòng dữ liệu. (4) Tóm tắt cấu hình đang áp dụng | Đọc/ghi `settings`; cập nhật `regions.visible`, `mapLayers.active`; ghi `auditLogs` | Tải; lỗi xác thực; đang lưu; toast + đồng bộ tóm tắt; lỗi |

## 6. Màn hình tài khoản dùng chung (3 màn hình, `data-roles="student,teacher,admin"`)

| # | Tệp | Tiêu đề / Mục đích | Chức năng chính | Dữ liệu | Trạng thái |
|---|---|---|---|---|---|
| 19 | `profile.html` | **Hồ sơ cá nhân** | Thẻ danh tính (avatar màu, họ tên, vai trò, email); thống kê theo vai trò; sửa họ tên, lớp/bộ môn (nhãn đổi theo vai trò), màu đại diện (10 màu); hoàn tác; đổi mật khẩu (mật khẩu hiện tại, mật khẩu mới + thanh độ mạnh, xác nhận); thông tin tài khoản (vai trò, trạng thái, ngày tạo, cập nhật gần nhất); đồng bộ header ngay sau khi lưu | Ghi `users`; đọc `progress`, `quizResults`, `submissions`, `regions`, `places` (thống kê); ghi `auditLogs` | Tải; lỗi xác thực từng trường; mật khẩu hiện tại sai; đang lưu; toast; lỗi |
| 20 | `settings.html` | **Cài đặt** | Giao diện Tối / Sáng (lưu `geoatlas_theme`); bật/tắt **âm thanh núi rừng** – suối, gió rừng, chim hót (đồng bộ nút trên header, lưu `geoatlas_sound`); 4 tùy chọn nhắc nhở trong ứng dụng (lưu `geoatlas_prefs`); thẻ tài khoản; **Vùng nguy hiểm**: đặt lại toàn bộ dữ liệu demo về dữ liệu mẫu (xác nhận, tự tải lại trang) | Đọc `users`; `GeoDB.reset()`; localStorage tùy chọn | Tải; lưu tức thời + toast; xác nhận trước khi đặt lại; đang xử lý; lỗi |
| 21 | `notifications.html` | **Trung tâm thông báo** | Danh sách thông báo (chung `userId:'*'` + cá nhân), sắp xếp chưa đọc trước rồi mới nhất; tabs Tất cả / Chưa đọc kèm số đếm; lọc theo loại (Thông tin, Thành công, Cảnh báo, Lỗi); nhấn thông báo để đánh dấu đã đọc và mở liên kết; “Đánh dấu tất cả đã đọc”; làm nổi thông báo khi mở bằng `?id=…`; đồng bộ badge chuông trên header | Đọc/ghi `notifications` (`readBy`) | Tải; rỗng “Em đã đọc hết thông báo!”; rỗng theo bộ lọc + nút xóa bộ lọc; rỗng hoàn toàn; lỗi |

## 7. Trang lỗi (2 màn hình, công khai)

| # | Tệp | Tiêu đề / Mục đích | Chức năng chính | Dữ liệu | Trạng thái |
|---|---|---|---|---|---|
| 22 | `403.html` | **403 — Em chưa có quyền vào trang này** | Giải thích lý do bị chặn; hiển thị tên trang bị chặn từ `?from=` (nếu hợp lệ); nếu đã đăng nhập: hiện tên/email/vai trò, nút về trang chủ theo vai trò, nút “Đăng xuất & đổi tài khoản”; nếu là khách: nút về trang chủ, đăng nhập, xem bản đồ mẫu | `GeoApp.session`, `HOME_BY_ROLE` | Có/không có `from`; khách/đã đăng nhập |
| 23 | `404.html` | **404 — Lạc bước giữa đại dương rồi!** | Trang không tồn tại; nút về trang chủ (theo vai trò nếu đã đăng nhập), xem bản đồ mẫu, về trang chủ GeoAtlas | `GeoApp.session` | Khách/đã đăng nhập |

---

## 8. Ma trận truy vết yêu cầu → màn hình

| Yêu cầu / tình huống | Màn hình đáp ứng |
|---|---|
| Khách xem giới thiệu khóa học, đăng ký tài khoản | `index.html`, `register.html` |
| Khách xem trước bản đồ khi chưa có tài khoản | `visitor-preview.html` |
| Đăng nhập, quên mật khẩu | `login.html`, `forgot-password.html` |
| Học sinh đi theo hành trình 9 vùng | `student-dashboard.html` → `student-map.html` |
| Học sinh so sánh các lớp chồng | `student-layers.html` |
| Học sinh luyện quiz có hình & giải thích | `student-quiz.html` |
| Học sinh nộp bài, xem điểm & nhận xét | `student-submission.html` |
| Giáo viên quản lý vùng & địa danh | `teacher-region-manage.html` |
| Giáo viên thiết kế bản đồ & lớp chồng | `teacher-map-build.html` |
| Giáo viên soạn & đăng bài học | `teacher-lesson-build.html` |
| Giáo viên giao bài & chấm bài | `teacher-assignment.html` |
| Quản trị viên duyệt giáo viên, xem thống kê | `admin-dashboard.html` |
| Quản trị viên quản lý người dùng | `admin-user-management.html` |
| Quản trị viên cấu hình khóa học, đăng ký, vùng, lớp chồng | `admin-config.html` |
| Người dùng tự quản lý tài khoản | `profile.html`, `settings.html`, `notifications.html` |
| Truy cập sai quyền / sai đường dẫn | `403.html`, `404.html` |
