# GeoAtlas — Hệ thống hỗ trợ giảng dạy và học tập môn Địa lý

> **Robinson và bài học địa lý Việt Nam** · Bài tập lớn học phần **CSE122 – Phát triển ứng dụng web cơ bản**
> Sinh viên thực hiện: **Trần Minh Huyền** — MSV `2551271165`
> Cảm hứng thiết kế: demo Canva “GeoAtlas — Robinson & Friday” (<https://canva.link/2g2q4vyal3vdexc>)

GeoAtlas là website nhiều trang, nhiều vai trò (Khách, Học sinh, Giáo viên, Quản trị viên) giúp giáo viên dựng học liệu trực quan (bản đồ tương tác, lớp chồng địa hình – khí hậu – dân cư – kinh tế, bài học, giao & chấm bài) và giúp học sinh khám phá 9 vùng đất Việt Nam qua bản đồ, lớp chồng, quiz có giải thích và nộp bài nhận phản hồi. Toàn bộ dữ liệu chạy trên **mock API** phía trình duyệt (`localStorage`), không cần backend.

---

## 1. Công nghệ sử dụng

| Thành phần | Mô tả |
|---|---|
| HTML5 ngữ nghĩa | 23 trang `.html` đặt tại thư mục gốc, landmark `header / nav / main / section / footer`, skip-link, ARIA cơ bản |
| CSS thuần + biến CSS | `css/style.css` (hệ thống thiết kế, theme tối/sáng) và `css/responsive.css` (breakpoint tablet/mobile) |
| JavaScript thuần (ES6+) | `js/main.js` (khung ứng dụng `GeoApp`), `js/api.js` (mock API `GeoDB`), `js/modules/*.js` (mỗi trang một module) |
| Leaflet 1.9.4 (vendor sẵn) | `assets/vendor/leaflet/` + OpenStreetMap tiles + `assets/data/provinces.geojson` (34 tỉnh/thành sau sáp nhập 2025) |
| Mock API / LocalStorage | Dữ liệu mẫu `assets/data/seed.js` (`window.GEO_SEED`, version 4) → `localStorage` khóa `geoatlas_db_v1` |
| Font & icon | Google Fonts **Be Vietnam Pro** (400–900, dùng chung cho cả tiêu đề lẫn nội dung); bộ icon SVG inline tự vẽ (`GeoApp.icon`) |
| Nền rừng động | Nền rừng núi động toàn trang (SVG + CSS: núi, sương, thông, đom đóm — tự đổi theo theme tối/sáng) và sân khấu rừng SVG động ở hero trang chủ với Robinson đứng giữa rừng thông, lửa trại, chim bay, lá rơi (`js/main.js`, `css/style.css`) |
| Âm thanh núi rừng | Web Audio API tạo tiếng suối, gió rừng thông, lá xào xạc và chim hót + hợp âm nền (tùy chọn bật/tắt ở nút trên hero trang chủ, header hoặc trang Cài đặt; chạy thử bằng nút “Bật âm thanh núi rừng”) |

Không dùng framework, không cần bước build/bundler. Chỉ cần một web server tĩnh bất kỳ.

---

## 2. Cách chạy

Do trang dùng `fetch('assets/data/provinces.geojson')` và tile bản đồ, nên chạy qua HTTP (không mở trực tiếp `file://`):

```bash
# Tại thư mục gốc dự án
python -m http.server 8080
# rồi mở http://localhost:8080/index.html
```

Hoặc dùng VS Code **Live Server**, `npx serve`, hoặc bất kỳ hosting tĩnh nào (Qoder Sites, GitHub Pages, Netlify…).

> Ảnh nền bản đồ (OSM tiles) và Google Fonts cần Internet. Nếu mất mạng, bản đồ vẫn hiển thị ranh giới tỉnh và các lớp tô màu, kèm cảnh báo thân thiện (lớp `.offline`).

---

## 3. Tài khoản demo

Mật khẩu của **tất cả** tài khoản mẫu là `123456`. Trang đăng nhập có sẵn các nút điền nhanh tài khoản demo.

| Vai trò | Họ tên | Email | Ghi chú |
|---|---|---|---|
| Quản trị viên | Nguyễn Quốc Việt | `admin@geoatlas.vn` | Phòng Đào tạo |
| Giáo viên | Nguyễn Minh Đức | `giaovien@geoatlas.vn` | Lớp phụ trách: Địa lý 12A1 – 12A3 |
| Giáo viên | Trần Thu Hà | `thuha@geoatlas.vn` | Địa lý 11B1 |
| Giáo viên (chờ duyệt) | Lê Hoàng Anh | `hoanganh@geoatlas.vn` | Trạng thái `pending` — dùng để thử luồng duyệt của Admin |
| Học sinh | Trần Minh Huyền | `hocsinh@geoatlas.vn` | Lớp 12A1 |
| Học sinh | Bùi Ngọc Mai | `hocsinh7@geoatlas.vn` | Lớp 12A2 |
| Học sinh (bị khóa) | Lý Đức Thịnh | `hocsinh10@geoatlas.vn` | Trạng thái `locked` — không đăng nhập được |

- Đăng ký mới: học sinh được vào ngay; giáo viên ở trạng thái **Chờ duyệt** và có thông báo gửi tới quản trị viên.
- Quên mật khẩu: luồng 3 bước mô phỏng OTP (mã demo hiển thị trên giao diện là `123456`).
- Admin có thể tắt/mở đăng ký trong **Cấu hình hệ thống** → trang Đăng ký sẽ hiện thông báo tạm đóng.
- Muốn khôi phục dữ liệu mẫu: **Cài đặt → Vùng nguy hiểm → Đặt lại dữ liệu demo** (hoặc chạy `GeoDB.reset()` trong Console).

---

## 4. Cấu trúc dự án

```text
project-root/
├── *.html                     # 23 trang (đúng tên tệp theo bảng kiểm kê màn hình)
├── css/
│   ├── style.css              # Hệ thống thiết kế + component dùng chung
│   └── responsive.css         # Breakpoint tablet / mobile
├── js/
│   ├── main.js                # GeoApp: header/footer theo vai trò, phân quyền, toast, modal, theme, sound, Buddy
│   ├── api.js                 # GeoDB: mock API async trên localStorage
│   └── modules/               # 21 tệp: mỗi trang một module (auth.js dùng cho 3 trang xác thực, errors.js cho 403/404) + map-core.js dùng chung
├── assets/
│   ├── data/
│   │   ├── seed.js            # Dữ liệu mẫu (window.GEO_SEED, version 4)
│   │   └── provinces.geojson  # 34 tỉnh/thành → ánh xạ vào 9 vùng đất
│   ├── vendor/leaflet/        # Leaflet 1.9.4 (css, js, ảnh marker)
│   └── images/                # hero.jpg, ảnh minh họa các vùng (zones/)
├── design/
│   └── figma-link.txt         # Link Canva demo + bảng design token
├── docs/
│   ├── project-proposal.md    # Đề cương: lĩnh vực → vấn đề → mục tiêu → vai trò → hành trình
│   ├── screen-list.md         # Bảng kiểm kê 23 màn hình + phủ trạng thái
│   ├── team-assignment.md     # Phân công, board công việc, quy trình Git, OBS
│   └── ai-usage-report.md     # Khai báo sử dụng AI, kiểm chứng, điều học được
├── db.json                    # Ảnh chụp dữ liệu mẫu (JSON hợp lệ, 14 entity)
└── README.md
```

### Kiến trúc JavaScript

- **`GeoApp` (`js/main.js`)** — chạy `GeoApp.start(fn)` ở mọi trang:
  - Đọc `body[data-page]`, `body[data-roles]`, `body[data-buddy]` để dựng header/footer theo vai trò và kiểm soát truy cập: `guest` (đã đăng nhập sẽ bị chuyển về trang vai trò), danh sách vai trò (chưa đăng nhập → `login.html?next=…`; sai vai trò → `403.html?from=…`), bỏ trống = công khai.
  - Tiện ích: `icon`, `esc`, `norm` (bỏ dấu tiếng Việt để tìm kiếm), `initials`, `param`, `debounce`, `fmtDate/fmtDateTime/fmtTime`, `timeAgo`, `deadlineInfo`, `statusPill(status)`, `toast`, `modal`, `confirm`, `session`, `logout`, `setTheme`, `Sound`, `Buddy`.
  - Header hiển thị số thông báo chưa đọc (chuông + badge), menu tài khoản (Hồ sơ, Cài đặt, Thông báo, không gian làm việc, Đăng xuất), nút bật/tắt âm thanh núi rừng. Mọi trang đều có bạn đồng hành **Robinson** (`data-buddy`) hiển thị gợi ý ngắn. `GeoApp.start` còn dựng nền rừng động toàn trang (`renderForestBackdrop`) và chạy cả trên trang xác thực không gọi `start` (login/forgot-password).
- **`GeoDB` (`js/api.js`)** — mock API bất đồng bộ (độ trễ nhỏ 50–240 ms để UI có trạng thái tải):
  - `init, snapshot, list(entity, predicate), get, create, update, remove, removeWhere, getSettings, updateSettings, log(user, action, detail), reset`.
  - 14 entity: `users, regions, places, mapLayers, layerData, lessons, quizQuestions, quizResults, assignments, submissions, progress, notifications, auditLogs, settings`.
  - Dữ liệu gieo từ `window.GEO_SEED`; khi `version` của seed đổi, DB tự gieo lại.
- **`GeoMap` (`js/modules/map-core.js`)** — module bản đồ dùng chung dựa trên Leaflet:
  - Tô màu 34 tỉnh/thành theo 9 vùng đất; chế độ `region | terrain | climate | population | economy` (hoặc mã lớp tùy chỉnh); tự nạp Leaflet nếu trang chưa có; vòng tròn vùng biển đảo; nhãn vùng; ghim địa danh có popup; `focusRegion`, `focusPlace`, `openPlace`, `resetView`, phát hiện lỗi tile (offline).
  - Chỉ hiển thị lớp có `active !== false` và vùng `visible !== false` (đồng bộ với cấu hình của Admin).

### Dữ liệu mẫu (seed v4)

| Entity | Số bản ghi | Ghi chú |
|---|---|---|
| users | 14 | 1 admin, 3 giáo viên, 10 học sinh (1 chờ duyệt, 1 bị khóa) |
| regions | 9 | 8 vùng đất liền + Vùng biển đảo (Hoàng Sa – Trường Sa) |
| places | 16 | Địa danh gắn vùng, có tọa độ, mô tả, ảnh minh họa |
| mapLayers | 4 | Địa hình, Khí hậu, Dân cư, Kinh tế (bảng màu + nhãn bậc) |
| layerData | 36 | Mức phân bậc của 4 lớp × 9 vùng |
| lessons | 10 | 9 bài theo vùng + 1 bài tổng hợp, gắn lớp chồng & địa danh |
| quizQuestions | 36 | 4 câu/vùng: trắc nghiệm, đúng/sai, nhìn hình đoán vùng |
| quizResults | 29 | Kết quả làm quiz của học sinh |
| assignments | 6 | Bài tập giao theo vùng (đang mở / đã đóng) |
| submissions | 12 | Bài nộp ở các trạng thái chờ chấm / đã chấm / cần làm lại |
| progress | 77 | Tiến độ mở khóa vùng và tìm thấy địa danh |
| notifications | 8 | Thông báo chung (`userId: '*'`) và thông báo cá nhân |
| auditLogs | 12 | Nhật ký hoạt động mẫu |

`db.json` ở thư mục gốc là ảnh chụp JSON hợp lệ của bộ dữ liệu này (đã sinh từ `window.GEO_SEED`, kèm `version`, `seededAt`), có thể dùng trực tiếp cho JSON Server nếu muốn thay mock LocalStorage.

---

## 5. Vai trò & màn hình

| Vai trò | Màn hình |
|---|---|
| **Khách** | `index.html` (trang chủ giới thiệu), `visitor-preview.html` (bản đồ mẫu công khai), `register.html` (đăng ký), `login.html`, `forgot-password.html` |
| **Học sinh** | `student-dashboard.html`, `student-map.html`, `student-layers.html`, `student-quiz.html`, `student-submission.html` |
| **Giáo viên** | `teacher-dashboard.html`, `teacher-region-manage.html`, `teacher-map-build.html`, `teacher-lesson-build.html`, `teacher-assignment.html` |
| **Quản trị viên** | `admin-dashboard.html`, `admin-user-management.html`, `admin-config.html` |
| **Dùng chung** | `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html` |

Chi tiết từng màn hình (chức năng, CRUD, trạng thái tải/rỗng/lỗi): xem [`docs/screen-list.md`](docs/screen-list.md).

### Điểm nhấn truyền đạt kiến thức (mục 11 của đề)

1. **Bản đồ tương tác** (`student-map.html`): bản đồ Leaflet với 34 tỉnh/thành tô theo 9 vùng, ghim địa danh có popup, bộ chọn chế độ tô màu (Vùng miền / Địa hình / Khí hậu / Dân cư / Kinh tế), thanh tiến độ mở khóa vùng, danh sách bài học và địa danh của vùng đang chọn; mỗi vùng có một “công cụ của Robinson” (gadget) — bấm dùng công cụ để mở khóa vùng, sau đó khám phá địa danh để nhận vật phẩm và học bài/làm quiz của vùng đó.
2. **Lớp chồng khí hậu/địa hình** (`student-layers.html`): bật/tắt từng lớp chồng và xem nhiều lớp cùng lúc trên một bản đồ để so sánh tương quan địa hình – khí hậu – dân cư – kinh tế; bảng chú giải bậc màu thay đổi theo lớp; lớp bị Admin tắt sẽ ẩn khỏi học sinh.
3. **Quiz ôn tập có hình ảnh** (`student-quiz.html`): mỗi vùng 4 câu (trắc nghiệm, đúng/sai, nhìn hình/ảnh đoán vùng), có bài “Trộn 9 vùng” 10 câu; giải thích ngay sau mỗi câu và xem lại toàn bộ bài; lưu kết quả, tính điểm cao nhất theo vùng.
4. **Bài học gắn bản đồ** (`student-map.html`): mỗi vùng có bài học gắn với bản đồ, lớp chồng liên quan và địa danh; hành trình của học sinh là dùng công cụ Robinson để mở khóa vùng → khám phá địa danh (nhận vật phẩm) → học bài và làm quiz của vùng, tất cả hiển thị trên cùng một bản đồ.
5. **Giao – chấm – phản hồi** (`teacher-assignment.html` ↔ `student-submission.html`): giáo viên giao bài theo vùng, đặt hạn nộp và thang điểm; học sinh nộp bài, nhận điểm và nhận xét; giáo viên chấm điểm hoặc trả bài yêu cầu làm lại; mọi thay đổi tạo thông báo cho học sinh.

---

## 6. Tính năng nổi bật khác

- **Phân quyền và bảo vệ tuyến**: `data-roles` trên `<body>`, chuyển hướng `login.html?next=…` (chỉ chấp nhận trang cùng vai trò hoặc trang dùng chung) và `403.html?from=…`; tài khoản bị khóa bị đăng xuất tự động.
- **Xác thực**: đăng nhập, đăng ký (kiểm tra trùng email, độ mạnh mật khẩu, điều khoản), quên mật khẩu mô phỏng OTP 6 ô (tự chuyển ô, dán mã, đếm ngược gửi lại), đổi mật khẩu trong Hồ sơ.
- **Quản trị**: dashboard thống kê + duyệt giáo viên; quản lý tài khoản (tabs theo vai trò/trạng thái, tìm kiếm không dấu, lọc, thêm/sửa/khóa/mở khóa/xóa cascade, bảo vệ admin cuối cùng và không tự khóa/tự xóa); cấu hình khóa học, bật/tắt đăng ký, ẩn/hiện vùng đất, bật/tắt lớp chồng — có hiệu lực ngay ở phía học sinh.
- **Giáo viên**: quản lý vùng & địa danh (xóa vĩnh viễn có xác nhận; vùng còn bài học/bài tập/câu quiz bị chặn xóa và được gợi ý lưu trữ; vùng/địa danh có trạng thái ẩn – lưu trữ – xuất bản), thiết kế bản đồ & lớp chồng (bảng màu, nhãn bậc, mức dữ liệu từng vùng, thêm/xóa lớp tùy chỉnh), soạn & đăng bài học (nháp / đã đăng / lưu trữ, gắn lớp chồng, địa danh), giao & chấm bài (lọc, tìm kiếm, thống kê bài nộp, điểm trung bình, gửi thông báo cho học sinh khi giao bài/chấm/trả bài).
- **Thông báo**: trung tâm thông báo (tất cả / chưa đọc, lọc theo loại), đánh dấu đã đọc từng cái hoặc tất cả, badge chuông trên header; thông báo chung (`userId: '*'`) và cá nhân.
- **Cá nhân hóa**: giao diện tối/sáng, âm thanh núi rừng (suối – gió rừng – chim hót), màu đại diện, tùy chọn nhắc nhở, bạn đồng hành Robinson, nền rừng động & sân khấu Robinson ở hero.
- **Trạng thái UI đầy đủ**: skeleton/loading, rỗng (empty state), lỗi (error state + toast), vô hiệu hóa nút khi không hợp lệ, trạng thái chờ duyệt / bị khóa / hết hạn.
- **Tiếp cận**: skip-link, `aria-label`, `aria-current`, `aria-live` cho toast/danh sách, focus-visible, biểu mẫu có `label` liên kết, thông báo lỗi cạnh trường nhập.

---

## 7. Kiểm thử

Đã kiểm thử thủ công trên trình duyệt (Chromium) cho cả 4 vai trò:

- Đăng nhập/đăng ký/quên mật khẩu, phân quyền 403/404, chuyển hướng `next`.
- Học sinh: dashboard, bản đồ & chọn vùng, lớp chồng, quiz, nộp bài, hồ sơ (đổi tên, màu, mật khẩu), cài đặt (theme, âm thanh, tùy chọn, đặt lại dữ liệu), thông báo.
- Giáo viên: dashboard, vùng & địa danh, thiết kế bản đồ & lớp chồng, soạn bài học, giao & chấm bài (tạo, sửa, mở/đóng, xóa, chấm điểm, trả bài, thông báo).
- Quản trị viên: dashboard (duyệt giáo viên), quản lý tài khoản (thêm/sửa/khóa/mở khóa/xóa, lọc, tìm kiếm), cấu hình (lưu khóa học, tắt đăng ký → trang Đăng ký báo đóng, ẩn vùng, tắt lớp chồng → học sinh không còn thấy lớp đó).

Ghi chú: không có bước kiểm thử tự động (unit test); dữ liệu là mô phỏng phục vụ học tập.

---

## 8. Hạn chế đã biết (mock vs thật)

| Hạng mục | Trong sản phẩm |
|---|---|
| Backend / CSDL | **Mock**: `localStorage` trình duyệt, dữ liệu không đồng bộ giữa các máy; `db.json` chỉ là ảnh chụp dữ liệu mẫu |
| Mật khẩu | Lưu dạng văn bản trong mock DB (chỉ phục vụ demo, không dùng cho hệ thống thật) |
| Email/OTP | Mô phỏng: OTP hiển thị ngay trên giao diện, không gửi email thật |
| Bản đồ | Ranh giới 34 tỉnh/thành dạng lược đồ (geojson rút gọn) ánh xạ vào 9 vùng; số liệu độ cao, nhiệt độ, mật độ dân số là ước tính minh họa |
| AI | Chưa triển khai tính năng AI trong sản phẩm (phần tùy chọn của đề) |
| Đồng bộ thời gian thực | Không có; dữ liệu cập nhật khi tải lại trang hoặc thao tác trong cùng tab |

---

## 9. Tài liệu đi kèm

- [`docs/project-proposal.md`](docs/project-proposal.md) — Đề cương dự án
- [`docs/screen-list.md`](docs/screen-list.md) — Bảng kiểm kê màn hình & phủ trạng thái
- [`docs/team-assignment.md`](docs/team-assignment.md) — Phân công nhóm, board công việc, quy trình Git, video OBS
- [`docs/ai-usage-report.md`](docs/ai-usage-report.md) — Khai báo sử dụng AI
- [`design/figma-link.txt`](design/figma-link.txt) — Link Canva demo & design token
- [`db.json`](db.json) — Dữ liệu mẫu dạng JSON
