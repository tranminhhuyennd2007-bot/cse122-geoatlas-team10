# Đề cương dự án — GeoAtlas: Robinson và bài học địa lý Việt Nam

> Học phần **CSE122 – Phát triển ứng dụng web cơ bản** · Bài tập lớn nhóm (BTL-10)
> Sinh viên thực hiện: **Trần Minh Huyền** — MSV `2551271165`
> Demo tham chiếu: <https://canva.link/2g2q4vyal3vdexc>

---

## 01. Lĩnh vực & tóm tắt sản phẩm

- **Lĩnh vực**: Giáo dục — hỗ trợ dạy và học môn **Địa lý** (trọng tâm: địa lý Việt Nam, 9 vùng đất).
- **Sản phẩm**: **GeoAtlas** — website nhiều trang, nhiều vai trò, đưa người học vào một “hành trình khám phá” cùng bạn đồng hành **Robinson** (lấy cảm hứng từ Robinson & Friday): mỗi vùng đất là một chặng có bản đồ tương tác, lớp chồng kiến thức, bài học, quiz có hình và bài tập được giáo viên giao – chấm – nhận xét.
- **Một câu mô tả**: *“GeoAtlas biến bài học địa lý Việt Nam thành bản đồ hành trình: học sinh khám phá – so sánh – luyện tập – nộp bài; giáo viên tự thiết kế bản đồ, lớp chồng, bài học và giao bài; quản trị viên quản lý người dùng và cấu hình toàn hệ thống.”*
- **Điểm khác biệt**: không chỉ là trang xem bản đồ — bản đồ, lớp chồng, bài học, quiz, bài tập và thông báo được **kết nối bằng dữ liệu**: giáo viên/Admin cấu hình → học sinh thấy thay đổi ngay; học sinh học/quiz/tìm địa danh → mở khóa vùng → tiến độ hiển thị trên dashboard giáo viên và thông báo.

---

## 02. Ngữ cảnh & phát biểu vấn đề

### Ngữ cảnh
Chương trình Địa lý phổ thông yêu cầu học sinh nắm được vị trí, đặc điểm tự nhiên, khí hậu, dân cư và kinh tế của các vùng. Cách dạy truyền thống (bản đồ giấy, ảnh tĩnh, câu hỏi giấy) gặp khó khăn khi học sinh phải liên hệ nhiều lớp thông tin trên cùng một lãnh thổ và khi giáo viên muốn cập nhật học liệu.

### Vấn đề
| Mã | Vấn đề | Hệ quả |
|---|---|---|
| **P1** | Bản đồ và kiến thức vùng bị tách rời nhau (bản đồ một nơi, bài đọc một nơi, bài tập một nơi) | Học sinh ghi nhớ máy móc, khó liên hệ vị trí – đặc điểm |
| **P2** | Khó **chồng nhiều lớp thông tin** (địa hình, khí hậu, dân cư, kinh tế) để thấy tương quan giữa các yếu tố | Học sinh không tự rút ra được mối quan hệ nhân quả |
| **P3** | Thiếu công cụ luyện tập có phản hồi tức thì, có hình ảnh và lời giải thích | Học sinh sai mà không hiểu vì sao; giáo viên không nắm được mức độ nắm bài |
| **P4** | Giáo viên không chủ động được học liệu số (vùng, địa danh, lớp chồng, bài học, bài tập, chấm bài) mà không cần lập trình; quản trị viên thiếu nơi quản lý người dùng và cấu hình chung | Phụ thuộc công cụ ngoài, dữ liệu phân tán, không kiểm soát được hiển thị và quyền truy cập |

---

## 03. Mục tiêu

| Mã | Mục tiêu | Cách đo / minh chứng trong sản phẩm |
|---|---|---|
| **O1** | Học sinh khám phá 9 vùng đất trên **bản đồ tương tác** có ghim địa danh, chọn vùng và theo dõi tiến độ mở khóa | `student-map.html` + `js/modules/map-core.js`, geojson 34 tỉnh/thành ánh xạ 9 vùng |
| **O2** | Học sinh **chồng nhiều lớp thông tin** và so sánh nhanh giữa các vùng | `student-layers.html`, 4 lớp chồng (Địa hình, Khí hậu, Dân cư, Kinh tế) × 9 vùng = 36 dòng dữ liệu |
| **O3** | Học sinh **luyện quiz có hình ảnh và giải thích ngay sau mỗi câu**, lưu kết quả và lịch sử | `student-quiz.html`, 36 câu hỏi (trắc nghiệm, đúng/sai, nhìn hình đoán vùng) + bài trộn 10 câu |
| **O4** | Học sinh **nộp bài – nhận điểm – nhận xét – nộp lại**; giáo viên **giao bài – chấm – trả bài** trong một luồng thống nhất có thông báo | `student-submission.html`, `teacher-assignment.html` |
| **O5** | Giáo viên **tự quản lý học liệu** (vùng, địa danh, lớp chồng, bài học) trên giao diện, không cần lập trình | `teacher-region-manage.html`, `teacher-map-build.html`, `teacher-lesson-build.html` |
| **O6** | Học sinh có **bạn đồng hành Robinson** nhắc nhở, gợi ý theo ngữ cảnh (định hướng học tập, không phải AI) | `GeoApp.Buddy` trên các trang có `data-buddy` |
| **O7** | Quản trị viên **quản lý tài khoản** (duyệt giáo viên, khóa/mở, phân vai trò) và **cấu hình hệ thống** có hiệu lực ngay với người học | `admin-dashboard.html`, `admin-user-management.html`, `admin-config.html` |

> Ghi chú: đề có phần mở rộng tùy chọn về AI (AI-1..AI-3). Sản phẩm hiện **chưa triển khai** các tính năng AI; phần “thông minh” chỉ ở mức luật/JSON (gợi ý của Robinson, giải thích quiz có sẵn, thống kê). O6 vì vậy được hiểu là bạn đồng hành theo ngữ cảnh, không phải mô hình AI.

---

## 04. Người dùng & vai trò

| Vai trò | Đặc điểm | Nhu cầu chính | Màn hình |
|---|---|---|---|
| **Khách** | Chưa có tài khoản, đang tìm hiểu khóa học | Xem giới thiệu, trải nghiệm bản đồ mẫu, đăng ký / đăng nhập / khôi phục mật khẩu | `index`, `visitor-preview`, `register`, `login`, `forgot-password` |
| **Học sinh** | Lớp 12A1/12A2…, học trên máy tính hoặc điện thoại | Khám phá vùng đất, so sánh lớp chồng, luyện quiz, nộp bài, xem tiến độ và thông báo | `student-*` (5), dùng chung: `profile`, `settings`, `notifications` |
| **Giáo viên** | Dạy Địa lý, cần tự cập nhật học liệu | Quản lý vùng & địa danh, thiết kế lớp chồng, soạn/đăng bài, giao & chấm bài | `teacher-*` (5), dùng chung |
| **Quản trị viên** | Phòng Đào tạo, quản trị hệ thống | Duyệt giáo viên, quản lý tài khoản, cấu hình khóa học & hiển thị | `admin-*` (3), dùng chung |

**Phân quyền**: mỗi trang khai báo `body[data-roles]`; `GeoApp.start` kiểm tra phiên đăng nhập (`localStorage: geoatlas_session`) và điều hướng: chưa đăng nhập → `login.html?next=…`; sai vai trò → `403.html?from=…`; tài khoản bị khóa bị buộc đăng xuất.

---

## 05. Hành trình người dùng (user flow)

### Khách
`index.html` (xem khóa học, danh sách vùng) → `visitor-preview.html` (thử bản đồ) → `register.html` (chọn vai trò, điền thông tin) →
- Học sinh: tự động đăng nhập và chuyển tới `student-dashboard.html`.
- Giáo viên: trạng thái **Chờ duyệt** → thông báo tới Admin → khi Admin duyệt mới đăng nhập được → `teacher-dashboard.html`.
- Quên mật khẩu: `forgot-password.html` (email → OTP mô phỏng → mật khẩu mới) → `login.html`.

### Học sinh
`student-dashboard.html` (tiến độ, bài gần hạn) → `student-map.html` (chọn vùng → dùng công cụ Robinson để mở khóa vùng → khám phá địa danh nhận vật phẩm → đọc bài học gắn bản đồ) → `student-layers.html` (bật/chồng nhiều lớp, so sánh 9 vùng) → `student-quiz.html` (4 câu/vùng hoặc bài trộn 10 câu, nhận giải thích ngay) → `student-submission.html` (nộp bài bằng nội dung trả lời, xem điểm/nhận xét, nộp lại nếu bị trả) → `notifications.html` (đọc thông báo) → `profile.html` / `settings.html` (cá nhân hóa).

### Giáo viên
`teacher-dashboard.html` (lớp, bài chờ chấm) →
1. `teacher-region-manage.html`: thêm/sửa vùng, địa danh (hoặc lưu trữ).
2. `teacher-map-build.html`: chọn lớp chồng, bảng màu, nhãn bậc, nhập mức cho 9 vùng → học sinh thấy ngay trên bản đồ.
3. `teacher-lesson-build.html`: soạn nháp → đăng bài (gắn vùng, lớp chồng, địa danh) → thông báo.
4. `teacher-assignment.html`: giao bài (hạn nộp, thang điểm) → chấm điểm, nhận xét hoặc trả bài yêu cầu làm lại → thông báo cho học sinh.

### Quản trị viên
`admin-dashboard.html` (thống kê, duyệt giáo viên chờ) → `admin-user-management.html` (tabs vai trò/trạng thái, tìm kiếm, thêm tài khoản, sửa, khóa/mở, xóa) → `admin-config.html` (thông tin khóa học, bật/tắt đăng ký, ẩn/hiện vùng, bật/tắt lớp chồng) → kiểm tra hiệu lực trên giao diện Khách (trang Đăng ký báo tạm đóng) và Học sinh (vùng/lớp chồng biến mất).

---

## 06. Phạm vi MVP

### Trong phạm vi
- 23 màn hình đúng tên tệp & vai trò; điều hướng, phân quyền, 403/404.
- Mock API đầy đủ (14 entity), dữ liệu mẫu phong phú, đặt lại được.
- 4 cách truyền đạt kiến thức (mục 11 của đề) + giao/chấm bài + thông báo + hồ sơ/cài đặt.
- Giao diện tiếng Việt, responsive (máy tính / tablet / điện thoại), theme tối & sáng, hiệu ứng chuyển động nhẹ, trạng thái tải/rỗng/lỗi.
- Tài liệu: README, đề cương, kiểm kê màn hình, phân công, báo cáo AI, `db.json`, link thiết kế.

### Ngoài phạm vi (chưa làm)
- Backend thật, xác thực bảo mật, gửi email/OTP thật.
- Tính năng AI (gợi ý lộ trình thông minh, chấm bài tự động…).
- Tải ảnh/tệp lên thật (bài nộp là nội dung văn bản; địa danh dùng ảnh có sẵn trong `assets/images/zones`).
- Đồng bộ nhiều người dùng theo thời gian thực; xuất báo cáo PDF/Excel.
- Ứng dụng di động riêng.

---

## 07. Bốn cách truyền đạt kiến thức (mục 11 của đề)

| Cách truyền đạt | Hiện thực trong GeoAtlas | Màn hình liên quan |
|---|---|---|
| **1. Bản đồ tương tác** | Leaflet + geojson 34 tỉnh/thành tô theo 9 vùng; chọn vùng, ghim địa danh, popup; đổi chế độ tô màu; tiến độ mở khóa vùng | `student-map.html`, `visitor-preview.html`, `teacher-map-build.html` |
| **2. Lớp chồng khí hậu/địa hình/dân cư/kinh tế** | 4 lớp chồng có bảng màu, nhãn bậc; bật/tắt và xem nhiều lớp cùng lúc; bảng so sánh 9 vùng; Admin có thể tắt lớp | `student-layers.html`, `student-map.html`, `teacher-map-build.html`, `admin-config.html` |
| **3. Quiz ôn tập có hình & giải thích** | 36 câu (4 câu/vùng) đủ dạng trắc nghiệm, đúng/sai, nhìn hình đoán vùng; giải thích ngay sau mỗi câu; xem lại toàn bài; lịch sử & điểm cao nhất | `student-quiz.html`, `teacher-dashboard.html` (thống kê) |
| **4. Bài học gắn bản đồ** | 10 bài học (9 bài theo vùng + 1 tổng hợp), mỗi bài gắn vùng, lớp chồng và địa danh; hoàn thành bài góp phần mở khóa vùng | `student-map.html`, `teacher-lesson-build.html` |

Bổ sung: **giao – chấm – phản hồi** (`teacher-assignment.html`, `student-submission.html`) và **thông báo** (`notifications.html`) khép kín vòng học – kiểm tra – phản hồi.

---

## 08. Dữ liệu giả lập (mock data)

- Nguồn: `assets/data/seed.js` (`window.GEO_SEED`, version 4) → `js/api.js` gieo vào `localStorage['geoatlas_db_v1']` lần đầu; khi đổi version sẽ gieo lại.
- 14 entity: `users` (14), `regions` (9), `places` (16), `mapLayers` (4), `layerData` (36), `lessons` (10), `quizQuestions` (36), `quizResults` (29), `assignments` (6), `submissions` (12), `progress` (77), `notifications` (8), `auditLogs` (12), `settings`.
- Ảnh chụp JSON: `db.json` (thư mục gốc).
- Mọi thao tác đi qua `GeoDB` (async, có độ trễ 50–240 ms) để giao diện thể hiện trạng thái đang tải, rỗng, lỗi như hệ thống thật.
- Ghi nhật ký hoạt động (`auditLogs`) cho các hành động quản trị và thay đổi học liệu.

---

## 09. Điểm nhấn sáng tạo

1. **“Hành trình” thay vì “trang bài học”**: 9 vùng là 9 chặng; mỗi vùng có một “công cụ của Robinson” (gadget) để mở khóa, địa danh chứa vật phẩm, kèm bài học và quiz riêng.
2. **Robinson đồng hành**: nhân vật xuất hiện trên nhiều trang với gợi ý ngắn theo bối cảnh, tạo cảm giác phiêu lưu.
3. **Lớp chồng “sống”**: thay đổi của Admin/Giáo viên (bảng màu, bậc, tắt lớp, ẩn vùng) phản ánh ngay ở phía học sinh.
4. **Mô phỏng trung thực vòng đời tài khoản**: đăng ký giáo viên → chờ duyệt → duyệt/từ chối; khóa/mở khóa; quên mật khẩu OTP; quyền được bảo vệ (không tự khóa, còn admin cuối cùng).
5. **Cá nhân hóa & thẩm mỹ nhất quán**: theme tối/sáng, nền rừng núi động toàn trang, sân khấu rừng SVG động ở hero với Robinson giữa rừng thông và âm thanh núi rừng Web Audio (suối – gió rừng – chim hót), màu đại diện, chuyển động nhẹ, bố cục theo cảm hứng Canva demo (xanh rêu đậm, vàng cát, đỏ san hô, font Be Vietnam Pro).

---

## 10. Tiêu chí nghiệm thu

- [x] Đủ 23 tệp HTML đúng tên, đúng vai trò; điều hướng và phân quyền hoạt động (chưa đăng nhập → login; sai vai trò → 403).
- [x] Không có liên kết nội bộ bị gãy (đã kiểm tra toàn bộ `src`/`href` cục bộ); mỗi trang nạp đúng module.
- [x] CRUD hoạt động & bền qua tải lại trang (lưu localStorage): tài khoản, vùng, địa danh, lớp chồng, bài học, bài tập, bài nộp, thông báo, cấu hình.
- [x] Giáo viên cập nhật học liệu → học sinh thấy thay đổi; Admin ẩn vùng / tắt lớp / tắt đăng ký → có hiệu lực ngay.
- [x] Biểu mẫu có kiểm tra nhập liệu và thông báo lỗi rõ ràng; thao tác nguy hiểm có xác nhận.
- [x] Mọi trang có trạng thái tải; danh sách có trạng thái rỗng; không phát sinh lỗi console trong kiểm thử các luồng chính.
- [x] Giao diện responsive, theme tối & sáng, tiếng Việt xuyên suốt.
- [x] Đủ tài liệu: `README.md`, `docs/*`, `design/figma-link.txt`, `db.json`.
