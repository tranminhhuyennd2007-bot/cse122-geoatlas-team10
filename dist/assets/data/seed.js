/* GeoAtlas – dữ liệu mẫu (seed) cho mock API.
   Nội dung địa lý lấy cảm hứng từ demo Canva "Robinson & Friday".
   Số liệu độ cao, nhiệt độ, mật độ dân số là ước tính để minh họa. */
(function () {
  const DAY = 86400000;
  const NOW = Date.now();
  const iso = (offsetDays, hour = 9, min = 0) => {
    const d = new Date(NOW + offsetDays * DAY);
    d.setHours(hour, min, 0, 0);
    return d.toISOString();
  };
  const ago = (hours) => new Date(NOW - hours * 3600000).toISOString();

  /* ------------------------------ USERS ------------------------------ */
  const users = [
    { id: 'u_admin', name: 'Nguyễn Quốc Việt', email: 'admin@geoatlas.vn', password: '123456', role: 'admin', className: 'Phòng Đào tạo', status: 'active', color: '#d9735a', createdAt: iso(-120) },
    { id: 'u_teacher', name: 'Nguyễn Minh Đức', email: 'giaovien@geoatlas.vn', password: '123456', role: 'teacher', className: 'Địa lý 12A1 – 12A3', status: 'active', color: '#e9c77a', createdAt: iso(-110) },
    { id: 'u_teacher2', name: 'Trần Thu Hà', email: 'thuha@geoatlas.vn', password: '123456', role: 'teacher', className: 'Địa lý 11B1', status: 'active', color: '#2ECC71', createdAt: iso(-90) },
    { id: 'u_teacher3', name: 'Lê Hoàng Anh', email: 'hoanganh@geoatlas.vn', password: '123456', role: 'teacher', className: 'Địa lý 10C1', status: 'pending', color: '#00B4D8', createdAt: ago(5) },
    { id: 'u_student', name: 'Trần Minh Huyền', email: 'hocsinh@geoatlas.vn', password: '123456', role: 'student', className: '12A1', status: 'active', color: '#A66CFF', createdAt: iso(-40) },
    { id: 'u_s2', name: 'Lê Anh Tuấn', email: 'hocsinh2@geoatlas.vn', password: '123456', role: 'student', className: '12A1', status: 'active', color: '#1E6BFF', createdAt: iso(-39) },
    { id: 'u_s3', name: 'Phạm Thu Trang', email: 'hocsinh3@geoatlas.vn', password: '123456', role: 'student', className: '12A1', status: 'active', color: '#FF9F1C', createdAt: iso(-38) },
    { id: 'u_s4', name: 'Hoàng Gia Bảo', email: 'hocsinh4@geoatlas.vn', password: '123456', role: 'student', className: '12A1', status: 'active', color: '#06D6A0', createdAt: iso(-38) },
    { id: 'u_s5', name: 'Vũ Khánh Linh', email: 'hocsinh5@geoatlas.vn', password: '123456', role: 'student', className: '12A2', status: 'active', color: '#FF6B6B', createdAt: iso(-36) },
    { id: 'u_s6', name: 'Đỗ Minh Quân', email: 'hocsinh6@geoatlas.vn', password: '123456', role: 'student', className: '12A2', status: 'active', color: '#00B4D8', createdAt: iso(-36) },
    { id: 'u_s7', name: 'Bùi Ngọc Mai', email: 'hocsinh7@geoatlas.vn', password: '123456', role: 'student', className: '12A2', status: 'active', color: '#F4A259', createdAt: iso(-35) },
    { id: 'u_s8', name: 'Ngô Thành Nam', email: 'hocsinh8@geoatlas.vn', password: '123456', role: 'student', className: '12A3', status: 'active', color: '#2ECC71', createdAt: iso(-34) },
    { id: 'u_s9', name: 'Dương Hải Yến', email: 'hocsinh9@geoatlas.vn', password: '123456', role: 'student', className: '12A3', status: 'active', color: '#E63946', createdAt: iso(-33) },
    { id: 'u_s10', name: 'Lý Đức Thịnh', email: 'hocsinh10@geoatlas.vn', password: '123456', role: 'student', className: '12A3', status: 'locked', color: '#8A3B26', createdAt: iso(-30) }
  ];

  /* ----------------------------- REGIONS ----------------------------- */
  const regions = [
    {
      id: 'tdmnbb', code: 'TDMB', name: 'Trung du và miền núi Bắc Bộ', short: 'Trung du & miền núi Bắc Bộ',
      color: '#1E6BFF', center: [21.9, 104.6], sea: false, order: 1, visible: true,
      elev: 700, elevLabel: 'Trung bình khoảng 700 m, nhiều đỉnh trên 2.000 m', temp: 19, pop: 135, rain: 1800, econTier: 2,
      econLabel: 'Nông – lâm nghiệp & khoáng sản',
      geo: 'Phía Bắc đất nước, giáp Trung Quốc và Lào; gồm vùng Đông Bắc và Tây Bắc, có Hoàng Liên Sơn.',
      climate: 'Mùa đông lạnh nhất cả nước, vùng cao có sương muối và băng giá; mùa hè mát hơn đồng bằng.',
      econ: 'Chè, quế, cây ăn quả ôn đới (mận, lê, đào), khai thác khoáng sản, thủy điện.',
      crops: 'Chè, quế, mận, lê, đào; ngô và lúa nương ở sườn núi',
      ports: 'Không có cảng biển; hàng hóa đi bằng đường bộ và qua các cửa khẩu',
      story: 'Trên đỉnh cao, Robinson chỉ cho Friday cách nhận biết các dãy núi trên bản đồ. Gió lạnh thổi qua, Friday hỏi vì sao vùng này lạnh hơn cả đảo. Robinson trả lời bằng một bài học về độ cao.',
      gadget: 'Ống nhòm từ xác tàu', gadgetDesc: 'Robinson dùng ống nhòm nhặt được từ xác tàu để Friday nhìn rõ các dãy núi và thung lũng xa.',
      image: 'assets/images/zones/tdmnbb.jpg', imageCaption: 'Đỉnh Fansipan, Lào Cai (ảnh minh họa, Pexels)'
    },
    {
      id: 'dbsh', code: 'DBSH', name: 'Đồng bằng sông Hồng', short: 'Đồng bằng sông Hồng',
      color: '#2ECC71', center: [20.6, 106.1], sea: false, order: 2, visible: true,
      elev: 10, elevLabel: 'Dưới 10 m, rất bằng phẳng', temp: 23.5, pop: 1450, rain: 1700, econTier: 4,
      econLabel: 'Trung tâm công nghiệp – dịch vụ',
      geo: 'Quanh thủ đô Hà Nội, do sông Hồng và sông Thái Bình bồi đắp, giáp vịnh Bắc Bộ.',
      climate: 'Nhiệt đới gió mùa, bốn mùa rõ rệt; mùa đông có rét, mùa hè nóng ẩm.',
      econ: 'Lúa nước, rau màu, công nghiệp và dịch vụ tập trung ở Hà Nội, Hải Phòng.',
      crops: 'Lúa nước, rau màu, cây ăn quả và hoa cây cảnh ven đô',
      ports: 'Cảng Hải Phòng (cảng biển lớn), cảng sông Hà Nội',
      story: 'Cánh đồng lúa trải dài đến chân trời. Friday đếm được ba vụ mùa trong một năm, và Robinson giải thích vì sao phù sa sông Hồng làm đất ở đây màu mỡ.',
      gadget: 'Cuốc và gói hạt giống', gadgetDesc: 'Robinson đào đất, gieo hạt và học cách đọc phù sa qua màu đất và dòng nước.',
      image: 'assets/images/zones/dbsh.jpg', imageCaption: 'Cánh đồng lúa đồng bằng Bắc Bộ (ảnh minh họa, Pexels)'
    },
    {
      id: 'btb', code: 'BTB', name: 'Bắc Trung Bộ', short: 'Bắc Trung Bộ',
      color: '#FFB703', center: [18.0, 105.9], sea: false, order: 3, visible: true,
      elev: 250, elevLabel: 'Phía Tây cao (Trường Sơn), phía Đông thấp dần ra biển', temp: 24.5, pop: 195, rain: 2300, econTier: 2,
      econLabel: 'Nông nghiệp ven biển & du lịch di sản',
      geo: 'Dải đất hẹp và dài từ Thanh Hóa đến Thừa Thiên Huế, Trường Sơn sát biển.',
      climate: 'Mùa khô kéo dài, mưa lớn tập trung vào cuối năm; thường có bão và lũ.',
      econ: 'Thủy sản, cảng biển, nông nghiệp ven sông, du lịch di sản Huế và Phong Nha.',
      crops: 'Lúa, sắn, mía, cây ăn quả, thủy sản ven biển',
      ports: 'Cảng Nghi Sơn (Thanh Hóa), Vũng Áng (Hà Tĩnh), Chân Mây (Thừa Thiên Huế)',
      story: 'Trong hang đá, Robinson kể về những dòng sông ngắn và dốc của miền Trung. Friday cầm đèn bão đi trước, còn Robinson vẽ lại đường Trường Sơn sát biển.',
      gadget: 'Đèn bão', gadgetDesc: 'Ánh đèn soi vào hang đá vôi, để cả nhóm đọc được các lớp nhũ đá như đọc một cuốn sách.',
      image: 'assets/images/zones/btb.jpg', imageCaption: 'Hang động karst Quảng Bình (ảnh minh họa, Pexels)'
    },
    {
      id: 'dhntb', code: 'DHNTB', name: 'Duyên hải Nam Trung Bộ', short: 'Duyên hải Nam Trung Bộ',
      color: '#00B4D8', center: [14.6, 108.9], sea: false, order: 4, visible: true,
      elev: 150, elevLabel: 'Đồi núi thấp, nhiều núi ăn sát ra biển', temp: 26, pop: 230, rain: 1400, econTier: 3,
      econLabel: 'Kinh tế biển & du lịch',
      geo: 'Dải duyên hải từ Đà Nẵng đến Bình Thuận, có nhiều vịnh, đầm và bãi biển đẹp.',
      climate: 'Nắng nhiều hơn Bắc Bộ, mùa mưa lệch về thu – đông.',
      econ: 'Du lịch biển, đánh bắt hải sản, làm muối, cảng biển và đóng tàu.',
      crops: 'Dừa, mía, rau màu, nuôi tôm và cây ăn quả',
      ports: 'Cảng Tiên Sa, Liên Chiểu (Đà Nẵng), Nha Trang, Quy Nhơn, Cam Ranh',
      story: 'Dọc bờ biển, Robinson dạy Friday cách đọc nắng và gió. Họ ghé từng bãi cát, và Robinson giải thích vì sao mùa mưa ở đây đến muộn hơn phía Bắc.',
      gadget: 'Thuyền độc mộc', gadgetDesc: 'Robinson chèo thuyền dọc bờ biển, đếm những vịnh nhỏ và bãi cát trắng để Friday ghi lại.',
      image: 'assets/images/zones/dhntb.jpg', imageCaption: 'Bãi biển Đà Nẵng (ảnh minh họa, Pexels)'
    },
    {
      id: 'tn', code: 'TN', name: 'Tây Nguyên', short: 'Tây Nguyên',
      color: '#A66CFF', center: [13.4, 108.0], sea: false, order: 5, visible: true,
      elev: 700, elevLabel: 'Trung bình khoảng 500–800 m, các cao nguyên bằng và rộng', temp: 21, pop: 110, rain: 1900, econTier: 2,
      econLabel: 'Cây công nghiệp & thủy điện',
      geo: 'Các cao nguyên Kon Tum, Gia Lai, Đắk Lắk, Đắk Nông và Lâm Đồng.',
      climate: 'Mát quanh năm, phân rõ mùa mưa và mùa khô.',
      econ: 'Cà phê, cao su, hồ tiêu, chè, rừng và thủy điện.',
      crops: 'Cà phê, cao su, hồ tiêu, chè, bơ; rau ôn đới ở Đà Lạt',
      ports: 'Không có cảng biển; hàng xuất khẩu đi qua cảng Quy Nhơn và Cam Ranh',
      story: 'Trên các cao nguyên đỏ bazan, Robinson chỉ cho Friday những luống cà phê và hàng tiêu. Friday hỏi vì sao đất ở đây lại đỏ, và bài học bắt đầu từ đó.',
      gadget: 'Rìu và giỏ mây', gadgetDesc: 'Robinson dùng rìu để mở đường qua rừng, còn giỏ mây đựng cà phê và hồ tiêu thu hoạch được.',
      image: 'assets/images/zones/tn.jpg', imageCaption: 'Rừng thông Đà Lạt, Lâm Đồng (ảnh minh họa, Pexels)'
    },
    {
      id: 'dnb', code: 'DNB', name: 'Đông Nam Bộ', short: 'Đông Nam Bộ',
      color: '#FF6B6B', center: [11.2, 106.6], sea: false, order: 6, visible: true,
      elev: 100, elevLabel: 'Đồi thấp và thềm phù sa cổ, từ 50 đến 200 m', temp: 27, pop: 720, rain: 2000, econTier: 4,
      econLabel: 'Đầu tàu kinh tế phía Nam',
      geo: 'Từ TP. Hồ Chí Minh đến Bình Phước, Tây Ninh, Đồng Nai và Côn Đảo ngoài biển.',
      climate: 'Nóng quanh năm, hai mùa mưa – khô rõ rệt.',
      econ: 'Công nghiệp, dịch vụ, cảng biển, cao su, điều, dầu khí ngoài khơi.',
      crops: 'Cao su, điều, cà phê, hồ tiêu, mía, sầu riêng',
      ports: 'Cảng Cát Lái, Sài Gòn, Cái Mép – Thị Vải (Bà Rịa – Vũng Tàu)',
      story: 'Thành phố hiện ra bên sông Sài Gòn. Robinson mở bản đồ hải trình và chỉ cho Friday các cảng lớn, đồng thời giải thích vì sao nơi này phát triển nhanh.',
      gadget: 'Bản đồ hải trình', gadgetDesc: 'Robinson vẽ đường đi qua cảng, sông và ven biển, để cả nhóm biết cách đi lại không bị lạc.',
      image: 'assets/images/zones/dnb.jpg', imageCaption: 'Trung tâm TP. Hồ Chí Minh bên sông Sài Gòn (ảnh minh họa, Pexels)'
    },
    {
      id: 'dbscl', code: 'DBSCL', name: 'Đồng bằng sông Cửu Long', short: 'Đồng bằng sông Cửu Long',
      color: '#06D6A0', center: [9.9, 105.5], sea: false, order: 7, visible: true,
      elev: 2, elevLabel: 'Phần lớn thấp dưới 2 m so với mực nước biển', temp: 27, pop: 430, rain: 1700, econTier: 3,
      econLabel: 'Vựa lúa & thủy sản',
      geo: 'Châu thổ sông Mê Kông, từ Long An đến mũi Cà Mau.',
      climate: 'Nóng quanh năm, mưa nhiều; mùa khô chịu ảnh hưởng xâm nhập mặn.',
      econ: 'Vựa lúa lớn nhất cả nước, thủy sản, trái cây và nuôi trồng.',
      crops: 'Lúa (vựa lúa lớn nhất cả nước), trái cây miệt vườn, thủy sản',
      ports: 'Cảng Cần Thơ, Mỹ Thới (An Giang), Hòn Chông (Kiên Giang)',
      story: 'Trên sông Mê Kông, các chợ nổi đông vui từ sáng sớm. Robinson dạy Friday gọi tên trái cây và giải thích vì sao vùng này là vựa lúa của cả nước.',
      gadget: 'Xuồng nhỏ', gadgetDesc: 'Robinson chèo xuồng qua kênh rạch chằng chịt và ghé các chợ nổi trên sông.',
      image: 'assets/images/zones/dbscl.jpg', imageCaption: 'Chợ nổi trên sông Mê Kông (ảnh minh họa, Pexels)'
    },
    {
      id: 'hs', code: 'HS', name: 'Quần đảo Hoàng Sa', short: 'Hoàng Sa',
      color: '#FF9F1C', center: [16.5, 112.0], sea: true, radius: 90000, order: 8, visible: true,
      elev: 0, elevLabel: 'Đảo san hô nằm sát mực nước biển', temp: 27, pop: 0, rain: 1500, econTier: 1,
      econLabel: 'Kinh tế biển – ngư trường',
      geo: 'Quần đảo san hô ở giữa Biển Đông, thuộc chủ quyền Việt Nam.',
      climate: 'Khí hậu biển nhiệt đới, nóng ẩm, chịu gió mùa.',
      econ: 'Ngư trường truyền thống, nghiên cứu khoa học biển, bảo tồn hệ sinh thái san hô.',
      crops: 'Không canh tác; chỉ có cây bụi và cỏ biển trên đảo',
      ports: 'Không có cảng thương mại; tàu cá trú bão tại đảo khi cần',
      story: 'Dưới đáy biển là rặng san hô sặc sỡ. Robinson nhắc Friday rằng Hoàng Sa là quần đảo san hô thuộc chủ quyền Việt Nam, và cần được tìm hiểu, gìn giữ.',
      gadget: 'Kính đáy biển', gadgetDesc: 'Robinson soi xuống đáy biển để thấy rặng san hô và đàn cá, rồi ghi lại vị trí quần đảo.',
      image: 'assets/images/zones/hs.jpg', imageCaption: 'Rạn san hô nhiệt đới (ảnh minh họa, Pexels)'
    },
    {
      id: 'ts', code: 'TS', name: 'Quần đảo Trường Sa', short: 'Trường Sa',
      color: '#E63946', center: [10.1, 113.4], sea: true, radius: 260000, order: 9, visible: true,
      elev: 0, elevLabel: 'Đảo, bãi cạn và đá ngầm nằm sát mặt biển', temp: 27, pop: 0, rain: 1500, econTier: 1,
      econLabel: 'Ngư trường & tuyến hàng hải',
      geo: 'Quần đảo ngoài khơi phía Nam Biển Đông, thuộc chủ quyền Việt Nam.',
      climate: 'Khí hậu biển nhiệt đới, nóng ẩm quanh năm.',
      econ: 'Ngư trường, tuyến hàng hải quốc tế, nghiên cứu biển và dịch vụ hậu cần nghề cá.',
      crops: 'Rau xanh và cây bụi chịu mặn trên đảo; chủ yếu là thủy sản',
      ports: 'Không có cảng thương mại; tàu cá và tàu tiếp tế neo tại các đảo lớn',
      story: 'Giữa Biển Đông, Robinson chỉ cho Friday các đảo của quần đảo Trường Sa trên bản đồ. Ông nói rằng ngư dân coi biển như ngôi nhà thứ hai của mình.',
      gadget: 'La bàn', gadgetDesc: 'Robinson dùng la bàn để chỉ hướng giữa Biển Đông, nơi có các đảo nhỏ nằm rải rác.',
      image: 'assets/images/zones/ts.jpg', imageCaption: 'Đảo nhỏ giữa biển xanh (ảnh minh họa, Pexels)'
    }
  ].map(r => Object.assign({ archived: false, createdAt: iso(-60), updatedAt: iso(-60) }, r));

  /* ----------------------------- PLACES ----------------------------- */
  const places = [
    { id: 'fansipan', regionId: 'tdmnbb', name: 'Đỉnh Fansipan', lat: 22.3033, lon: 103.775, elevNum: 3143, elev: '3.143 m', desc: 'Đỉnh núi cao nhất Đông Dương, thuộc dãy Hoàng Liên Sơn, có cáp treo đưa khách lên tận nơi.', climate: 'Lạnh quanh năm, nhiệt độ thấp, thường có mây và sương', crops: 'Cây thuốc, lâm sản; chè Shan tuyết ở sườn núi thấp hơn', ports: 'Không có cảng; lên đỉnh bằng cáp treo từ Sa Pa', gadget: 'Thang mây', gadgetDesc: 'Bước lên thang mây và lên tới đỉnh núi cao nhất Đông Dương.' },
    { id: 'sapa', regionId: 'tdmnbb', name: 'Sa Pa', lat: 22.3363, lon: 103.8438, elevNum: 1550, elev: 'khoảng 1.500–1.600 m', desc: 'Thị trấn trên núi với ruộng bậc thang và bản làng người H\'Mông, Dao; mùa đông có sương mù, băng giá.', climate: 'Mát, mùa đông lạnh có sương muối, mưa nhiều vào mùa hè', crops: 'Lúa bậc thang, ngô, khoai tây, su hào, mận, lê', ports: 'Không có cảng; đi lại bằng đường bộ từ Lào Cai', gadget: 'Ống nhòm tầm xa', gadgetDesc: 'Nhìn thấy ruộng bậc thang trải dài tới tận chân trời.' },
    { id: 'dongvan', regionId: 'tdmnbb', name: 'Cao nguyên đá Đồng Văn', lat: 23.28, lon: 105.33, elevNum: 1000, elev: 'khoảng 1.000 m', desc: 'Công viên địa chất toàn cầu UNESCO với những dãy núi đá vôi trơ trọi và thung lũng nhỏ.', climate: 'Khô, lạnh về đêm và mùa đông; đá vôi thoát nước nhanh', crops: 'Ngô, đậu tương, lúa nương, cây thảo quả', ports: 'Không có cảng; đi lại bằng đường bộ qua Hà Giang', gadget: 'Kính lúp địa chất', gadgetDesc: 'Soi kỹ từng lớp đá để thấy dấu vết của hàng triệu năm.' },
    { id: 'halong', regionId: 'tdmnbb', name: 'Vịnh Hạ Long', lat: 20.9101, lon: 107.1839, elevNum: 0, elev: 'mặt biển', desc: 'Vịnh với hàng nghìn đảo đá vôi lớn nhỏ, là di sản thiên nhiên thế giới UNESCO.', climate: 'Nhiệt đới gió mùa, biển ấm, có bão vào mùa hè', crops: 'Không canh tác; nuôi ngao, cá và hải sản lồng bè', ports: 'Cảng Cái Lân (Quảng Ninh), bến tàu khách Hạ Long', gadget: 'Thuyền giấy', gadgetDesc: 'Gấp một chiếc thuyền giấy và lướt giữa hàng nghìn đảo đá.' },
    { id: 'hanoi', regionId: 'dbsh', name: 'Hà Nội', lat: 21.0285, lon: 105.8542, elevNum: 6, elev: 'vài mét so với mực nước biển', desc: 'Thủ đô nằm bên sông Hồng, trên đồng bằng phù sa thấp và bằng phẳng.', climate: 'Nhiệt đới gió mùa; mùa đông lạnh, mùa hè nóng ẩm', crops: 'Rau, hoa và cây cảnh ven đô', ports: 'Cảng sông Hà Nội; cảng biển gần nhất là Hải Phòng', gadget: 'Chìa khóa thời gian', gadgetDesc: 'Mở cánh cổng về các thời kỳ lịch sử của thủ đô nghìn năm tuổi.' },
    { id: 'trangan', regionId: 'dbsh', name: 'Tràng An (Ninh Bình)', lat: 20.2539, lon: 105.9083, elevNum: 5, elev: 'thấp, vùng núi đá vôi xen sông nước', desc: 'Quần thể danh thắng với núi đá vôi, sông nước và hang động, là di sản hỗn hợp UNESCO.', climate: 'Nhiệt đới gió mùa, nóng ẩm, mưa tập trung mùa hè', crops: 'Lúa nước, cây ăn quả trên đồng bằng ven núi', ports: 'Không có cảng biển; bến thuyền du lịch trên sông', gadget: 'Bút vẽ bản đồ', gadgetDesc: 'Vẽ lại đường thuyền luồn qua các hang đá.' },
    { id: 'phongnha', regionId: 'btb', name: 'Phong Nha – Kẻ Bàng', lat: 17.5917, lon: 106.2833, elevNum: 300, elev: 'vùng núi đá vôi, độ cao thay đổi', desc: 'Vườn quốc gia với hệ thống hang động karst lớn bậc nhất thế giới, được UNESCO công nhận.', climate: 'Nóng ẩm, mưa lớn vào cuối năm, rừng xanh quanh năm', crops: 'Lúa, sắn, cây ăn quả vùng đồi, cao su', ports: 'Các cảng gần nhất: Vũng Áng (Hà Tĩnh), Chân Mây (Thừa Thiên Huế)', gadget: 'Đèn soi hang động', gadgetDesc: 'Chiếu sáng cả một hang động rộng lớn chỉ bằng một chùm sáng.' },
    { id: 'hue', regionId: 'btb', name: 'Cố đô Huế', lat: 16.4637, lon: 107.5909, elevNum: 10, elev: 'vài mét so với mực nước biển', desc: 'Cố đô bên sông Hương với Đại Nội và các lăng tẩm, di sản văn hóa thế giới UNESCO.', climate: 'Nhiều mưa; mưa lớn và lũ thường xảy ra từ tháng 9 đến tháng 12', crops: 'Lúa, rau vườn, chuối, bưởi, cây ăn quả', ports: 'Cảng Chân Mây, cảng Thuận An', gadget: 'Máy ghi âm ký ức', gadgetDesc: 'Ghi lại tiếng chuông chùa và tiếng đàn ca Huế.' },
    { id: 'danang', regionId: 'dhntb', name: 'Đà Nẵng', lat: 16.0544, lon: 108.2022, elevNum: 10, elev: 'đồng bằng ven biển, thấp', desc: 'Thành phố ven biển với bãi biển dài và cây cầu sông Hàn nổi tiếng.', climate: 'Nắng nhiều, mùa mưa lệch về cuối năm, có bão', crops: 'Rau màu, cây ăn quả, muối và thủy sản ven biển', ports: 'Cảng Tiên Sa, cảng Liên Chiểu', gadget: 'Kính nhìn xa biển', gadgetDesc: 'Nhìn thấy tận chân trời, nơi những con tàu đang đi qua.' },
    { id: 'nhatrang', regionId: 'dhntb', name: 'Nha Trang', lat: 12.2388, lon: 109.1967, elevNum: 10, elev: 'ven biển, thấp', desc: 'Thành phố biển với vịnh đẹp và các đảo nhỏ, nổi tiếng về lặn ngắm san hô.', climate: 'Khô nắng, ít mưa, nắng nhiều quanh năm', crops: 'Dừa, mía, rau màu, nuôi tôm và cá', ports: 'Cảng Nha Trang (Ba Ngòi)', gadget: 'Bình dưỡng khí', gadgetDesc: 'Lặn xuống dưới rạn san hô mà không lo thiếu không khí.' },
    { id: 'dalat', regionId: 'tn', name: 'Đà Lạt', lat: 11.9404, lon: 108.4583, elevNum: 1500, elev: 'khoảng 1.500 m', desc: 'Thành phố cao nguyên mát quanh năm, nổi tiếng với rừng thông và hồ nước.', climate: 'Mát quanh năm, khí hậu ôn đới; mùa mưa từ tháng 5 đến tháng 10', crops: 'Rau ôn đới (cà rốt, xà lách), hoa, dâu tây, chè', ports: 'Không có cảng; hàng đi qua cảng Cam Ranh', gadget: 'Chăn ấm sương mù', gadgetDesc: 'Ủ ấm cả nhóm giữa một buổi sáng đầy sương.' },
    { id: 'bmt', regionId: 'tn', name: 'Buôn Ma Thuột', lat: 12.6667, lon: 108.05, elevNum: 470, elev: 'khoảng 470 m', desc: 'Thủ phủ cà phê của Việt Nam, nằm trên cao nguyên Đắk Lắk.', climate: 'Cao nguyên, nóng ẩm, phân rõ mùa mưa và mùa khô', crops: 'Cà phê, hồ tiêu, cao su, bơ', ports: 'Không có cảng biển; hàng đi qua cảng Quy Nhơn', gadget: 'Hạt giống thần kỳ', gadgetDesc: 'Gieo một hạt và nhìn thấy cả đồi cà phê lớn lên.' },
    { id: 'hcm', regionId: 'dnb', name: 'TP. Hồ Chí Minh', lat: 10.7769, lon: 106.7009, elevNum: 10, elev: 'thấp, gần mực nước biển', desc: 'Đô thị lớn nhất cả nước, nằm bên sông Sài Gòn, trung tâm kinh tế hàng đầu.', climate: 'Nóng quanh năm, hai mùa mưa – khô rõ rệt', crops: 'Rau, cây ăn quả (sầu riêng, bưởi), cây cảnh', ports: 'Cảng Cát Lái, cảng Sài Gòn, cảng Cần Giờ', gadget: 'Xe đạp thời gian', gadgetDesc: 'Đạp qua các thập niên để xem thành phố thay đổi thế nào.' },
    { id: 'condao', regionId: 'dnb', name: 'Côn Đảo', lat: 8.6827, lon: 106.608, elevNum: 100, elev: 'đồi núi thấp, ven biển', desc: 'Quần đảo ngoài khơi phía Nam, có rừng nguyên sinh và biển xanh trong Vườn quốc gia Côn Đảo.', climate: 'Nóng ẩm, biển đẹp, mùa mưa từ tháng 5 đến tháng 11', crops: 'Rừng nguyên sinh, cây ăn quả quy mô nhỏ', ports: 'Cảng Bến Đầm (Côn Đảo)', gadget: 'Đèn hải đăng bay', gadgetDesc: 'Soi đường cho tàu thuyền về bến an toàn giữa đêm.' },
    { id: 'cantho', regionId: 'dbscl', name: 'Cần Thơ', lat: 10.0452, lon: 105.7469, elevNum: 2, elev: 'thấp, dưới 2 m', desc: 'Thành phố lớn nhất đồng bằng sông Cửu Long, nổi tiếng với chợ nổi Cái Răng.', climate: 'Nóng ẩm, mưa nhiều, ngập theo mùa nước nổi', crops: 'Lúa, xoài, bưởi, măng cụt và trái cây miệt vườn', ports: 'Cảng Cần Thơ (cảng sông)', gadget: 'Thuyền buồm nổi', gadgetDesc: 'Mở buồm trên sông và ghé chợ nổi mà không cần bến.' },
    { id: 'camau', regionId: 'dbscl', name: 'Mũi Cà Mau', lat: 8.6, lon: 104.73, elevNum: 1, elev: 'thấp, bồi đắp ra biển', desc: 'Điểm cực Nam của đất liền Việt Nam, nơi rừng ngập mặn tiếp tục bồi đắp đất mới.', climate: 'Nóng ẩm, gió biển mạnh, chịu ảnh hưởng triều cường', crops: 'Tôm, cua, lúa, rừng ngập mặn (đước)', ports: 'Cảng cá và bến thuyền ở Năm Căn, Cà Mau', gadget: 'La bàn chỉ Nam', gadgetDesc: 'Chỉ đúng hướng cực Nam của Tổ quốc.' },
    { id: 'hs_phulam', regionId: 'hs', name: 'Đảo Phú Lâm', lat: 16.87, lon: 112.22, elevNum: 5, elev: 'rất thấp, chỉ vài mét so với mặt biển', desc: 'Đảo lớn nhất quần đảo Hoàng Sa, nằm ở nhóm An Vĩnh; nền đảo là san hô, xung quanh là rạn san hô và bãi cát trắng.', climate: 'Nóng ẩm quanh năm, chịu gió mùa đông bắc và bão trên Biển Đông', crops: 'Không canh tác; cỏ biển và cây bụi chịu mặn trên đảo', ports: 'Bến tàu trên nền san hô; tàu cá trú gió khi biển động nhẹ', gadget: 'Kính đáy biển', gadgetDesc: 'Nhìn xuyên mặt nước để thấy rạn san hô ôm quanh đảo.' },
    { id: 'hs_luoiliem', regionId: 'hs', name: 'Nhóm Lưỡi Liềm', lat: 16.32, lon: 111.72, elevNum: 0, elev: 'đảo, đá và bãi cạn sát mặt biển', desc: 'Vòng san hô hình lưỡi liềm ở phía tây quần đảo Hoàng Sa, gồm nhiều đảo nhỏ, đá và bãi cạn xếp thành cung.', climate: 'Biển hở, sóng và gió mạnh, nhiều dòng xoáy quanh rạn', crops: 'Không canh tác; ngư trường san hô giàu hải sản', ports: 'Không có cảng thương mại; tàu nhỏ neo trong đầm giữa vòng san hô', gadget: 'Bản đồ rạn san hô', gadgetDesc: 'Vẽ lại cung san hô hình lưỡi liềm và đếm các đảo nhỏ trên vòng.' },
    { id: 'ts_truongsalon', regionId: 'ts', name: 'Đảo Trường Sa Lớn', lat: 8.63, lon: 111.92, elevNum: 4, elev: 'đảo thấp, vài mét so với mặt biển', desc: 'Đảo tiêu biểu của quần đảo Trường Sa, có khu dân cư trên đảo, chùa và cột mốc chủ quyền; quanh đảo là rạn san hô và bãi cá.', climate: 'Nóng ẩm quanh năm, hai mùa gió rõ rệt, có bão', crops: 'Rau xanh và cây chịu mặn trên đảo; nguồn lợi hải sản là chính', ports: 'Bến tàu trên nền san hô, nơi tàu cá và tàu tiếp tế neo đậu', gadget: 'La bàn biển Đông', gadgetDesc: 'Giữ đúng hướng giữa biển khơi để tìm thấy đảo.' },
    { id: 'ts_sinhton', regionId: 'ts', name: 'Đảo Sinh Tồn', lat: 8.92, lon: 113.62, elevNum: 4, elev: 'đảo thấp, quanh năm gió biển', desc: 'Đảo nằm trong cụm Sinh Tồn, là điểm tựa cho ngư dân đánh bắt dài ngày giữa Biển Đông.', climate: 'Khí hậu biển nhiệt đới, nắng nhiều, mùa mưa từ tháng 5 đến tháng 10', crops: 'Rau và cây chịu mặn trên đảo; ngư trường rộng bao quanh', ports: 'Vũng neo tránh bão tự nhiên cho tàu cá', gadget: 'Cờ tín hiệu', gadgetDesc: 'Báo hiệu để đoàn tàu cá tìm được vũng neo khi biển động.' },
    { id: 'ts_songtutay', regionId: 'ts', name: 'Đảo Song Tử Tây', lat: 11.47, lon: 114.33, elevNum: 6, elev: 'đảo thấp, cao hơn mặt biển vài mét', desc: 'Đảo ở rìa phía bắc quần đảo Trường Sa, có đèn biển và trạm quan trắc thời tiết giữa Biển Đông.', climate: 'Biển hở, gió mạnh; là nơi sớm nhận tín hiệu của áp thấp và bão', crops: 'Cỏ và cây bụi chịu mặn, không có đất canh tác', ports: 'Bến nhỏ cho tàu tiếp tế; đèn biển là mốc nhận diện từ xa', gadget: 'Ống nhòm tầm xa', gadgetDesc: 'Từ ngọn đèn biển, Robinson nhìn thấy cả một vùng trời nước.' }
  ].map((p, i) => Object.assign({ status: 'published', order: i + 1, createdAt: iso(-50), updatedAt: iso(-50) }, p));

  /* ---------------------- LAYERS & LAYER DATA ---------------------- */
  const mapLayers = [
    {
      id: 'layer_terrain', code: 'terrain', name: 'Địa hình', color: '#B9783F', order: 1, active: true, builtin: true,
      palette: ['#D9F2C9', '#F4EEA8', '#E8C27A', '#B9783F', '#8A3B26'],
      labels: ['0–200 m', '200–500 m', '500–1.000 m', '1.000–2.000 m', 'Trên 2.000 m'],
      description: 'Độ cao trung bình của từng vùng: núi cao phía Bắc và Tây Nguyên, đồng bằng thấp ở hai đầu đất nước.',
      createdAt: iso(-60), updatedAt: iso(-60)
    },
    {
      id: 'layer_climate', code: 'climate', name: 'Khí hậu', color: '#E76F51', order: 2, active: true, builtin: true,
      palette: ['#8ECAE6', '#FFD166', '#F4A259', '#E76F51'],
      labels: ['Dưới 20°C', '20–23,5°C', '23,5–25,5°C', 'Trên 25,5°C'],
      description: 'Nhiệt độ trung bình năm (ước tính) — càng lên cao càng mát, càng vào nam càng nóng.',
      createdAt: iso(-60), updatedAt: iso(-60)
    },
    {
      id: 'layer_population', code: 'population', name: 'Dân cư', color: '#E9C77A', order: 3, active: true, builtin: true,
      palette: ['#3f5b55', '#6f9a8a', '#e9c77a', '#d9735a'],
      labels: ['Dưới 150 người/km²', '150–400 người/km²', '400–800 người/km²', 'Trên 800 người/km²'],
      description: 'Mật độ dân số (ước tính): tập trung rất cao ở hai vùng đồng bằng và đô thị lớn.',
      createdAt: iso(-60), updatedAt: iso(-60)
    },
    {
      id: 'layer_economy', code: 'economy', name: 'Kinh tế', color: '#4F9D9A', order: 4, active: true, builtin: true,
      palette: ['#5b6f8a', '#4f9d9a', '#e9c77a', '#f08a5d'],
      labels: ['Kinh tế biển – đảo', 'Nông – lâm – thủy sản', 'Công nghiệp – dịch vụ năng động', 'Trung tâm kinh tế lớn'],
      description: 'Tính chất kinh tế nổi bật của mỗi vùng: từ ngư trường, nông lâm nghiệp đến trung tâm công nghiệp – dịch vụ.',
      createdAt: iso(-60), updatedAt: iso(-60)
    }
  ];

  const bandOfElev = (m) => { let i = 0; const bands = [200, 500, 1000, 2000]; while (i < bands.length && m >= bands[i]) i++; return i; };
  const binOfTemp = (t) => { let i = 0; const bins = [20, 23.5, 25.5]; while (i < bins.length && t >= bins[i]) i++; return i; };
  const binOfPop = (p) => (p <= 0 ? 0 : p < 150 ? 0 : p < 400 ? 1 : p < 800 ? 2 : 3);
  const layerData = [];
  let ldSeq = 0;
  regions.forEach((r) => {
    layerData.push({ id: 'ld_' + (++ldSeq), layerId: 'layer_terrain', regionId: r.id, value: r.elevLabel, level: bandOfElev(r.elev) + 1, note: 'Độ cao trung bình ước tính ' + r.elev + ' m', updatedAt: iso(-30) });
    layerData.push({ id: 'ld_' + (++ldSeq), layerId: 'layer_climate', regionId: r.id, value: 'TB ' + String(r.temp).replace('.', ',') + '°C · mưa ~' + r.rain + ' mm/năm', level: binOfTemp(r.temp) + 1, note: r.climate, updatedAt: iso(-30) });
    layerData.push({ id: 'ld_' + (++ldSeq), layerId: 'layer_population', regionId: r.id, value: r.pop === 0 ? 'Không có dân thường trú' : '~' + r.pop + ' người/km²', level: binOfPop(r.pop) + 1, note: r.pop === 0 ? 'Chỉ có bộ đội và ngư dân tới lui theo mùa' : 'Mật độ dân số ước tính', updatedAt: iso(-30) });
    layerData.push({ id: 'ld_' + (++ldSeq), layerId: 'layer_economy', regionId: r.id, value: r.econLabel, level: r.econTier, note: r.econ, updatedAt: iso(-30) });
  });

  /* ----------------------------- LESSONS ----------------------------- */
  const lessons = [
    {
      id: 'ls_tdmnbb', title: 'Miền núi phía Bắc: cao hơn nên lạnh hơn', regionId: 'tdmnbb',
      summary: 'Địa hình chia cắt mạnh và độ cao lớn tạo nên mùa đông lạnh nhất cả nước.',
      content: 'Trung du và miền núi Bắc Bộ là vùng rộng lớn nhất cả nước, gồm hai tiểu vùng Đông Bắc và Tây Bắc, có dãy Hoàng Liên Sơn với đỉnh Fansipan cao 3.143 m. Địa hình chia cắt mạnh, độ cao trung bình khoảng 700 m.\n\nCũng vì địa hình cao và nằm ở phía bắc nên đây là vùng có mùa đông lạnh nhất nước, vùng cao có sương muối, băng giá. Khí hậu lạnh và đất núi tạo thế mạnh cho chè, quế, cây ăn quả ôn đới (mận, lê, đào), khai thác khoáng sản và thủy điện.\n\nHãy bật lớp Địa hình rồi lớp Khí hậu trên bản đồ: nơi nào càng sẫm màu (càng cao) thì càng lạnh — đó là quy luật "lên cao 100 m, nhiệt độ giảm khoảng 0,6°C".',
      layerCodes: ['terrain', 'climate', 'economy'], placeIds: ['fansipan', 'sapa', 'dongvan', 'halong'],
      status: 'published', order: 1, createdBy: 'u_teacher', createdAt: iso(-25), updatedAt: iso(-20)
    },
    {
      id: 'ls_dbsh', title: 'Phù sa và vựa lúa đồng bằng sông Hồng', regionId: 'dbsh',
      summary: 'Đất thấp dưới 10 m, phù sa màu mỡ, mật độ dân cư cao nhất nước.',
      content: 'Đồng bằng sông Hồng là vùng đất thấp dưới 10 m, được phù sa của hệ thống sông Hồng và sông Thái Bình bồi đắp qua hàng nghìn năm. Đất phù sa màu mỡ, nguồn nước dồi dào và khí hậu nhiệt đới gió mùa bốn mùa rõ rệt tạo điều kiện thâm canh lúa nước, rau màu và cây ăn quả.\n\nTrên nền nông nghiệp trù phú, Hà Nội và Hải Phòng trở thành hai cực công nghiệp – dịch vụ lớn, kéo theo mật độ dân số cao nhất cả nước (ước tính hơn 1.400 người/km²).\n\nBật lớp Dân cư và lớp Kinh tế để thấy mối liên hệ: đất tốt — nước tốt — dân đông — kinh tế phát triển.',
      layerCodes: ['terrain', 'population', 'economy'], placeIds: ['hanoi', 'trangan'],
      status: 'published', order: 2, createdBy: 'u_teacher', createdAt: iso(-24), updatedAt: iso(-19)
    },
    {
      id: 'ls_btb', title: 'Dải Trường Sơn và hang động karst', regionId: 'btb',
      summary: 'Đất hẹp, dài, dốc ra biển; sông ngắn và dốc; giàu hang động, di sản.',
      content: 'Bắc Trung Bộ là dải đất hẹp và dài từ Thanh Hóa đến Thừa Thiên Huế, phía tây tựa vào dãy Trường Sơn, phía đông giáp Biển Đông. Địa hình dốc về phía biển khiến sông ngòi ở đây thường ngắn và dốc, mùa mưa lũ tập trung vào cuối năm, thường kèm bão.\n\nThiên nhiên khắc nghiệt nhưng giàu tài nguyên: Phong Nha – Kẻ Bàng nổi tiếng với hang động karst, cố đô Huế là di sản văn hóa thế giới, các cảng Nghi Sơn, Vũng Áng, Chân Mây mở ra hướng phát triển kinh tế biển.\n\nThử bật lớp Địa hình và lớp Khí hậu cùng lúc: dãy Trường Sơn chắn gió, khiến mưa lớn dồn về sườn đón gió phía đông.',
      layerCodes: ['terrain', 'climate', 'economy'], placeIds: ['phongnha', 'hue'],
      status: 'published', order: 3, createdBy: 'u_teacher', createdAt: iso(-23), updatedAt: iso(-18)
    },
    {
      id: 'ls_dhntb', title: 'Nắng gió duyên hải Nam Trung Bộ', regionId: 'dhntb',
      summary: 'Nhiều nắng, mưa lệch về thu – đông; thế mạnh kinh tế biển và du lịch.',
      content: 'Duyên hải Nam Trung Bộ trải dài từ Đà Nẵng đến Bình Thuận, có đường bờ biển đẹp với nhiều vịnh, bãi cát trắng và bán đảo. Núi ăn sát ra biển chia cắt đồng bằng thành những dải nhỏ hẹp.\n\nKhí hậu nắng nhiều, mùa mưa lệch về thu – đông, thuận lợi cho du lịch biển, đánh bắt hải sản, làm muối và các cảng nước sâu như Tiên Sa, Cam Ranh, Quy Nhơn.\n\nSo sánh với Bắc Trung Bộ trên lớp Khí hậu: cùng nằm ven biển miền Trung nhưng mùa mưa của duyên hải Nam Trung Bộ đến muộn hơn.',
      layerCodes: ['climate', 'economy'], placeIds: ['danang', 'nhatrang'],
      status: 'published', order: 4, createdBy: 'u_teacher', createdAt: iso(-22), updatedAt: iso(-17)
    },
    {
      id: 'ls_tn', title: 'Cao nguyên đất đỏ Tây Nguyên', regionId: 'tn',
      summary: 'Cao nguyên badan rộng lớn, khí hậu mát quanh năm, thủ phủ cà phê.',
      content: 'Tây Nguyên gồm các cao nguyên badan rộng lớn như Kon Tum, Gia Lai, Đắk Lắk, Đắk Nông và Lâm Đồng, nằm ở độ cao trung bình 500–800 m. Đất đỏ bazan màu mỡ cùng khí hậu mát quanh năm, phân rõ mùa mưa – mùa khô là điều kiện lý tưởng cho cây công nghiệp lâu năm.\n\nNhờ độ cao, những nơi như Đà Lạt có nhiệt độ trung bình khoảng 21°C, mát hơn hẳn các tỉnh đồng bằng cùng vĩ độ. Đây là bài học rõ nhất cho mối quan hệ giữa địa hình và khí hậu.\n\nHãy bật lớp Địa hình và lớp Khí hậu cạnh nhau để kiểm chứng: cùng vĩ độ với Đồng bằng sông Cửu Long nhưng Tây Nguyên mát hơn hẳn.',
      layerCodes: ['terrain', 'climate', 'economy'], placeIds: ['dalat', 'bmt'],
      status: 'published', order: 5, createdBy: 'u_teacher', createdAt: iso(-21), updatedAt: iso(-16)
    },
    {
      id: 'ls_dnb', title: 'Động lực kinh tế Đông Nam Bộ', regionId: 'dnb',
      summary: 'Đồi thấp, vị trí thuận lợi, cảng lớn — đầu tàu công nghiệp và dịch vụ.',
      content: 'Đông Nam Bộ gồm TP. Hồ Chí Minh và các tỉnh Bình Phước, Tây Ninh, Đồng Nai, Bà Rịa – Vũng Tàu cùng Côn Đảo. Địa hình chủ yếu là đồi thấp và thềm phù sa cổ cao 50–200 m, đất đỏ bazan màu mỡ.\n\nVị trí thuận lợi bên sông Sài Gòn và vùng vịnh kín gió, lại có các cảng lớn như Cát Lái, Cái Mép – Thị Vải, biến nơi đây thành đầu tàu kinh tế: công nghiệp, dịch vụ, xuất nhập khẩu và khai thác dầu khí.\n\nBật lớp Dân cư và lớp Kinh tế: mật độ dân số cao đi kèm với mức độ phát triển kinh tế cao nhất cả nước.',
      layerCodes: ['terrain', 'population', 'economy'], placeIds: ['hcm', 'condao'],
      status: 'published', order: 6, createdBy: 'u_teacher', createdAt: iso(-20), updatedAt: iso(-15)
    },
    {
      id: 'ls_dbscl', title: 'Châu thổ sông Mê Kông – vựa lúa cả nước', regionId: 'dbscl',
      summary: 'Đất thấp dưới 2 m, sông nước chằng chịt, vựa lúa và thủy sản lớn nhất.',
      content: 'Đồng bằng sông Cửu Long là phần hạ lưu châu thổ sông Mê Kông, gồm 13 tỉnh thành từ Long An đến mũi Cà Mau. Phần lớn diện tích thấp dưới 2 m so với mực nước biển, sông ngòi kênh rạch chằng chịt.\n\nKhí hậu nóng quanh năm, mưa nhiều; mùa khô chịu ảnh hưởng xâm nhập mặn. Nhờ phù sa màu mỡ, đây là vựa lúa lớn nhất cả nước, đồng thời phát triển thủy sản, trái cây miệt vườn và du lịch chợ nổi.\n\nBật lớp Địa hình: gần như toàn bộ vùng này nằm ở bậc thấp nhất (0–200 m) — cũng là vùng dễ bị tổn thương nhất khi nước biển dâng.',
      layerCodes: ['terrain', 'population', 'economy'], placeIds: ['cantho', 'camau'],
      status: 'published', order: 7, createdBy: 'u_teacher', createdAt: iso(-19), updatedAt: iso(-14)
    },
    {
      id: 'ls_hs', title: 'Hoàng Sa – quần đảo san hô giữa Biển Đông', regionId: 'hs',
      summary: 'Quần đảo san hô thuộc chủ quyền Việt Nam, ngư trường và nghiên cứu biển.',
      content: 'Quần đảo Hoàng Sa nằm ở giữa Biển Đông, là quần đảo san hô thuộc chủ quyền Việt Nam. Các đảo, bãi cạn, đá ngầm nằm sát mực nước biển, xung quanh là những rạn san hô nhiều màu sắc.\n\nVùng biển quanh quần đảo là ngư trường truyền thống của ngư dân, đồng thời có giá trị lớn cho nghiên cứu khoa học biển và bảo tồn hệ sinh thái san hô. Mỗi học sinh hôm nay hiểu về Hoàng Sa là thêm một người gìn giữ chủ quyền thiêng liêng của Tổ quốc.',
      layerCodes: ['economy', 'terrain'], placeIds: ['hs_phulam', 'hs_luoiliem'],
      status: 'published', order: 8, createdBy: 'u_teacher', createdAt: iso(-18), updatedAt: iso(-13)
    },
    {
      id: 'ls_ts', title: 'Trường Sa – ngư trường và tuyến hàng hải', regionId: 'ts',
      summary: 'Quần đảo ngoài khơi phía nam Biển Đông, gắn với ngư dân và hàng hải quốc tế.',
      content: 'Quần đảo Trường Sa nằm ngoài khơi phía nam Biển Đông, gồm nhiều đảo, bãi cạn và đá ngầm thuộc chủ quyền Việt Nam. Khí hậu biển nhiệt đới nóng ẩm quanh năm.\n\nTrường Sa nằm trên tuyến hàng hải quốc tế quan trọng, là ngư trường lớn và điểm hậu cần nghề cá. Ngư dân coi biển đảo như ngôi nhà thứ hai, còn thế hệ học sinh hôm nay học để hiểu và gìn giữ chủ quyền thiêng liêng.',
      layerCodes: ['economy', 'climate'], placeIds: ['ts_truongsalon', 'ts_sinhton', 'ts_songtutay'],
      status: 'published', order: 9, createdBy: 'u_teacher', createdAt: iso(-17), updatedAt: iso(-12)
    },
    {
      id: 'ls_draft', title: 'Ghi chú ôn tập: So sánh 7 vùng kinh tế', regionId: 'dbsh',
      summary: 'Bản nháp đang soạn — bảng so sánh nhanh địa hình, khí hậu, kinh tế.',
      content: 'Đang soạn: bảng so sánh 7 vùng kinh tế theo các tiêu chí địa hình – khí hậu – dân cư – kinh tế, kèm sơ đồ tư duy cho học sinh ôn thi.',
      layerCodes: ['terrain', 'climate'], placeIds: ['hanoi'],
      status: 'draft', order: 10, createdBy: 'u_teacher', createdAt: iso(-1), updatedAt: iso(-1)
    }
  ];

  /* -------------------------- QUIZ QUESTIONS -------------------------- */
  const quizQuestions = [];
  const addQ = (q) => quizQuestions.push(Object.assign({ id: 'q_' + (quizQuestions.length + 1), status: 'published', difficulty: 'medium', createdAt: iso(-40) }, q));
  const mc = (regionId, question, options, answer, explanation, difficulty) => addQ({ regionId, type: 'mc', question, options, answer, explanation, difficulty: difficulty || 'medium' });
  const tf = (regionId, question, answerBool, explanation) => addQ({ regionId, type: 'tf', question, options: ['Đúng', 'Sai'], answer: answerBool ? 0 : 1, explanation, difficulty: 'easy' });
  const imgQ = (regionId, question, options, answer, explanation) => addQ({ regionId, type: 'image', question, options, answer, explanation, image: 'assets/images/zones/' + regionId + '.jpg', difficulty: 'easy' });

  mc('tdmnbb', 'Đỉnh Fansipan cao khoảng bao nhiêu mét?', ['2.913 m', '3.143 m', '1.600 m', '2.500 m'], 1, 'Fansipan cao 3.143 m, thuộc dãy Hoàng Liên Sơn — đỉnh cao nhất Đông Dương.');
  mc('tdmnbb', 'Đặc điểm mùa đông nổi bật ở vùng núi phía Bắc là gì?', ['Nóng bức quanh năm', 'Băng giá, sương muối ở vùng cao', 'Không có mùa đông', 'Chỉ có mưa vào mùa đông'], 1, 'Vùng núi phía Bắc có mùa đông lạnh nhất cả nước, vùng cao có sương muối và băng giá.');
  tf('tdmnbb', 'Đỉnh Fansipan cao hơn 3.000 m.', true, 'Đúng, Fansipan cao 3.143 m.');
  imgQ('tdmnbb', 'Quan sát ảnh, cảnh quan này thuộc vùng nào?', ['Trung du và miền núi Bắc Bộ', 'Đồng bằng sông Hồng', 'Tây Nguyên', 'Duyên hải Nam Trung Bộ'], 0, 'Đỉnh Fansipan (Lào Cai) thuộc dãy Hoàng Liên Sơn — Trung du và miền núi Bắc Bộ.');

  mc('dbsh', 'Đồng bằng sông Hồng được bồi đắp chủ yếu bởi?', ['Phù sa sông Hồng và sông Thái Bình', 'Băng hà', 'Núi lửa', 'Cát từ sa mạc'], 0, 'Phù sa của hai hệ thống sông Hồng và sông Thái Bình đã tạo nên đồng bằng.');
  mc('dbsh', 'Thủ đô Hà Nội nằm bên dòng sông nào?', ['Sông Hương', 'Sông Hồng', 'Sông Mê Kông', 'Sông Đồng Nai'], 1, 'Hà Nội nằm bên sông Hồng, trên đồng bằng phù sa thấp và bằng phẳng.');
  tf('dbsh', 'Đồng bằng sông Hồng được bồi đắp chủ yếu bởi phù sa sông Mê Kông.', false, 'Sai, phù sa chủ yếu đến từ sông Hồng và sông Thái Bình.');
  imgQ('dbsh', 'Quan sát ảnh, cảnh quan này thuộc vùng nào?', ['Đồng bằng sông Hồng', 'Tây Nguyên', 'Bắc Trung Bộ', 'Đồng bằng sông Cửu Long'], 0, 'Cánh đồng lúa rộng lớn là hình ảnh đặc trưng của Đồng bằng sông Hồng.');

  mc('btb', 'Dải Trường Sơn sát biển tạo nên đặc điểm gì ở Bắc Trung Bộ?', ['Dải đất hẹp, dài và sông ngắn, dốc', 'Đồng bằng rộng nhất cả nước', 'Không có sông', 'Toàn đồi cát'], 0, 'Trường Sơn sát biển khiến dải đất hẹp và sông ở đây thường ngắn, dốc.');
  mc('btb', 'Phong Nha – Kẻ Bàng nổi tiếng nhờ điều gì?', ['Hệ thống hang động karst', 'Ruộng bậc thang', 'Rừng ngập mặn', 'Cao nguyên badan'], 0, 'Phong Nha – Kẻ Bàng nổi tiếng với hệ thống hang động karst được UNESCO công nhận.');
  tf('btb', 'Dải Trường Sơn sát biển khiến các sông ở Bắc Trung Bộ thường ngắn và dốc.', true, 'Đúng, nên sông ở đây thường ngắn và dốc.');
  imgQ('btb', 'Quan sát ảnh, cảnh quan này thuộc vùng nào?', ['Bắc Trung Bộ', 'Trung du và miền núi Bắc Bộ', 'Đông Nam Bộ', 'Tây Nguyên'], 0, 'Hang động karst Quảng Bình là cảnh quan tiêu biểu của Bắc Trung Bộ.');

  mc('dhntb', 'Khí hậu duyên hải Nam Trung Bộ có đặc điểm nào?', ['Nắng nhiều, mùa mưa lệch về thu – đông', 'Băng giá quanh năm', 'Mưa đều cả năm, không có nắng', 'Khí hậu ôn đới'], 0, 'Duyên hải Nam Trung Bộ nắng nhiều, mưa lệch về thu – đông.');
  mc('dhntb', 'Nha Trang nổi tiếng với hoạt động nào?', ['Trượt tuyết', 'Lặn ngắm san hô', 'Leo núi đá', 'Đua ngựa'], 1, 'Nha Trang nổi tiếng với lặn ngắm san hô và các vịnh đẹp.');
  tf('dhntb', 'Duyên hải Nam Trung Bộ có mùa mưa lệch về thu – đông.', true, 'Đúng, nắng nhiều và mưa đến cuối năm.');
  imgQ('dhntb', 'Quan sát ảnh, bãi biển này thuộc vùng nào?', ['Duyên hải Nam Trung Bộ', 'Đồng bằng sông Hồng', 'Tây Nguyên', 'Bắc Trung Bộ'], 0, 'Bãi biển Đà Nẵng là hình ảnh đặc trưng của duyên hải Nam Trung Bộ.');

  mc('tn', 'Cao nguyên badan rộng lớn nằm ở vùng nào?', ['Tây Nguyên', 'Đông Nam Bộ', 'Đồng bằng sông Cửu Long', 'Trung du Bắc Bộ'], 0, 'Các cao nguyên badan rộng lớn nằm ở Tây Nguyên.');
  mc('tn', 'Cây công nghiệp nổi tiếng nhất của Buôn Ma Thuột là gì?', ['Cà phê', 'Lúa mì', 'Dừa', 'Mía'], 0, 'Buôn Ma Thuột được gọi là thủ phủ cà phê của Việt Nam.');
  tf('tn', 'Tây Nguyên có các cao nguyên badan rộng lớn.', true, 'Đúng, đất đỏ badan là đặc trưng của Tây Nguyên.');
  imgQ('tn', 'Quan sát ảnh, cảnh quan này thuộc vùng nào?', ['Tây Nguyên', 'Đông Nam Bộ', 'Bắc Trung Bộ', 'Trung du và miền núi Bắc Bộ'], 0, 'Rừng thông Đà Lạt nằm trên cao nguyên Lâm Đồng — Tây Nguyên.');

  mc('dnb', 'TP. Hồ Chí Minh nằm bên dòng sông nào?', ['Sông Hồng', 'Sông Sài Gòn', 'Sông Tiền', 'Sông Hương'], 1, 'TP. Hồ Chí Minh nằm bên sông Sài Gòn.');
  mc('dnb', 'Địa hình chủ yếu của Đông Nam Bộ là gì?', ['Đồi thấp và đất đỏ bazan', 'Đồng bằng châu thổ thấp', 'Toàn núi cao', 'Hoang mạc cát'], 0, 'Đông Nam Bộ chủ yếu là đồi thấp và thềm phù sa cổ, đất đỏ bazan.');
  tf('dnb', 'TP. Hồ Chí Minh nằm bên sông Hồng.', false, 'Sai, thành phố nằm bên sông Sài Gòn.');
  imgQ('dnb', 'Quan sát ảnh, đô thị này thuộc vùng nào?', ['Đông Nam Bộ', 'Đồng bằng sông Cửu Long', 'Duyên hải Nam Trung Bộ', 'Tây Nguyên'], 0, 'Trung tâm TP. Hồ Chí Minh bên sông Sài Gòn — Đông Nam Bộ.');

  mc('dbscl', 'Đồng bằng sông Cửu Long được bồi đắp chủ yếu bởi sông nào?', ['Sông Hồng', 'Sông Mê Kông', 'Sông Thu Bồn', 'Sông Ba'], 1, 'Phù sa sông Mê Kông tạo nên châu thổ Đồng bằng sông Cửu Long.');
  mc('dbscl', 'Chợ nổi nổi tiếng ở Cần Thơ là?', ['Chợ nổi Cái Răng', 'Chợ Bến Thành', 'Chợ Đồng Xuân', 'Chợ Hàn'], 0, 'Chợ nổi Cái Răng nằm ở Cần Thơ, rất đông vui từ sáng sớm.');
  tf('dbscl', 'Đồng bằng sông Cửu Long là vựa lúa lớn nhất cả nước.', true, 'Đúng, đây là vựa lúa lớn nhất cả nước.');
  imgQ('dbscl', 'Quan sát ảnh, chợ nổi trên sông này thuộc vùng nào?', ['Đồng bằng sông Cửu Long', 'Đồng bằng sông Hồng', 'Đông Nam Bộ', 'Bắc Trung Bộ'], 0, 'Chợ nổi trên sông Mê Kông là nét đặc trưng của Đồng bằng sông Cửu Long.');

  mc('hs', 'Hoàng Sa là gì?', ['Quần đảo san hô thuộc chủ quyền Việt Nam', 'Một dãy núi ngầm', 'Một hồ nước ngọt', 'Đảo núi lửa đang hoạt động'], 0, 'Hoàng Sa là quần đảo san hô thuộc chủ quyền Việt Nam.');
  mc('hs', 'Hoàng Sa nằm ở đâu?', ['Biển Đông', 'Vịnh Bắc Bộ', 'Vịnh Thái Lan', 'Ấn Độ Dương'], 0, 'Hoàng Sa nằm ở giữa Biển Đông.');
  tf('hs', 'Hoàng Sa là quần đảo san hô thuộc chủ quyền Việt Nam.', true, 'Đúng, Hoàng Sa là quần đảo san hô thuộc chủ quyền Việt Nam.');
  imgQ('hs', 'Rạn san hô trong ảnh gắn với đặc điểm tự nhiên của quần đảo nào?', ['Quần đảo Hoàng Sa', 'Tây Nguyên', 'Đồng bằng sông Hồng', 'Bắc Trung Bộ'], 0, 'Hoàng Sa là quần đảo san hô với những rạn san hô nhiều màu sắc.');

  mc('ts', 'Trường Sa là gì?', ['Quần đảo ngoài khơi phía Nam Biển Đông, thuộc chủ quyền Việt Nam', 'Một dãy núi cao', 'Một cao nguyên', 'Một bán đảo'], 0, 'Trường Sa là quần đảo ngoài khơi phía Nam Biển Đông, thuộc chủ quyền Việt Nam.');
  mc('ts', 'Trường Sa nằm ở vùng nào?', ['Biển Đông', 'Vịnh Bắc Bộ', 'Đồng bằng sông Hồng', 'Cao nguyên Lâm Đồng'], 0, 'Trường Sa nằm ở Biển Đông.');
  tf('ts', 'Trường Sa nằm ở vùng biển phía Nam Biển Đông.', true, 'Đúng, Trường Sa nằm ở phía Nam Biển Đông.');
  imgQ('ts', 'Hình ảnh đảo nhỏ giữa biển xanh gợi đến quần đảo nào?', ['Quần đảo Trường Sa', 'Đông Nam Bộ', 'Tây Nguyên', 'Đồng bằng sông Cửu Long'], 0, 'Trường Sa gồm nhiều đảo nhỏ, bãi cạn nằm rải rác giữa Biển Đông.');

  /* --------------------------- ASSIGNMENTS --------------------------- */
  const assignments = [
    { id: 'asg_1', title: 'Phân tích địa hình và khí hậu Tây Nguyên', regionId: 'tn', description: 'Trình bày đặc điểm địa hình (các cao nguyên badan) và khí hậu của Tây Nguyên. Giải thích vì sao Đà Lạt mát quanh năm dù nằm ở phía nam. Độ dài tối thiểu 80 từ.', deadline: iso(5, 23, 59), maxScore: 10, status: 'open', createdBy: 'u_teacher', createdAt: iso(-4) },
    { id: 'asg_2', title: 'Vì sao Đồng bằng sông Hồng là vùng trọng điểm lúa nước?', regionId: 'dbsh', description: 'Nêu ít nhất 3 điều kiện tự nhiên thuận lợi (đất, nước, khí hậu) và 1 điều kiện kinh tế – xã hội. Độ dài tối thiểu 70 từ.', deadline: iso(2, 23, 59), maxScore: 10, status: 'open', createdBy: 'u_teacher', createdAt: iso(-3) },
    { id: 'asg_3', title: 'Trình bày thế mạnh kinh tế biển của Duyên hải Nam Trung Bộ', regionId: 'dhntb', description: 'Lấy ví dụ về du lịch biển, cảng biển, đánh bắt – nuôi trồng hải sản. Độ dài tối thiểu 80 từ.', deadline: iso(9, 23, 59), maxScore: 10, status: 'open', createdBy: 'u_teacher', createdAt: iso(-2) },
    { id: 'asg_4', title: 'So sánh địa hình Bắc Trung Bộ và Tây Nguyên', regionId: 'btb', description: 'Lập bảng hoặc đoạn văn so sánh độ cao, hướng dốc, sông ngòi và khí hậu giữa hai vùng. Độ dài tối thiểu 80 từ.', deadline: iso(7, 23, 59), maxScore: 10, status: 'open', createdBy: 'u_teacher', createdAt: iso(-2) },
    { id: 'asg_5', title: 'Viết đoạn văn về chủ quyền biển đảo Việt Nam', regionId: 'ts', description: 'Trình bày vị trí, vai trò của các quần đảo Hoàng Sa, Trường Sa và trách nhiệm của học sinh. Độ dài tối thiểu 80 từ.', deadline: iso(14, 23, 59), maxScore: 10, status: 'open', createdBy: 'u_teacher', createdAt: iso(-1) },
    { id: 'asg_6', title: 'Vựa lúa đồng bằng sông Cửu Long trước thách thức xâm nhập mặn', regionId: 'dbscl', description: 'Phân tích nguyên nhân và hậu quả của xâm nhập mặn, đề xuất 2 giải pháp. Độ dài tối thiểu 80 từ.', deadline: iso(-3, 23, 59), maxScore: 10, status: 'closed', createdBy: 'u_teacher', createdAt: iso(-12) }
  ];

  /* --------------------------- SUBMISSIONS --------------------------- */
  const submissions = [
    { id: 'sub_1', assignmentId: 'asg_1', userId: 'u_student', studentName: 'Trần Minh Huyền', className: '12A1', content: 'Tây Nguyên gồm các cao nguyên badan rộng lớn như Kon Tum, Gia Lai, Đắk Lắk, Đắk Nông, Lâm Đồng với độ cao trung bình 500–800 m. Đất đỏ bazan màu mỡ, khí hậu mát quanh năm và phân hai mùa mưa – khô rõ rệt. Đà Lạt nằm trên cao nguyên Lâm Đồng ở độ cao khoảng 1.500 m nên nhiệt độ trung bình chỉ khoảng 21°C, mát hơn hẳn các tỉnh đồng bằng cùng vĩ độ: càng lên cao không khí càng loãng, nhiệt độ càng giảm (khoảng 0,6°C mỗi 100 m).', status: 'pending', score: null, feedback: '', submittedAt: ago(20), gradedAt: null, gradedBy: null },
    { id: 'sub_2', assignmentId: 'asg_2', userId: 'u_student', studentName: 'Trần Minh Huyền', className: '12A1', content: 'Đồng bằng sông Hồng có đất phù sa màu mỡ do sông Hồng và sông Thái Bình bồi đắp, địa hình thấp dưới 10 m rất bằng phẳng, nguồn nước dồi dào và khí hậu nhiệt đới gió mùa bốn mùa rõ rệt, mùa hè nóng ẩm mưa nhiều. Về kinh tế – xã hội, dân cư đông, lao động dồi dào và thị trường tiêu thụ lớn, hệ thống thủy lợi phát triển, lại có thủ đô Hà Nội và cảng Hải Phòng nên rất thuận lợi cho thâm canh lúa nước.', status: 'graded', score: 8.5, feedback: 'Lập luận tốt, nêu đủ điều kiện tự nhiên và xã hội. Em bổ sung thêm ví dụ về ba vụ mùa trong năm để bài thuyết phục hơn nhé.', submittedAt: iso(-3, 20, 15), gradedAt: iso(-2, 10, 30), gradedBy: 'u_teacher' },
    { id: 'sub_3', assignmentId: 'asg_4', userId: 'u_student', studentName: 'Trần Minh Huyền', className: '12A1', content: 'Bắc Trung Bộ là dải đất hẹp, phía tây là Trường Sơn, phía đông là biển. Tây Nguyên là các cao nguyên badan rộng lớn. Cả hai vùng đều có địa hình cao.', status: 'returned', score: null, feedback: 'Em cần nêu rõ hơn đặc điểm khí hậu và thủy văn của Bắc Trung Bộ (mưa lũ cuối năm, sông ngắn và dốc). Hãy bổ sung và nộp lại nhé!', submittedAt: ago(30), gradedAt: ago(26), gradedBy: 'u_teacher' },
    { id: 'sub_4', assignmentId: 'asg_1', userId: 'u_s2', studentName: 'Lê Anh Tuấn', className: '12A1', content: 'Tây Nguyên nằm ở phía nam Trung Bộ, gồm các cao nguyên badan xếp tầng rộng lớn. Nhờ độ cao 500–800 m nên khí hậu mát quanh năm, mùa mưa và mùa khô rõ rệt. Đất đỏ bazan thích hợp cà phê, hồ tiêu, cao su. Đà Lạt ở độ cao 1.500 m nên mát cả mùa hè.', status: 'pending', score: null, feedback: '', submittedAt: ago(16), gradedAt: null, gradedBy: null },
    { id: 'sub_5', assignmentId: 'asg_1', userId: 'u_s3', studentName: 'Phạm Thu Trang', className: '12A1', content: 'Địa hình Tây Nguyên gồm các cao nguyên badan rộng lớn và tương đối bằng phẳng, độ cao trung bình 500–800 m. Khí hậu cận xích đạo, mát quanh năm, phân hai mùa mưa – khô. Đà Lạt nằm ở độ cao 1.500 m thuộc cao nguyên Lâm Đồng nên nhiệt độ trung bình khoảng 21°C. Nguyên nhân: lên cao 100 m nhiệt độ giảm 0,6°C; ngoài ra Đà Lạt còn nằm ở vùng núi cao được bao quanh bởi rừng thông.', status: 'graded', score: 9, feedback: 'Phân tích rất tốt, lập luận chặt chẽ về quan hệ độ cao – nhiệt độ. Tiếp tục phát huy!', submittedAt: iso(-3, 21, 5), gradedAt: iso(-2, 11, 0), gradedBy: 'u_teacher' },
    { id: 'sub_6', assignmentId: 'asg_2', userId: 'u_s2', studentName: 'Lê Anh Tuấn', className: '12A1', content: 'Đồng bằng sông Hồng có đất phù sa màu mỡ, bằng phẳng, nguồn nước dồi dào từ sông Hồng và sông Thái Bình, khí hậu nhiệt đới gió mùa. Dân cư đông đúc nên có nhiều lao động và thị trường tiêu thụ.', status: 'graded', score: 7.5, feedback: 'Đủ ý cơ bản. Cần nêu rõ hơn vai trò của hệ thống thủy lợi và việc thâm canh tăng vụ.', submittedAt: iso(-3, 19, 40), gradedAt: iso(-2, 10, 50), gradedBy: 'u_teacher' },
    { id: 'sub_7', assignmentId: 'asg_2', userId: 'u_s4', studentName: 'Hoàng Gia Bảo', className: '12A1', content: 'Vùng ĐBSH được phù sa sông Hồng và sông Thái Bình bồi đắp nên đất màu mỡ. Địa hình thấp và bằng phẳng, khí hậu bốn mùa cho phép trồng được nhiều vụ lúa trong năm.', status: 'pending', score: null, feedback: '', submittedAt: ago(12), gradedAt: null, gradedBy: null },
    { id: 'sub_8', assignmentId: 'asg_3', userId: 'u_s5', studentName: 'Vũ Khánh Linh', className: '12A2', content: 'Duyên hải Nam Trung Bộ có đường bờ biển dài, nhiều vịnh và bãi tắm đẹp như Đà Nẵng, Nha Trang nên du lịch biển phát triển mạnh. Vùng còn có các cảng nước sâu Tiên Sa, Cam Ranh, Quy Nhơn thuận lợi cho đánh bắt và xuất khẩu hải sản. Người dân làm muối, nuôi tôm cá.', status: 'pending', score: null, feedback: '', submittedAt: ago(10), gradedAt: null, gradedBy: null },
    { id: 'sub_9', assignmentId: 'asg_4', userId: 'u_s6', studentName: 'Đỗ Minh Quân', className: '12A2', content: 'Bắc Trung Bộ: địa hình hẹp và dài, phía tây cao (Trường Sơn), phía đông thấp ra biển, sông ngắn và dốc, mưa lũ cuối năm. Tây Nguyên: các cao nguyên badan rộng lớn, bằng phẳng hơn, sông chảy về các vùng lân cận, khí hậu mát quanh năm, hai mùa rõ rệt.', status: 'graded', score: 8, feedback: 'So sánh khá đầy đủ. Chú ý trình bày thành bảng cho rõ ràng hơn.', submittedAt: iso(-4, 21, 30), gradedAt: iso(-3, 9, 15), gradedBy: 'u_teacher' },
    { id: 'sub_10', assignmentId: 'asg_6', userId: 'u_s2', studentName: 'Lê Anh Tuấn', className: '12A1', content: 'Xâm nhập mặn ở ĐBSCL do mùa khô kéo dài, nước sông Mê Kông về ít, triều cường và nước biển dâng. Hậu quả là thiếu nước ngọt, đất nhiễm mặn, giảm năng suất lúa. Giải pháp: trữ nước ngọt trong mùa mưa, chuyển đổi cơ cấu cây trồng chịu mặn, vận hành hợp lý hệ thống cống.', status: 'graded', score: 9, feedback: 'Bài làm tốt, giải pháp hợp lý và có tính khả thi.', submittedAt: iso(-6, 20, 0), gradedAt: iso(-5, 14, 20), gradedBy: 'u_teacher' },
    { id: 'sub_11', assignmentId: 'asg_5', userId: 'u_s3', studentName: 'Phạm Thu Trang', className: '12A1', content: 'Hoàng Sa và Trường Sa là hai quần đảo thuộc chủ quyền Việt Nam, nằm giữa Biển Đông. Đây là ngư trường truyền thống của ngư dân, có ý nghĩa quan trọng về kinh tế biển, quốc phòng và tuyến hàng hải quốc tế. Là học sinh, em cần học tốt địa lý, tìm hiểu về biển đảo và tuyên truyền để mọi người cùng hiểu, cùng gìn giữ chủ quyền thiêng liêng của Tổ quốc.', status: 'graded', score: 9.5, feedback: 'Đoạn văn hay, cảm xúc và đúng trọng tâm. Rất tốt!', submittedAt: iso(-2, 20, 45), gradedAt: iso(-1, 8, 30), gradedBy: 'u_teacher' },
    { id: 'sub_12', assignmentId: 'asg_1', userId: 'u_s7', studentName: 'Bùi Ngọc Mai', className: '12A2', content: 'Tây Nguyên có địa hình cao nguyên badan rộng lớn, khí hậu mát quanh năm, Đà Lạt mát vì nằm trên cao nguyên cao 1.500 m.', status: 'pending', score: null, feedback: '', submittedAt: ago(5), gradedAt: null, gradedBy: null }
  ];

  /* --------------------------- PROGRESS --------------------------- */
  const progress = [];
  let pgSeq = 0;
  const pushProg = (userId, regionId, type, targetId, when) => progress.push({ id: 'pg_' + (++pgSeq), userId, regionId, type, targetId, createdAt: when || iso(-10) });

  // Demo student
  [['tn', '2026-12-10'], ['dbsh', '2026-12-08'], ['dnb', '2026-12-12']].forEach(([r], i) => pushProg('u_student', r, 'region', r, iso(-6 + i)));
  ['dalat', 'bmt', 'hanoi', 'hcm'].forEach((p, i) => pushProg('u_student', places.find(x => x.id === p).regionId, 'place', p, iso(-6 + i, 10, 20)));

  const others = [
    ['u_s2', ['tn', 'dbsh', 'btb', 'dnb', 'dhntb'], ['dalat', 'bmt', 'hanoi', 'trangan', 'hcm', 'phongnha', 'hue', 'danang']],
    ['u_s3', ['tn', 'dbsh', 'btb', 'dnb', 'dbscl', 'tdmnbb'], ['dalat', 'bmt', 'hanoi', 'phongnha', 'hue', 'hcm', 'cantho', 'camau', 'fansipan', 'sapa']],
    ['u_s4', ['dbsh', 'dnb'], ['hanoi', 'hcm']],
    ['u_s5', ['tn', 'dhntb', 'dnb'], ['dalat', 'danang', 'nhatrang', 'hcm']],
    ['u_s6', ['btb', 'tn', 'dbsh'], ['phongnha', 'hue', 'dalat', 'hanoi']],
    ['u_s7', ['tn'], ['dalat']],
    ['u_s8', ['dbscl', 'dnb', 'dbsh', 'tn'], ['cantho', 'camau', 'hcm', 'condao', 'hanoi', 'dalat']],
    ['u_s9', ['tdmnbb', 'dbsh', 'btb'], ['fansipan', 'sapa', 'dongvan', 'halong', 'hanoi', 'hue']],
    ['u_s10', ['dbscl'], ['cantho']]
  ];
  others.forEach(([uid, rs, ps], idx) => {
    rs.forEach((r, i) => pushProg(uid, r, 'region', r, iso(-9 + (idx % 3), 8, i * 5)));
    ps.forEach((p, i) => pushProg(uid, places.find(x => x.id === p).regionId, 'place', p, iso(-8 + (idx % 3), 9, i * 4)));
  });

  /* -------------------------- QUIZ RESULTS -------------------------- */
  const quizResults = [];
  let qrSeq = 0;
  const pushQuiz = (userId, userName, regionId, score, total, durationSec, when) => {
    const region = regions.find(r => r.id === regionId);
    quizResults.push({ id: 'qr_' + (++qrSeq), userId, userName, regionId, regionName: region ? region.name : regionId, score, total, percent: Math.round(100 * score / total), durationSec, createdAt: when });
  };
  pushQuiz('u_student', 'Trần Minh Huyền', 'tdmnbb', 3, 4, 88, ago(52));
  pushQuiz('u_student', 'Trần Minh Huyền', 'tn', 4, 4, 75, ago(28));
  pushQuiz('u_student', 'Trần Minh Huyền', 'dbsh', 3, 4, 96, ago(26));
  pushQuiz('u_student', 'Trần Minh Huyền', 'dnb', 2, 4, 110, ago(3));
  const classQuiz = [
    ['u_s2', 'Lê Anh Tuấn', [['tn', 4, 4, 80], ['dbsh', 3, 4, 95], ['btb', 3, 4, 88], ['dnb', 4, 4, 70], ['dhntb', 4, 4, 77]]],
    ['u_s3', 'Phạm Thu Trang', [['tn', 4, 4, 66], ['dbsh', 4, 4, 81], ['btb', 4, 4, 72], ['dnb', 3, 4, 91], ['dbscl', 4, 4, 69], ['tdmnbb', 4, 4, 74]]],
    ['u_s4', 'Hoàng Gia Bảo', [['dbsh', 4, 4, 84]]],
    ['u_s5', 'Vũ Khánh Linh', [['tn', 3, 4, 90], ['dhntb', 3, 4, 86], ['dnb', 2, 4, 104]]],
    ['u_s6', 'Đỗ Minh Quân', [['btb', 4, 4, 79], ['tn', 3, 4, 83]]],
    ['u_s7', 'Bùi Ngọc Mai', [['tn', 2, 4, 118]]],
    ['u_s8', 'Ngô Thành Nam', [['dbscl', 4, 4, 73], ['dnb', 3, 4, 89], ['dbsh', 3, 4, 92], ['tn', 3, 4, 85]]],
    ['u_s9', 'Dương Hải Yến', [['tdmnbb', 4, 4, 71], ['dbsh', 4, 4, 68], ['btb', 3, 4, 90]]]
  ];
  classQuiz.forEach(([uid, name, list], idx) => {
    list.forEach(([rid, s, t, d], i) => pushQuiz(uid, name, rid, s, t, d, iso(-7 + idx + 0.01 * i, 15, (i * 7) % 60)));
  });

  /* ------------------------- NOTIFICATIONS ------------------------- */
  const notifications = [
    { id: 'nt_1', userId: '*', title: 'Chào mừng đến với GeoAtlas!', body: 'Hành trình "Robinson & Friday" bắt đầu. Hãy mở bản đồ và chọn vùng đất đầu tiên để khám phá nhé.', type: 'info', link: 'student-map.html', createdAt: iso(-2, 8, 0) },
    { id: 'nt_2', userId: '*', title: 'Đã có bài tập mới', body: 'Giáo viên vừa giao 6 bài tập cho khối 12. Xem hạn nộp và hoàn thành đúng hạn nhé.', type: 'info', link: 'student-submission.html', createdAt: iso(-1, 9, 30) },
    { id: 'nt_3', userId: 'u_student', title: 'Bài tập đã được chấm', body: 'Bài "Vì sao Đồng bằng sông Hồng là vùng trọng điểm lúa nước?" đạt 8.5/10. Xem nhận xét chi tiết của giáo viên.', type: 'success', link: 'student-submission.html', createdAt: iso(-2, 10, 35) },
    { id: 'nt_4', userId: 'u_student', title: 'Bài làm cần bổ sung', body: 'Bài "So sánh địa hình Bắc Trung Bộ và Tây Nguyên" được trả lại để làm lại. Đọc kỹ nhận xét và nộp lại em nhé.', type: 'warning', link: 'student-submission.html', createdAt: ago(5) },
    { id: 'nt_5', userId: '*', title: 'Quiz vùng biển đảo đã sẵn sàng', body: 'Bộ câu hỏi ôn tập Hoàng Sa – Trường Sa vừa được thêm vào ngân hàng quiz. Thử sức ngay!', type: 'info', link: 'student-quiz.html', createdAt: ago(8) },
    { id: 'nt_6', userId: 'u_teacher', title: '5 bài nộp đang chờ chấm', body: 'Học sinh đã nộp bài tập các vùng Tây Nguyên, Đồng bằng sông Hồng... Hãy chấm điểm và gửi phản hồi.', type: 'info', link: 'teacher-assignment.html', createdAt: ago(2) },
    { id: 'nt_7', userId: 'u_admin', title: 'Tài khoản giảng viên mới đang chờ duyệt', body: 'Lê Hoàng Anh vừa đăng ký tài khoản giảng viên. Hãy vào Quản lý tài khoản để duyệt hoặc từ chối.', type: 'warning', link: 'admin-user-management.html', createdAt: ago(4) },
    { id: 'nt_8', userId: '*', title: 'Lịch bảo trì hệ thống', body: 'Hệ thống sẽ bảo trì định kỳ vào 23:00 Chủ nhật hằng tuần. Trong thời gian này dữ liệu demo trên trình duyệt vẫn hoạt động bình thường.', type: 'info', link: 'notifications.html', createdAt: iso(-6, 17, 0) }
  ];

  /* ---------------------------- AUDIT LOGS ---------------------------- */
  const auditLogs = [
    { id: 'au_1', userId: 'u_teacher', userName: 'Nguyễn Minh Đức', role: 'teacher', action: 'Giao bài tập', detail: 'Vựa lúa đồng bằng sông Cửu Long trước thách thức xâm nhập mặn', createdAt: iso(-12, 9, 10) },
    { id: 'au_2', userId: 'u_teacher', userName: 'Nguyễn Minh Đức', role: 'teacher', action: 'Đăng bài học', detail: 'Châu thổ sông Mê Kông – vựa lúa cả nước', createdAt: iso(-14, 15, 20) },
    { id: 'au_3', userId: 'u_student', userName: 'Trần Minh Huyền', role: 'student', action: 'Đăng nhập', detail: 'Học sinh · 12A1', createdAt: ago(28) },
    { id: 'au_4', userId: 'u_student', userName: 'Trần Minh Huyền', role: 'student', action: 'Làm quiz', detail: 'Đông Nam Bộ · 2/4', createdAt: ago(3) },
    { id: 'au_5', userId: 'u_student', userName: 'Trần Minh Huyền', role: 'student', action: 'Nộp bài', detail: 'Phân tích địa hình và khí hậu Tây Nguyên', createdAt: ago(20) },
    { id: 'au_6', userId: 'u_teacher', userName: 'Nguyễn Minh Đức', role: 'teacher', action: 'Chấm bài', detail: 'Phạm Thu Trang · Phân tích địa hình và khí hậu Tây Nguyên · 9/10', createdAt: iso(-2, 11, 0) },
    { id: 'au_7', userId: 'u_teacher', userName: 'Nguyễn Minh Đức', role: 'teacher', action: 'Trả lại bài', detail: 'Trần Minh Huyền · So sánh địa hình Bắc Trung Bộ và Tây Nguyên', createdAt: ago(26) },
    { id: 'au_8', userId: 'u_admin', userName: 'Nguyễn Quốc Việt', role: 'admin', action: 'Cập nhật cấu hình', detail: 'Bật đăng ký tài khoản mới · Năm học 2026 – 2027', createdAt: iso(-15, 8, 45) },
    { id: 'au_9', userId: 'u_admin', userName: 'Nguyễn Quốc Việt', role: 'admin', action: 'Khóa tài khoản', detail: 'hocsinh10@geoatlas.vn · Lý Đức Thịnh (vi phạm nội quy lớp học)', createdAt: iso(-9, 14, 5) },
    { id: 'au_10', userId: 'u_s3', userName: 'Phạm Thu Trang', role: 'student', action: 'Đăng ký', detail: 'Học sinh · 12A1', createdAt: iso(-38, 10, 0) },
    { id: 'au_11', userId: 'u_teacher3', userName: 'Lê Hoàng Anh', role: 'teacher', action: 'Đăng ký', detail: 'Giảng viên · Địa lý 10C1', createdAt: ago(5) },
    { id: 'au_12', userId: 'u_teacher', userName: 'Nguyễn Minh Đức', role: 'teacher', action: 'Soạn bài học', detail: 'Bản nháp: Ghi chú ôn tập: So sánh 7 vùng kinh tế', createdAt: iso(-1, 16, 40) }
  ];

  /* ----------------------------- SETTINGS ----------------------------- */
  const settings = {
    id: 'settings',
    courseName: 'Robinson và bài học địa lý Việt Nam',
    courseIntro: 'Sau nhiều năm sống một mình trên đảo hoang, thầy giáo Robinson dạy Friday về địa lý Việt Nam, từ đỉnh Fansipan đến Trường Sa. Mỗi vùng có một công cụ riêng để mở, và mỗi chặng đường là một bài học để ghi nhớ.',
    allowRegistration: true,
    schoolYear: '2026 – 2027',
    updatedAt: iso(-15)
  };

  window.GEO_SEED = {
    version: 4,
    seededAt: new Date(NOW).toISOString(),
    settings,
    users, regions, places, mapLayers, layerData, lessons, quizQuestions,
    quizResults, assignments, submissions, progress, notifications, auditLogs
  };
})();
