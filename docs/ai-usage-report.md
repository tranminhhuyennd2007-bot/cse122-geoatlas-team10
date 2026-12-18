# Báo cáo sử dụng AI — GeoAtlas

Tài liệu khai báo minh bạch việc sử dụng công cụ AI trong quá trình xây dựng website **GeoAtlas — Robinson và bài học địa lý Việt Nam**, theo yêu cầu của đề bài (mục báo cáo AI).

---

## 1. Công cụ đã sử dụng

| Công cụ | Vai trò trong dự án |
|---|---|
| **Qoder Desktop — AI coding assistant (agent)** | Sinh mã nguồn HTML/CSS/JavaScript, dữ liệu mẫu, tài liệu; chạy kiểm thử trên trình duyệt tích hợp |
| Trình duyệt tích hợp (in-app browser) điều khiển qua Node REPL | Mở từng trang, thao tác biểu mẫu, đọc DOM, chụp trạng thái, đọc lỗi console để kiểm chứng |
| Không dùng | Không dùng công cụ sinh ảnh AI, không dùng dịch vụ AI trực tuyến nào khác |

Link demo Canva do sinh viên cung cấp (`https://canva.link/2g2q4vyal3vdexc`) được dùng làm **tham chiếu phong cách** (màu sắc, font, tinh thần “Robinson & Friday”). Ảnh minh họa trong `assets/images/` là ảnh có sẵn/được tạo phục vụ minh họa giao diện, không phải dữ liệu địa lý chính thức.

---

## 2. Prompt chính

**Prompt gốc (người dùng gửi):**

> “https://canva.link/2g2q4vyal3vdexc theo demo link canva của tôi, hãy tạo web theo yêu cầu trên file” — kèm tệp đặc tả bài tập lớn CSE122 (mục lục: mục tiêu, các vai trò, danh sách màn hình, yêu cầu dữ liệu giả lập, quy trình nhóm, các cách truyền đạt kiến thức mục 11, sản phẩm nộp).

**Các chỉ dẫn bổ sung được áp dụng trong quá trình làm:**

- Giao diện tiếng Việt, bám phong cách demo Canva: xanh rêu đậm – vàng cát – đỏ san hô – kem, font Be Vietnam Pro (300–900, hình học, hỗ trợ tiếng Việt), chuyển động nhẹ, nhất quán giữa các trang.
- Tạo đủ 23 trang đúng tên tệp theo đề, phân quyền theo vai trò, mock API trên `localStorage`, không cần backend.
- Mỗi trang có trạng thái đang tải / rỗng / lỗi; biểu mẫu có kiểm tra nhập liệu; thao tác nguy hiểm có xác nhận.
- Bổ sung tài liệu `README.md`, `docs/*`, `design/figma-link.txt`, `db.json`.
- Mục tiêu học tập luôn hiển thị trước khi vào bất kỳ bài học nào.

Không có prompt nào yêu cầu sao chép mã nguồn có bản quyền hay dữ liệu cá nhân thật.

---

## 3. Phần do AI sinh

AI sinh **toàn bộ mã nguồn và tài liệu** của bản hiện tại dưới sự chỉ đạo, mô tả yêu cầu của sinh viên:

| Nhóm | Nội dung |
|---|---|
| Giao diện | 23 tệp HTML; `css/style.css` (hệ thống thiết kế, theme tối/sáng); `css/responsive.css` |
| Khung ứng dụng | `js/main.js` (`GeoApp`: header/footer theo vai trò, `data-roles`, toast, modal, confirm, session, theme, nền rừng động `renderForestBackdrop`, âm thanh núi rừng Web Audio, bạn đồng hành Robinson) |
| Mock API | `js/api.js` (`GeoDB` async trên `localStorage['geoatlas_db_v1']`) |
| Dữ liệu mẫu | `assets/data/seed.js` (14 entity), `assets/data/provinces.geojson` (34 tỉnh/thành → 9 vùng), `db.json` |
| Module từng trang | 21 tệp trong `js/modules/`: `home`, `visitor-preview`, `auth`, `student-dashboard`, `student-map`, `student-layers`, `student-quiz`, `student-submission`, `teacher-dashboard`, `teacher-region-manage`, `teacher-map-build`, `teacher-lesson-build`, `teacher-assignment`, `admin-dashboard`, `admin-user-management`, `admin-config`, `profile`, `settings`, `notifications`, `errors`, `map-core` |
| Tài liệu | `README.md`, `docs/project-proposal.md`, `docs/screen-list.md`, `docs/team-assignment.md`, `docs/ai-usage-report.md`, `design/figma-link.txt` |

---

## 4. Phần tự chỉnh sửa / rà soát của con người

- **Định hướng thiết kế & yêu cầu**: cung cấp link Canva và đặc tả đề bài; quyết định phạm vi (mock API, 23 màn hình, tiếng Việt, phong cách).
- **Rà soát sau khi AI sinh** *(cần sinh viên tự kiểm tra lại trước khi nộp)*:
  - Đọc lại nội dung các bài học, câu hỏi quiz, mô tả vùng để chỉnh số liệu/thông tin cho phù hợp với kiến thức Địa lý 12 mà nhóm muốn truyền đạt (các con số trong dữ liệu mẫu hiện là ước tính minh họa).
  - Kiểm tra lại giọng văn, thuật ngữ tiếng Việt theo cách dùng của nhóm/lớp.
  - Quyết định các điểm còn để ngỏ trong tài liệu: điền tên thành viên nhóm, link Trello/Git, quay video OBS.
- **Kiểm thử & sửa lỗi trong quá trình phát triển**: các lỗi thực tế đã gặp và đã sửa được liệt kê ở mục 5–6 (AI thực hiện kiểm thử trình duyệt theo kịch bản, phát hiện và sửa; sinh viên cần chạy lại các kịch bản này trên máy mình để xác nhận).

---

## 5. Lỗi gặp phải trong quá trình làm & cách khắc phục

| # | Lỗi / vấn đề | Nguyên nhân | Cách khắc phục |
|---|---|---|---|
| 1 | Tắt lớp chồng ở Admin nhưng trang học sinh vẫn hiển thị lớp đó | Danh sách lớp ở trang học sinh chỉ lấy theo thứ tự, chưa lọc theo `active` | Lọc `active !== false` khi nạp lớp ở `student-layers.js` và ẩn nút chế độ tô tương ứng ở `student-map.js` |
| 2 | Icon SVG hiển thị quá lớn (300×150) ở vài chỗ | Hàm `GeoApp.icon` cố ý không đặt `width/height` để icon co theo CSS; đặt icon vào nơi chưa có CSS kích thước | Bọc trong khung có kích thước (`.alert svg`, `.nitem .nic svg`, …) hoặc bỏ icon không cần thiết (ví dụ dòng thời gian trong thông báo) |
| 3 | Trang 403 không hiển thị “trang bị chặn” khi có tham số `from` | Ghi chú bị ghi đè bởi thông tin người dùng | Gom các đoạn vào mảng, nối bằng `<br>` trước khi gán |
| 4 | Trang Hồ sơ hiển thị tên vai trò hai lần; lặp thuộc tính `id` trên tiêu đề | Lỗi soạn HTML/template | Thêm mô tả vai trò riêng; bỏ `id` thừa |
| 5 | Nhập liệu sai định dạng (email, tọa độ, điểm, hạn nộp) chưa báo rõ | Thiếu kiểm tra phía biểu mẫu | Bổ sung kiểm tra từng trường, gắn `.field.invalid` + `.err-msg`; giữ nút lưu ở trạng thái đang xử lý để tránh bấm lặp |
| 6 | Xóa vùng/địa danh đang được bài học, câu hỏi, tiến độ tham chiếu gây dữ liệu mồ côi | Xóa cứng không kiểm tra tham chiếu | Gợi ý **lưu trữ** (archived) thay vì xóa cứng khi còn dữ liệu liên quan; vùng lưu trữ bị khóa công tắc hiển thị ở Cấu hình |
| 7 | Có thể khóa/xóa nhầm quản trị viên cuối cùng hoặc tự khóa chính mình | Thiếu luật bảo vệ | Thêm luật: không tự khóa/tự xóa, không để hệ thống mất admin cuối cùng |
| 8 | Đăng ký khi Admin đã tắt tính năng vẫn vào được biểu mẫu | Trang đăng ký không đọc `settings.allowRegistration` | Hiển thị thông báo tạm đóng (`#reg-closed`) và ẩn biểu mẫu khi `allowRegistration === false` |
| 9 | Vài lần kiểm thử đọc nhầm trạng thái trang | Tab trình duyệt tự điều hướng về trang khác giữa các bước kiểm thử | Điều hướng lại đúng trang và gộp bước kiểm tra trong cùng một lượt; không phải lỗi của sản phẩm |
| 10 | Ở lượt rà soát sau: icon SVG trong dòng meta/nhãn nhỏ phóng to (87–629px) ở dashboard học sinh/giáo viên, quiz, nộp bài | Icon đặt trong `<span>` chưa có CSS kích thước (`.jfoot`, `.ameta`, `.qz-best`, `.small`) | Thêm quy tắc CSS cố định `svg` 1em/14px, `inline-flex` cho các dòng đó |
| 11 | Biểu đồ cột dashboard giáo viên và thẻ dashboard quản trị tràn ngang ở màn 488px | `.vchart` thiếu cuộn ngang; item grid `.split-wide` thiếu `min-width: 0` nên bảng trong thẻ đẩy cột rộng 762px | `.vchart { overflow-x: auto }` + giảm cỡ chữ mobile; `.split > *, .split-even > *, .split-wide > * { min-width: 0 }` để bảng cuộn trong `.tbl-wrap` |
| 12 | Yêu cầu đổi font toàn bộ giao diện sang kiểu chữ hình học đậm như ảnh tham chiếu | 23 trang đang dùng Anton + Montserrat | Đổi link Google Fonts ở cả 23 trang và token `--ff-display`/`--ff-body` sang **Be Vietnam Pro** (400–900), nâng tiêu đề lên weight 800/900, giãn chữ `-.015em` |

---

## 6. Cách kiểm chứng

- **Kiểm tra tĩnh (tự động bằng script)**:
  - Quét toàn bộ 23 tệp HTML: không có `src`/`href` cục bộ nào trỏ tới tệp không tồn tại; mỗi trang nạp đúng module trong `js/modules/`.
  - `db.json` được parse lại bằng `JSON.parse` — hợp lệ, 118.337 bytes, đủ 14 entity; đối chiếu `_version`/`version` với `seed.js` (version 4).
- **Kiểm thử động trên trình duyệt (Chromium, giao diện thật)** cho từng vai trò, dùng dữ liệu mẫu và tài khoản demo:
  - **Khách**: xem trang chủ, bản đồ xem trước, đăng ký học sinh (thành công, tự chuyển dashboard) và giáo viên (chờ duyệt), đăng ký trùng email, bật/tắt điều khoản, quên mật khẩu (sai OTP → đúng `123456` → đổi mật khẩu → đăng nhập lại), đăng nhập sai mật khẩu, tài khoản bị khóa, tài khoản chờ duyệt, `next` redirect.
  - **Phân quyền**: khách vào trang học sinh → chuyển tới `login.html?next=…`; học sinh vào trang giáo viên → `403.html?from=…`; quản trị vào trang học sinh → 403.
  - **Học sinh**: dashboard, bản đồ (chọn vùng, đổi chế độ tô, popup địa danh, mở khóa vùng), lớp chồng (bật nhiều lớp, bảng chú giải), quiz (làm hết 1 vòng, xem giải thích, kết quả, lịch sử), nộp bài/nộp lại, hồ sơ (đổi tên/màu/lớp, đổi mật khẩu sai & đúng), cài đặt (theme tối/sáng, âm thanh, tùy chọn, đặt lại dữ liệu), thông báo (đánh dấu đã đọc, lọc, đánh dấu tất cả, badge chuông).
  - **Giáo viên**: dashboard, thêm/sửa/lưu trữ vùng & địa danh, thiết kế lớp chồng (bảng màu, nhãn bậc, dữ liệu vùng, xem trước), soạn nháp → đăng bài → ẩn, giao bài → chấm điểm → trả bài, kiểm tra học sinh nhận thông báo và thấy bài mới.
  - **Quản trị**: dashboard + duyệt/từ chối giáo viên; quản lý tài khoản (tabs, tìm kiếm không dấu, thêm, sửa, đổi vai trò, khóa/mở, xóa có xác nhận, kiểm tra luật bảo vệ); cấu hình (kiểm tra độ dài, lưu, khôi phục, tắt đăng ký → trang Đăng ký báo đóng, ẩn vùng, tắt lớp chồng → học sinh không còn thấy lớp đó, bật lại).
  - Sau mỗi luồng: đọc `listConsoleMessages` — **0 lỗi console**; đọc lại DB trong `localStorage` để xác nhận dữ liệu ghi đúng; khôi phục dữ liệu mẫu (`GeoDB.reset()`), theme tối, tắt âm thanh, xóa phiên đăng nhập trước khi bàn giao.
- **Giới hạn của kiểm chứng**: không có unit test tự động; chưa kiểm thử trên Safari/Firefox thật và chưa kiểm thử trên thiết bị di động vật lý (chỉ kiểm tra bố cục thu gọn bằng CSS responsive). Sinh viên nên tự chạy lại kịch bản trên máy của mình.

---

## 7. Điều học được

1. **Tách kiến trúc rõ ràng trước khi viết giao diện**: một mock API duy nhất (`GeoDB`) + một khung ứng dụng (`GeoApp`) giúp 23 trang nhất quán về phân quyền, header, thông báo, theme; đổi một chỗ có hiệu lực toàn hệ thống.
2. **Dữ liệu là xương sống của trải nghiệm**: mối liên kết vùng – địa danh – lớp chồng – bài học – quiz – bài tập – thông báo – tiến độ quyết định sản phẩm “sống” hay chỉ là các trang rời rạc.
3. **Kiểm thử trên trình duyệt thật là bắt buộc**: nhiều lỗi (kích thước SVG, lớp chồng chưa lọc theo trạng thái bật/tắt, ghi đè ghi chú 403) không nhìn thấy khi chỉ đọc mã mà chỉ lộ ra khi thao tác và đọc DOM/console.
4. **Quy tắc nghiệp vụ cần nghĩ trước**: lưu trữ thay xóa cứng, bảo vệ admin cuối cùng, không tự khóa — là những luật nhỏ nhưng tránh được lỗi dữ liệu nghiêm trọng.
5. **Dùng AI có trách nhiệm**: AI tăng tốc viết mã, nhưng người làm phải hiểu, tự kiểm chứng và chịu trách nhiệm về nội dung học thuật (số liệu địa lý, câu hỏi, lời giải thích) và khai báo trung thực phạm vi đã dùng.

---

## 8. Tính năng mô phỏng (mock) và tính năng thật

| Hạng mục | Thật (hoạt động thực sự trong trình duyệt) | Mô phỏng (mock) |
|---|---|---|
| Lưu trữ dữ liệu | — | `localStorage['geoatlas_db_v1']`; không có server, không đồng bộ giữa các máy/tài khoản; `db.json` chỉ là ảnh chụp dữ liệu mẫu |
| Đăng nhập / phân quyền | Kiểm tra phiên, chuyển hướng `next`, chặn theo `data-roles`, `403`/`404` | Mật khẩu lưu văn bản trong mock DB; không có token, không mã hóa |
| Đăng ký / quên mật khẩu | Biểu mẫu, kiểm tra dữ liệu, cập nhật DB, đăng nhập ngay với học sinh | OTP hiển thị trên giao diện (`123456`), không gửi email/SMS thật |
| Bản đồ | Leaflet thật (kéo, thu phóng, popup, tô màu, tile OSM khi có mạng) | Số liệu độ cao/nhiệt độ/mật độ/kinh tế là ước tính minh họa; geojson ranh giới được giản lược và ánh xạ vào 9 vùng |
| Lớp chồng bản đồ | Bật/tắt, đổi bảng màu, xem nhiều lớp; thay đổi có hiệu lực ngay | Giá trị bậc (0–3) do giáo viên/seed nhập, không lấy từ API khí tượng/thống kê thật |
| Quiz | Chấm điểm, giải thích, lưu kết quả, lịch sử, gợi ý tiến độ | Bộ câu hỏi tĩnh do seed/nhóm soạn |
| Giao & chấm bài | Tạo bài, nộp bài, chấm điểm, nhận xét, trả bài, thông báo | Không đính kèm tệp thật (bài nộp là nội dung văn bản); giáo viên tự chấm, không chấm tự động |
| Thông báo | Tạo, đọc, đánh dấu đã đọc, lọc, badge | Không có push/email; người nhận thấy thông báo khi tải trang |
| Âm thanh núi rừng | Web Audio API phát tiếng suối, gió rừng thông, lá xào xạc, chim hót ngẫu nhiên + hợp âm nền trong trình duyệt | Chưa có tệp âm thanh thu sẵn; tiếng chim là dao động tổng hợp nên nghe cách điệu |
| Nền rừng động & sân khấu Robinson | SVG + CSS thuần (núi, sương, thông, đom đóm, Robinson, lửa trại, chim, lá rơi) chạy bằng keyframes, tự đổi theme, tôn trọng `prefers-reduced-motion` | Hình vẽ cách điệu theo bộ nhận diện GeoAtlas, không phải ảnh/video thật; chưa có chuyển động cuộn nâng cao |
| Bạn đồng hành Robinson | Hiển thị gợi ý theo ngữ cảnh trang | Thông điệp viết sẵn, không dùng AI/LLM |
| AI nâng cao (AI-1..AI-3 của đề) | — | **Chưa triển khai** |

---

## 9. Cam kết

- Báo cáo này phản ánh đúng phạm vi sử dụng AI trong bản sản phẩm hiện tại: AI sinh mã nguồn và tài liệu; sinh viên chịu trách nhiệm về ý tưởng, yêu cầu, kiểm chứng và nội dung học thuật cuối cùng.
- Trước khi nộp, sinh viên cần: chạy lại kiểm thử theo mục 6, rà soát nội dung kiến thức địa lý trong `assets/data/seed.js`, điền thông tin nhóm và hoàn thiện video OBS.
