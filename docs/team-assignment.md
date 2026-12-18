# Phân công nhóm, board công việc & quy trình phát hành — GeoAtlas

> **Ghi chú minh bạch**: sản phẩm trong thư mục này được **Trần Minh Huyền (MSV 2551271165)** hoàn thiện trọn gói trong một lượt làm việc với sự hỗ trợ của AI coding assistant (xem `docs/ai-usage-report.md`). Đề bài yêu cầu nhóm 3 thành viên, vì vậy tài liệu này giữ **cơ cấu 3 vị trí SV1 – SV2 – SV3** theo đúng đề để nhóm điền tên thành viên thật, phân công lại và đối chiếu khi nộp. Cột “Phụ trách” dưới đây là vai trò; các cột trạng thái phản ánh việc đã hoàn thành trong bản hiện tại.

---

## 1. Cơ cấu vai trò (3 thành viên)

| Vai trò | Thành viên | Phụ trách chính | Phụ trách chéo |
|---|---|---|---|
| **SV1** | *(điền tên)* | Nhóm màn hình **Khách** + **Học sinh**; hệ thống UI dùng chung & responsive | Kiểm thử luồng học sinh, rà soát giao diện các trang giáo viên |
| **SV2** | *(điền tên)* | Nhóm màn hình **Giáo viên**; tầng **JS/dữ liệu/mock API**; **review pull request** | Kiểm thử luồng giáo viên, rà soát mã nguồn & chất lượng dữ liệu |
| **SV3** | *(điền tên)* | Nhóm màn hình **Quản trị viên**; **tích hợp, điều hướng, dashboard**; nhất quán & **phát hành** | Kiểm thử tổng thể, tài liệu, đóng gói phát hành |

### Ma trận phân công theo màn hình

| Màn hình | SV1 | SV2 | SV3 |
|---|---|---|---|
| `index`, `visitor-preview`, `register`, `login`, `forgot-password` | **Chính** | | |
| `student-dashboard`, `student-map`, `student-layers`, `student-quiz`, `student-submission` | **Chính** | Hỗ trợ API bản đồ/quiz | |
| `teacher-dashboard`, `teacher-region-manage`, `teacher-map-build`, `teacher-lesson-build`, `teacher-assignment` | | **Chính** | |
| `admin-dashboard`, `admin-user-management`, `admin-config` | | Hỗ trợ API | **Chính** |
| `profile`, `settings`, `notifications`, `403`, `404` | **Chính** (UI) | **Chính** (API/JS) | Rà soát nhất quán |
| `js/main.js` (khung GeoApp, header/footer theo vai trò, phân quyền) | Đồng tác giả | **Chính** | Rà soát điều hướng |
| `js/api.js`, `assets/data/seed.js`, `db.json` | | **Chính** | |
| `js/modules/map-core.js` | **Chính** | Đồng tác giả | |
| `css/style.css`, `css/responsive.css` | **Chính** | | Rà soát nhất quán |
| README, docs, `design/figma-link.txt`, đóng gói phát hành | Rà soát | Rà soát | **Chính** |

---

## 2. Board công việc (Trello)

**Các cột**: `TỒN ĐỌNG` → `CẦN LÀM` → `ĐANG LÀM` → `CHỜ DUYỆT` → `HOÀN THÀNH`
**Nhãn gợi ý**: `khach`, `hocsinh`, `giaovien`, `admin`, `ui`, `api`, `docs`, `release`.
**Quy ước**: mỗi thẻ gắn mã `TASK-xx`; khi mở PR phải ghi mã task trong tiêu đề; thẻ chỉ sang `HOÀN THÀNH` sau khi PR được review và checklist DoD đã tick.

| Mã | Công việc | Tệp / khu vực | Phụ trách | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|
| TASK-01 | Khảo sát demo Canva, chốt phong cách & design token; dựng khung HTML/CSS dùng chung (header/footer theo vai trò, responsive) | `design/figma-link.txt`, `css/*`, `js/main.js` | SV1 (chính), SV3 | — | HOÀN THÀNH |
| TASK-02 | Mock API + dữ liệu mẫu 14 entity + geojson 34 tỉnh/thành | `js/api.js`, `assets/data/seed.js`, `assets/data/provinces.geojson`, `db.json` | SV2 | TASK-01 | HOÀN THÀNH |
| TASK-03 | Nhóm Khách: trang chủ, xem trước bản đồ, đăng ký, đăng nhập, quên mật khẩu + phân quyền `data-roles`, 403/404 | `index.html`, `visitor-preview.html`, `register.html`, `login.html`, `forgot-password.html`, `403.html`, `404.html`, `js/modules/auth.js`, `home.js`, `visitor-preview.js`, `errors.js` | SV1 | TASK-02 | HOÀN THÀNH |
| TASK-04 | Nhóm Học sinh: dashboard, bản đồ hành trình, lớp chồng, quiz, bài tập & nộp bài | `student-*.html`, `js/modules/student-*.js`, `map-core.js` | SV1 | TASK-02, TASK-03 | HOÀN THÀNH |
| TASK-05 | Nhóm Giáo viên: dashboard, vùng & địa danh, thiết kế bản đồ & lớp chồng, soạn & đăng bài học, giao & chấm bài | `teacher-*.html`, `js/modules/teacher-*.js` | SV2 | TASK-02, TASK-04 | HOÀN THÀNH |
| TASK-06 | Nhóm Quản trị viên: dashboard (duyệt giáo viên), quản lý tài khoản, cấu hình hệ thống | `admin-*.html`, `js/modules/admin-*.js` | SV3 | TASK-02, TASK-05 | HOÀN THÀNH |
| TASK-07 | Màn hình dùng chung: hồ sơ, cài đặt, thông báo; tích hợp điều hướng & nhất quán giao diện toàn hệ thống | `profile.html`, `settings.html`, `notifications.html`, `js/modules/profile.js`, `settings.js`, `notifications.js` | SV3 (chính), SV1, SV2 | TASK-03…06 | HOÀN THÀNH |
| TASK-08 | Kiểm thử tổng thể theo vai trò, sửa lỗi phát hiện, viết tài liệu, quay video OBS, đóng gói phát hành | `README.md`, `docs/*`, `db.json`, video OBS | SV3 (chính), SV1, SV2 | TASK-01…07 | HOÀN THÀNH |

### Trạng thái từng thẻ (mẫu mô tả để dán vào Trello)

- **TASK-01 — Khung UI & design token**: chốt bảng màu (xanh rêu `#163836`, vàng cát `#e9c77a`, đỏ san hô `#d9735a`, kem `#f4efe1`, các màu nhấn ok/info/warn/err/purple), font Be Vietnam Pro, thang bo góc/đổ bóng, chuyển động nhẹ; dựng `GeoApp.start` với header/footer theo vai trò và kiểm tra `data-roles`; nền rừng động toàn trang + sân khấu rừng SVG động ở hero (Robinson giữa rừng thông) + âm thanh núi rừng Web Audio (suối, gió rừng, chim hót).
- **TASK-02 — Mock API**: `GeoDB` async trên `localStorage['geoatlas_db_v1']`; seed version 4; đủ `list/get/create/update/remove/removeWhere/getSettings/updateSettings/log/reset`; sinh `db.json`.
- **TASK-03 — Khách**: trang chủ đọc `settings`/`regions`; đăng ký có kiểm tra trùng email, độ mạnh mật khẩu, trạng thái tạm đóng; OTP mô phỏng; 403 hiển thị trang bị chặn & nút đăng xuất/đổi tài khoản.
- **TASK-04 — Học sinh**: bản đồ Leaflet 34 tỉnh/thành → 9 vùng; chế độ tô theo lớp chồng đang bật; mở khóa vùng bằng công cụ Robinson, khám phá địa danh nhận vật phẩm; quiz có giải thích từng câu; nộp bài và nộp lại.
- **TASK-05 — Giáo viên**: CRUD vùng/địa danh có quy tắc lưu trữ; thiết kế lớp chồng xem trước trực tiếp; soạn nháp → đăng bài; giao bài → chấm điểm/nhận xét/trả bài.
- **TASK-06 — Quản trị**: duyệt/từ chối giáo viên chờ; quản lý tài khoản có bảo vệ admin cuối cùng, không tự khóa/tự xóa; cấu hình có hiệu lực ngay (đăng ký, vùng, lớp chồng).
- **TASK-07 — Dùng chung**: hồ sơ (đổi tên, màu, lớp/bộ môn, mật khẩu), cài đặt (theme, âm thanh, tùy chọn, đặt lại dữ liệu), thông báo (lọc, đã đọc, badge chuông).
- **TASK-08 — Kiểm thử & phát hành**: kiểm thử theo vai trò, sửa lỗi (xem mục 4), viết README + docs, quay 3 video OBS, đóng gói.

---

## 3. Quy trình Git & pull request

### Nhánh
| Nhánh | Vai trò | Ai được merge |
|---|---|---|
| `main` | Bản ổn định đã phát hành | Chỉ nhận merge từ `dev` qua PR đã review |
| `dev` | Tích hợp của nhóm | SV2/SV3 review PR từ nhánh `feature/*` |
| `feature/<vai-tro>-<mo-ta>` | Phát triển từng task | Tác giả tạo PR vào `dev` |
| `fix/<mo-ta>` | Sửa lỗi sau review/kiểm thử | Tác giả tạo PR vào `dev` |

Ví dụ: `feature/student-map`, `feature/teacher-map-build`, `feature/admin-user-management`, `feature/shared-notifications`, `fix/layer-toggle-student-pages`, `docs/final-report`.

### Quy ước commit (Conventional Commits)
```text
<type>(<scope>): <mô tả ngắn ở thể mệnh lệnh>

[body tùy chọn: vì sao thay đổi]
[footer tùy chọn: Refs: TASK-04]
```
`type`: `feat`, `fix`, `style`, `refactor`, `docs`, `test`, `chore`.
`scope` gợi ý: `student-map`, `student-quiz`, `teacher-map-build`, `teacher-assignment`, `admin-config`, `api`, `ui`, `shared`.

Ví dụ:
- `feat(student-map): thêm bộ chọn chế độ tô màu theo lớp chồng`
- `feat(teacher-lesson-build): lưu nháp và đăng bài học gắn địa danh`
- `fix(student-layers): ẩn lớp chồng khi admin tắt active`
- `docs(readme): bổ sung tài khoản demo và cách chạy`

### Luồng làm việc
1. Thẻ Trello ở `CẦN LÀM` → kéo sang `ĐANG LÀM`, tạo nhánh `feature/*` từ `dev`.
2. Commit nhỏ, thông điệp theo quy ước; đẩy nhánh lên remote.
3. Mở PR vào `dev`: mô tả thay đổi, ghi `TASK-xx`, đính ảnh chụp màn hình nếu có thay đổi giao diện, ghi rõ cách kiểm thử.
4. Người review (SV2 với PR Giáo viên/API/UI chung; SV3 với PR Admin/tích hợp; SV1 với PR Khách/Học sinh/UI) kiểm tra theo checklist DoD; chuyển thẻ sang `CHỜ DUYỆT` rồi `HOÀN THÀNH`, comment hoặc yêu cầu sửa.
5. Định kỳ (hoặc cuối mỗi đợt) merge `dev` → `main` qua PR, gắn thẻ phiên bản (ví dụ `v1.0.0`).
6. Không push trực tiếp lên `main`; không commit dữ liệu tạm, không commit mật khẩu thật.

---

## 4. Definition of Done (DoD)

Một task được coi là xong khi:

- [ ] Đúng tên tệp theo `docs/screen-list.md`, `body[data-page]` và `body[data-roles]` chính xác.
- [ ] Trang nạp `seed.js`, `api.js`, `main.js` và đúng một module trong `js/modules/`.
- [ ] CRUD hoạt động và bền sau khi tải lại trang; dữ liệu liên quan được cập nhật nhất quán.
- [ ] Có trạng thái **đang tải**, **rỗng**, **lỗi**; biểu mẫu có kiểm tra nhập liệu và thông báo lỗi cạnh trường.
- [ ] Thao tác nguy hiểm (xóa, khóa, trả bài, đặt lại dữ liệu) có hộp thoại xác nhận.
- [ ] Phân quyền đúng: chưa đăng nhập → `login.html?next=…`; sai vai trò → `403.html?from=…`.
- [ ] Không lỗi console ở các luồng chính; không liên kết nội bộ gãy.
- [ ] Hiển thị tốt ở desktop và thu gọn trên mobile/tablet; dùng đúng design token, không thêm CSS cục bộ trái hệ thống.
- [ ] PR đã được ít nhất một thành viên khác review; thẻ Trello đã cập nhật.

### Lỗi đã phát hiện & sửa trong kiểm thử (minh họa cho quy trình review/fix)

| Lỗi | Nguyên nhân | Cách sửa | Nhánh gợi ý |
|---|---|---|---|
| Admin tắt lớp chồng nhưng học sinh vẫn thấy | Trang học sinh lọc cứng danh sách lớp | Lọc `active !== false` khi nạp lớp và ẩn nút chế độ tương ứng trên bản đồ | `fix/layer-toggle-student-pages` |
| Icon SVG phóng to 300×150 | `GeoApp.icon` cố ý không đặt kích thước, đặt trực tiếp vào nơi không có CSS kích thước | Bọc trong khung có kích thước hoặc bỏ icon thừa | `fix/icon-sizing` |
| Trang 403 ghi đè ghi chú “trang bị chặn” | Ghi chú bị thay bằng thông tin người dùng | Gom các đoạn vào mảng, nối bằng `<br>` | `fix/403-note` |
| Hồ sơ hiện tên vai trò hai lần | Dòng vai trò vừa có mô tả vừa có pill | Thêm mô tả vai trò riêng cho từng vai trò | `fix/profile-role-row` |
| Trùng thuộc tính `id` trên thẻ tiêu đề hồ sơ | Lỗi soạn HTML | Bỏ `id` thừa | `fix/profile-duplicate-id` |
| Icon SVG trong dòng meta/tiêu đề nhỏ phóng to (87–629px) ở dashboard, quiz, nộp bài | Icon đặt trong `<span>`/`.ameta`/`.jfoot` chưa có CSS kích thước | Thêm CSS `.small svg`, `.ameta svg`, `.jfoot svg`, `.qz-best svg` về 1em/14px và căn inline-flex | `fix/icon-sizing` |
| Biểu đồ cột ở dashboard giáo viên tràn ngang trên mobile; thẻ ở dashboard quản trị rộng 762px trong màn 473px | `.vchart` thiếu cuộn ngang; item của grid `.split-wide` thiếu `min-width: 0` nên bảng bên trong đẩy cột phình ra | Cho `.vchart` `overflow-x: auto` + giảm cỡ chữ mobile; thêm `.split > *, .split-even > *, .split-wide > * { min-width: 0 }` để bảng cuộn trong `.tbl-wrap` | `fix/mobile-overflow` |

---

## 5. Kịch bản quay video OBS

- Thiết lập: 1920×1080 (hoặc 1366×768), cửa sổ trình duyệt sạch, **Cài đặt → Vùng nguy hiểm → Đặt lại dữ liệu demo** trước mỗi lần quay để dữ liệu về mặc định; tắt thông báo hệ điều hành; thời lượng khuyến nghị 2–4 phút/video, có lồng tiếng hoặc phụ đề tiếng Việt.
- Đặt tên tệp theo mẫu `SV<vai trò>-<số thứ tự>-<tên-chức-năng>.mp4`, lưu trong thư mục nộp bài (không commit file video lớn vào repo; ghi link nếu cần).

| Tệp | Người quay | Nội dung |
|---|---|---|
| `SV1-01-student-map.mp4` | SV1 | Đăng nhập học sinh (`hocsinh@geoatlas.vn` / `123456`) → dashboard → mở Bản đồ hành trình → chọn vùng, đổi chế độ tô màu, mở popup địa danh, mở bài học, thấy tiến độ mở khóa; sau đó mở Lớp chồng bật nhiều lớp và Phòng luyện quiz làm 1 vòng ngắn có giải thích |
| `SV2-01-teacher-map-build.mp4` | SV2 | Đăng nhập giáo viên (`giaovien@geoatlas.vn` / `123456`) → dashboard → Thiết kế bản đồ & lớp chồng: chọn lớp Khí hậu, đổi bảng màu/nhãn bậc, cập nhật mức cho vài vùng, lưu, xem trước bản đồ; ghé Vùng & địa danh thêm một địa danh; Soạn & đăng bài học ngắn; Giao bài & chấm một bài nộp |
| `SV3-01-admin-user-management.mp4` | SV3 | Đăng nhập quản trị (`admin@geoatlas.vn` / `123456`) → dashboard duyệt giáo viên chờ (`hoanganh@geoatlas.vn`) → Quản lý tài khoản: tìm kiếm, lọc, thêm tài khoản, khóa/mở khóa, xem bảo vệ admin → Cấu hình hệ thống: sửa thông tin khóa học, tắt đăng ký, ẩn vùng/tắt lớp chồng rồi mở lại |

---

## 6. Danh sách kiểm tra nộp bài

- [x] Mã nguồn đầy đủ tại thư mục gốc: 23 tệp `.html`, `css/`, `js/`, `assets/`.
- [x] `README.md` (tổng quan, cách chạy, tài khoản demo, cấu trúc, chức năng, hạn chế).
- [x] `docs/project-proposal.md`, `docs/screen-list.md`, `docs/team-assignment.md`, `docs/ai-usage-report.md`.
- [x] `design/figma-link.txt` (link Canva demo + design token).
- [x] `db.json` (dữ liệu mẫu JSON hợp lệ).
- [ ] Điền tên thành viên thật vào bảng vai trò mục 1; bổ sung link Trello/Git nếu nhóm dùng.
- [ ] Quay & đặt tên 3 video OBS theo bảng mục 5.
