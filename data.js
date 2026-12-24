/* Tám nhân vật, năm vũ trụ.
   MAT: vị trí tâm hai mắt trong hình (phần chiều ngang, phần chiều dọc), hệ số phóng, tỉ lệ ngang/dọc.
   Nhờ vậy mắt của cùng một người luôn nằm trên một đường ở cả năm dải. */
const NHAN_VAT = {
  luke:  { ten: 'Luke',   mau: '#8eaee3', cau: 'Riina. Hai chữ i.', vai: ['Chỗ nào sai là thấy trước người ta', 'ATK 620, DEF 240, SPD 405', 'Năm ba, trưởng CLB kiếm đạo', 'Cựu thần Chiến Tranh', 'Thiên Thần, Sao Chửi'] },
  clevia:{ ten: 'Clevia', mau: '#d4697e', cau: 'Phòng em hôm nay ồn hơn cả năm ngoái cộng lại ạ.', vai: ['Chạm vào ổ khoá nào, ổ khoá đó mở', 'ATK 640, DEF 360, SPD 300', 'Năm hai, phòng 307', 'Người phàm, biệt danh thần Deadline', 'Ma Vương, Sao Dzậy'] },
  leon:  { ten: 'Leon',   mau: '#b4c2d0', cau: 'Ô kê con dê.', vai: ['Ít lời, sòng phẳng, tay cầm xích', 'ATK 900, DEF 280, SPD 310', 'Năm tư, khuân đồ lấy tiền', 'Thần Đã Xem', 'Lễ Tân Guild, Sao Cũng Được'] },
  sylvie:{ ten: 'Sylvie', mau: '#f2946a', cau: 'tiền tao trả sau', vai: ['Giúp ai cũng có giá', 'ATK 620, DEF 120, SPD 510', 'Năm nhất, có sổ ghi nợ', 'Thần Tài hạng bét', 'Thần Đèn, Sao Kê'] },
  riina: { ten: 'Riina',  mau: '#f0dca8', cau: 'chị khen hay chê đấy', vai: ['Cây ô vừa là khiên vừa là lưỡi dao', 'ATK 920, DEF 240, SPD 290', 'Năm nhất, trèo giường không cần thang', 'Thần Cá Tháng Tư', 'Đại Tiên Tri, Sao Sao á'] },
  silas: { ten: 'Silas',  mau: '#9cc79a', cau: 'ba, tôi thích nhóm chat', vai: ['Đấu tập thì chẳng mấy ai thắng được', 'ATK 680, DEF 180, SPD 490', 'Năm tư, trưởng ban tự quản', 'Thần Hóng Chuyện', 'Sát Thủ, Sao Nói Hoài Vậy'] },
  noah:  { ten: 'Noah',   mau: '#ff6a72', cau: 'Em đặt một ly trà sữa được không ạ', vai: ['Song sinh, đứa đứng trước nửa bước', 'ATK 980, DEF 140, SPD 370', 'Năm nhất, phòng 405', 'Thần Sửa Chữa, đụng đâu hỏng đó', 'Quản Gia Hoàng Gia, Sao Hoả'] },
  noid:  { ten: 'Noid',   mau: '#f0525c', cau: 'Tao có nói gì đâu.', vai: ['Song sinh, đứa nép sau vai anh', 'ATK 640, DEF 280, SPD 460', 'Năm nhất, hơn thua với anh từng phút', 'Thần Wifi, chuyên trốn họp', 'Anh Hùng Được Chọn, Sao Đâu'] }
};
const MAT = {
  pa:{clevia:[0.4775,0.25,0.82,0.6667],luke:[0.4619,0.1667,1.3,0.6667],leon:[0.6064,0.1465,1.18,0.6667],silas:[0.5333,0.2273,0.83,0.7418],sylvie:[0.4454,0.2668,0.76,0.9139],riina:[0.4644,0.2648,0.92,0.7638],noah:[0.4962,0.2552,0.87,0.9034],noid:[0.5082,0.2485,0.88,0.8948]},
  dc:{ clevia:[.50,.38,1,720/1008], luke:[.48,.35,1,720/1008], leon:[.56,.33,1,720/1008], silas:[.485,.325,1,720/1008], sylvie:[.45,.36,1,720/1008], riina:[.52,.39,1,720/1008], noah:[.49,.39,1,720/1008], noid:[.48,.40,1,720/1008] },
  ac:{clevia:[0.5564,0.3057,0.8977,0.5022],luke:[0.5471,0.3054,0.9785,0.4951],leon:[0.533,0.3251,1.0318,0.4793],silas:[0.5301,0.2809,1.0,0.5168],sylvie:[0.4267,0.3257,1.0327,0.6162],riina:[0.6391,0.3545,1.0309,0.6384],noah:[0.5448,0.2912,1.0318,0.4661],noid:[0.5019,0.2866,1.0309,0.4427]},
  hd:{clevia:[0.5284,0.271,0.9048,0.4996],luke:[0.4811,0.3391,1.0282,0.4783],leon:[0.5291,0.3439,1.0487,0.4385],silas:[0.5374,0.356,1.0672,0.4177],sylvie:[0.5008,0.3156,0.9871,0.5464],riina:[0.4905,0.3348,1.0291,0.5247],noah:[0.513,0.3339,1.0572,0.4376],noid:[0.5292,0.364,1.1011,0.3922]},
  vs:{clevia:[0.5097,0.3918,1.0822,0.6723],luke:[0.5673,0.4121,1.0441,0.5586],leon:[0.5482,0.3486,1.0236,0.548],silas:[0.5345,0.3535,1.0236,0.5888],sylvie:[0.5292,0.2847,0.9707,0.6975],riina:[0.4814,0.2651,1.0423,0.6423],noah:[0.6399,0.2802,1.0441,0.6092],noid:[0.437,0.3382,1.0636,0.6809]},
};
const G = 'https://frioscrt.github.io/';
const VU_TRU = {
  pa:{ ten:'Project Artos 07', moi:'Nhìn vào mắt tụi nó', loi:'Clevia nhặt được một tấm thẻ trong hẻm. Từ tối đó, ổ khoá nào cô chạm vào cũng tự bật mở.', them:'Truyện chữ, 34 chương', nut:[['Đọc truyện', G+'project-artos-07/']] },
  dc:{ ten:'Deadly Card', moi:'Xem đủ 19 lá', loi:'Game đấu bài chơi thẳng trên trình duyệt. Đánh với máy, hoặc mở phòng rủ bạn vào.', them:'19 nhân vật, miễn phí', nut:[['Vào bàn', G+'artos-deadly-card/']] },
  ac:{ ten:'After Curfew', moi:'Vào nhóm chat toà B', loi:'Chín người, một toà nhà, thang máy hỏng từ năm 2023.', them:'', nut:[['Đọc truyện chữ', G+'artos-universes/after-curfew/'],['Đọc comic', G+'artos-universes/after-curfew-comic/']] },
  hd:{ ten:'Hội Đồng Phạm', moi:'Nghe đọc tội bảy vị thần', loi:'Bảy vị thần không ai thờ bị đá xuống trần đi làm thêm. Clevia là người bình thường duy nhất.', them:'Comic, 18 chương', nut:[['Đọc comic', G+'artos-universes/hoi-dong-pham-comic/']] },
  vs:{ ten:'Vườn Sao Chổi', moi:'Mở cuốn tập', loi:'Tám đứa, một cuốn tập, toàn chuyện ngớ ngẩn. Đọc xong truyện nào thì chơi luôn trò của truyện đó.', them:'14 truyện, 41 trò', nut:[['Vào vườn', G+'artos-universes/vuon-sao-choi/']] }
};
const THU_TU = ['mo','luke','pa','clevia','dc','leon','ac','sylvie','hd','riina','vs','silas','noah','noid'];
