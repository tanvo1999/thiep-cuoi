/* =====================================================================
   THÔNG TIN THIỆP CƯỚI: muốn đổi nội dung thì sửa ở đây

   • Dòng nào không dùng thì để trống '' là thiệp tự ẩn dòng đó.
   • Ngày viết 'ngày/tháng/năm', giờ viết 'giờ:phút'.
     Thứ, ngày âm lịch, tờ lịch và đếm ngược thiệp tự tính.
   • Chỗ nào còn dấu ngoặc vuông [ ] là chưa điền: góc trên thiệp sẽ hiện
     nhãn "Bản nháp" kèm danh sách. Điền hết, nhãn tự mất.

   • Tạo link có tên từng khách: mở trang tao-link.html.

   Tên, ngày, giờ, tên lễ hiện ra khi gửi link qua Zalo, Messenger nằm ở đầu file index.html:
   đổi ở đây thì nhớ đổi cả ở đó.
   ===================================================================== */

window.THIEP = {

  /* ---------- Chú rể, cô dâu ---------- */
  chuRe: {
    ten:    'Minh Tân',              // tên gọi, hiện thật to trên thiệp
    hoTen:  'Võ Minh Tân',
    vaiVe:  'Trưởng nam',
    cha:    'Võ Thanh Dũng',         // không cần gõ chữ "Ông"
    me:     'Nguyễn Thị Tuyết',      // không cần gõ chữ "Bà"
    diaChi: 'Ấp Tân Quới, Đồng Khởi, Vĩnh Long (Bến Tre)'
  },

  coDau: {
    ten:    'Hồng Thơm',
    hoTen:  'Bùi Thị Hồng Thơm',
    vaiVe:  'Út nữ',
    cha:    'Bùi Văn Nguyên',
    me:     'Võ Thị Thu Thúy',
    diaChi: 'Ấp Hiệp Lợi, Mỹ Thuận, An Giang'
  },

  /* ---------- Hôn lễ ----------
     Có thêm lễ hay tiệc khác thì chép nguyên khối { ... }, dán xuống dưới, cách nhau dấu phẩy.
     nha:   'trai' = lễ của nhà trai, 'gai' = lễ của nhà gái, '' = lễ chung.
            Link tạo ở trang tao-link.html có chọn Nhà trai (hoặc Nhà gái) thì chỉ thấy lễ của
            nhà đó và lễ chung. Link thường thì thấy hết.
     chinh: true = ngày này được lấy làm ngày cưới ở đầu thiệp, tờ lịch, đếm ngược.
     amLich: chỉ dùng cho máy đời quá cũ. Máy khác thiệp tự tính; đổi ngày thì sửa cả dòng này.
     banDo: dán link Google Maps thì thiệp hiện nút "Chỉ đường".
            Nhà hàng để trống thì thiệp tự tìm theo tên. Tư gia để trống thì không có nút,
            vì tìm theo tên ấp rất dễ dẫn khách đi sai chỗ.
     toaDo: dãy số toạ độ trên Google Maps (bấm giữ vào đúng chỗ, chép dãy số hiện ra) thì
            thiệp hiện khung bản đồ. Để trống '' là không hiện khung.                   */
  suKien: [
    {
      ten: 'Lễ Tân Hôn',
      nha: '',
      chinh: true,
      ngay: '17/01/2027', gio: '11:00', ghiChu: '',
      amLich: '10 tháng 12 năm Bính Ngọ',
      noi: 'Tư gia nhà trai',
      diaChi: 'Ấp Tân Quới, Đồng Khởi, Vĩnh Long (Bến Tre)',
      banDo: 'https://maps.app.goo.gl/zZomc11n5CyaJN1U7',
      toaDo: '10.127338, 106.344948'
    }
  ],

  /* ---------- Xác nhận tham dự và lời chúc ----------
     noiNhan: nơi nhận câu trả lời của khách. Để trống '' thì thiệp ẩn cả phần này.
              Dán link Google vào đây (https://script.google.com/macros/s/.../exec) thì câu
              trả lời vào thẳng bảng tính của bạn. Cách tạo link ghi ở đầu file google-trang-tinh.js.
              Nếu đặt thiệp trên hosting có PHP thì ghi 'loi-chuc.php' và chép kèm file đó.  */
  noiNhan: 'https://script.google.com/macros/s/AKfycbxX-XAcf40gt93Kh5W0EVDHQeRE9xArLmOJsNQqqzYYzRy0R0nkVYS2jMB0gcoXYUrj/exec',
  hanTraLoi: '',                     // xin khách trả lời trước ngày này. Vd: '10/01/2027'
  hienLoiChuc: true,                 // false = lời chúc chỉ hai bạn đọc, không hiện trên thiệp

  /* ---------- Số điện thoại để khách gọi, hiện ở cuối thiệp ---------- */
  lienHe: [
    { ten: 'Chú rể', soDienThoai: '' },
    { ten: 'Cô dâu', soDienThoai: '' }
  ],

  /* ---------- Nhạc nền ----------
     Phát khi khách bấm "Mở thiệp". Đổi bài: chép file vào thư mục nhac rồi sửa tên.
     Để trống '' là không có nhạc.                                               */
  nhac: 'nhac/em-dong-y.m4a'
};
