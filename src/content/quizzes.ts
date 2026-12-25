// Câu hỏi kiểm tra cuối mỗi buổi, soạn theo nội dung giáo trình V4.
export type Question = { q: string; options: string[]; answer: number; explain: string };

export const PASS_SCORE = 3; // đạt khi đúng ít nhất 3/4 câu

export const quizzes: Record<number, Question[]> = {
  1: [
    {
      q: 'Hố par 4, bạn đánh tổng cộng 5 gậy. Điểm của hố là gì?',
      options: ['Par', 'Bogey', 'Birdie', 'Double bogey'],
      answer: 1,
      explain: 'Bogey là nhiều hơn par 1 gậy.',
    },
    {
      q: 'Phát bóng OB rồi chơi lại từ tee theo stroke-and-distance. Cú đánh lại là gậy thứ mấy?',
      options: ['Gậy thứ 2', 'Gậy thứ 3', 'Gậy thứ 4'],
      answer: 1,
      explain: 'Cú phát đầu là gậy 1, cộng 1 gậy phạt, nên cú đánh lại là gậy thứ 3.',
    },
    {
      q: 'Theo luật, tối đa bao nhiêu gậy được mang trong một vòng?',
      options: ['12', '14', '16'],
      answer: 1,
      explain: 'Luật giới hạn tối đa 14 gậy trong vòng.',
    },
    {
      q: 'Bóng có nguy cơ bay về phía người khác. Bạn cần làm gì?',
      options: ['Im lặng quan sát', 'Hô "Fore" ngay', 'Đánh tiếp bóng khác'],
      answer: 1,
      explain: 'Hô Fore ngay khi bóng có nguy cơ hướng về người khác.',
    },
  ],
  2: [
    {
      q: 'Với golfer thuận tay phải, tay nào là tay lead (tay trên)?',
      options: ['Tay trái', 'Tay phải'],
      answer: 0,
      explain: 'Tay trái là tay trên (lead), tay phải là tay dưới (trail).',
    },
    {
      q: '"Strong grip" nghĩa là gì?',
      options: ['Bóp cán thật chặt', 'Hai tay xoay tương đối về phía trail trên cán', 'Hai ngón út đan vào nhau'],
      answer: 1,
      explain: 'Strong/weak là vị trí tay trên cán, không phải lực bóp. Lực cầm khoảng 4–5/10.',
    },
    {
      q: 'Khi gập người vào tư thế posture, động tác đúng là gì?',
      options: ['Gù lưng để cúi xuống bóng', 'Gập từ khớp hông, đưa mông ra sau, gối mềm', 'Ngồi xổm thấp, gối gập sâu'],
      answer: 1,
      explain: 'Gập từ khớp hông như đưa mông ra sau, không gù lưng, gối mềm, tay thả dưới vai.',
    },
    {
      q: 'Aim và alignment khác nhau thế nào?',
      options: ['Giống nhau', 'Aim là hướng mặt gậy; alignment là đường chân, hông, vai', 'Aim là đường chân; alignment là hướng mặt gậy'],
      answer: 1,
      explain: 'Aim là hướng mặt gậy. Alignment là đường chân, hông, vai, thường song song và nằm bên trái đường mục tiêu (thuận phải).',
    },
  ],
  3: [
    {
      q: 'Khi backswing (golfer thuận phải), ngực quay về phía nào?',
      options: ['Về phía trail (phải)', 'Về phía lead (trái)', 'Không quay, chỉ tay di chuyển'],
      answer: 0,
      explain: 'Backswing: ngực quay về trail, chậu quay một phần. Downswing và qua bóng: quay về lead.',
    },
    {
      q: 'Áp lực chân và trọng tâm cơ thể có giống nhau không?',
      options: ['Giống nhau hoàn toàn', 'Khác nhau: áp lực là lực lên mặt đất, trọng tâm là phân bố khối lượng'],
      answer: 1,
      explain: 'Có thể tăng áp lực chân trước khi đầu hoặc thân di chuyển nhiều.',
    },
    {
      q: 'Khi tập xoay, nếu chỉ thấy căng ở thắt lưng thì nên làm gì?',
      options: ['Xoay mạnh hơn cho quen', 'Giảm biên độ và kiểm tra hông có xoay hay không', 'Khóa hông lại'],
      answer: 1,
      explain: 'Không cố vặn thắt lưng tới giới hạn; xoay golf có sự tham gia của hông và cột sống ngực.',
    },
    {
      q: 'Trình tự tăng tốc "từ gần thân đến xa" (chậu, thân, tay, gậy) nên hiểu thế nào?',
      options: ['Là mệnh lệnh phải giật hông thật mạnh', 'Là xu hướng quan sát được, không phải lệnh cố tạo ra', 'Chỉ áp dụng cho golfer chuyên nghiệp'],
      answer: 1,
      explain: 'Mục tiêu người mới là phối hợp nhịp, khả năng xoay và điểm tiếp xúc.',
    },
  ],
  4: [
    {
      q: 'Với sắt đánh từ nền phẳng, thứ tự tiếp xúc mong muốn là gì?',
      options: ['Đất rồi bóng', 'Bóng rồi đất ở phía mục tiêu', 'Chỉ chạm bóng, không chạm đất'],
      answer: 1,
      explain: 'Low point nằm phía mục tiêu so với bóng khi góc tấn công đi xuống.',
    },
    {
      q: 'Khi strike gần tâm, yếu tố nào ảnh hưởng lớn nhất đến hướng bóng xuất phát?',
      options: ['Club path', 'Face angle (hướng mặt gậy)', 'Chiều cao tee'],
      answer: 1,
      explain: 'Face ảnh hưởng lớn tới hướng xuất phát; face-to-path liên quan chiều cong.',
    },
    {
      q: 'Bóng bay thẳng nhưng lệch hẳn sang phải (thuận phải) gọi là gì?',
      options: ['Pull', 'Push', 'Hook'],
      answer: 1,
      explain: 'Push thẳng phải, pull thẳng trái, slice cong mạnh phải, hook cong mạnh trái.',
    },
    {
      q: 'Khi nào nên tăng từ swing ngang hông lên 3/4?',
      options: ['Ngay buổi đầu', 'Khi đánh được khoảng 7/10 bóng tiến rõ và giữ thăng bằng', 'Khi bóng bay xa hơn bạn tập'],
      answer: 1,
      explain: 'Không tăng đồng thời tốc độ và biên độ; mất contact hai cú liên tiếp thì lùi một mức.',
    },
  ],
  5: [
    {
      q: 'Carry là gì?',
      options: ['Tổng quãng đường kể cả lăn', 'Đoạn bóng bay đến lần chạm đất đầu tiên', 'Khoảng lăn sau khi chạm đất'],
      answer: 1,
      explain: 'Total = carry + đoạn lăn.',
    },
    {
      q: 'Nên chọn gậy theo khoảng cách nào?',
      options: ['Cú xa nhất từng đánh', 'Trung vị carry và khoảng thường gặp của 10 bóng', 'Bảng khoảng cách của người dạy'],
      answer: 1,
      explain: 'Ghi carry mọi cú, kể cả cú lỗi; lấy trung vị và khoảng thường gặp.',
    },
    {
      q: 'Vị trí bóng khởi đầu cho PW, sắt 9, sắt 8 là ở đâu?',
      options: ['Gần trung tâm stance', 'Sát gót chân lead', 'Lùi hẳn về chân trail'],
      answer: 0,
      explain: 'Bóng gần trung tâm; sắt 8 có thể hơi về lead nếu contact tốt hơn. Đặt quá lùi làm quỹ đạo thấp.',
    },
    {
      q: 'Khi sửa lỗi, nên thay đổi bao nhiêu biến mỗi nhóm 5 bóng?',
      options: ['Một biến', 'Hai biến (grip và path)', 'Càng nhiều càng nhanh'],
      answer: 0,
      explain: 'Đổi một biến mỗi nhóm 5 bóng, không sửa grip và path đồng thời.',
    },
  ],
  6: [
    {
      q: 'Gậy học chính trong buổi 6 là gậy nào?',
      options: ['Sắt 5', 'Sắt 7', 'Sắt 6'],
      answer: 1,
      explain: 'Sắt 7 là gậy học chính; sắt 6 và 5 là bài làm quen.',
    },
    {
      q: 'Sắt 5 có luôn đi xa hơn sắt 6 với người mới không?',
      options: ['Có, luôn luôn', 'Không, contact kém có thể làm carry bằng hoặc ngắn hơn'],
      answer: 1,
      explain: 'Cán dài, loft thấp cần strike tốt và đủ tốc độ.',
    },
    {
      q: 'Nếu khó đưa bóng sắt 5 lên cao, nên làm gì?',
      options: ['Lật cổ tay để xúc bóng', 'Thử tee thấp, swing 3/4 hoặc chọn hybrid loft phù hợp', 'Đánh mạnh hơn'],
      answer: 1,
      explain: 'Sắt dài không phải bài kiểm tra sức mạnh.',
    },
    {
      q: 'Khi nào coi một gậy là "đang học" và tránh dùng ở tình huống khó?',
      options: ['Khi chưa có ít nhất 6/10 bóng tiến về vùng rộng trong lie tốt', 'Khi chưa đánh xa bằng bạn tập', 'Không bao giờ'],
      answer: 0,
      explain: 'Tránh dùng gậy đang học từ rough dày, dốc khó hay để vượt nước dài.',
    },
  ],
  7: [
    {
      q: 'Hybrid 4 có chắc chắn cùng carry với sắt 4 không?',
      options: ['Có', 'Không, loft, chiều dài và cấu tạo thay đổi giữa các mẫu'],
      answer: 1,
      explain: 'Hãy thử gậy và ghi kết quả của chính mình.',
    },
    {
      q: 'Bóng chìm sâu trong rough, cỏ quấn cổ gậy. Lựa chọn hợp lý là gì?',
      options: ['Dùng hybrid để đi xa', 'Chọn sắt hoặc wedge ngắn đánh thoát', 'Dùng driver'],
      answer: 1,
      explain: 'Đánh cú có xác suất thành công cao hơn.',
    },
    {
      q: 'Vị trí bóng khởi đầu cho hybrid trên fairway?',
      options: ['Giữa đến hơi lead so với giữa stance', 'Sát gót lead như driver', 'Lùi về chân trail'],
      answer: 0,
      explain: 'Thường gần vị trí sắt trung/dài; không đặt bóng như driver theo thói quen.',
    },
    {
      q: 'Khi phát bóng bằng hybrid, tee nên cao thế nào?',
      options: ['Cao như driver', 'Thấp, mô phỏng bóng nổi nhẹ trên cỏ', 'Không bao giờ dùng tee'],
      answer: 1,
      explain: 'Độ cao phụ thuộc đầu gậy, không dựng quá cao như driver.',
    },
  ],
  8: [
    {
      q: 'Với người mới, nên thử wood nào trước?',
      options: ['Wood 3', 'Wood 5 hoặc 7', 'Driver'],
      answer: 1,
      explain: 'Wood 3 thường khó đưa bóng lên từ fairway hơn; chỉ làm quen.',
    },
    {
      q: 'Đánh wood từ fairway, ý định tiếp xúc nên là gì?',
      options: ['Đánh lên như driver', 'Chạm bóng sạch, lướt nhẹ mặt đất', 'Tạo divot sâu'],
      answer: 1,
      explain: 'AoA âm nhẹ hoặc gần ngang tùy điều kiện; không lật cổ tay để xúc.',
    },
    {
      q: 'Hố hẹp. Wood 3: 4/10 bóng chơi được; Wood 5: 7/10; hybrid: 8/10. Chọn gì hợp lý?',
      options: ['Wood 3 vì xa nhất', 'Hybrid hoặc Wood 5'],
      answer: 1,
      explain: 'So carry trung vị và tỷ lệ chơi được, không dùng cú tốt nhất.',
    },
    {
      q: 'Đánh wood từ tee tốt nhưng từ cỏ thì không. Nên làm gì?',
      options: ['Vẫn dùng wood ở fairway khó', 'Chưa dùng wood ở fairway khó; tập tee thấp và hạ dần', 'Đổi sang setup driver'],
      answer: 1,
      explain: 'Tee thấp không đồng nghĩa dùng setup driver.',
    },
  ],
  9: [
    {
      q: 'Chiều cao tee khởi đầu phổ biến cho driver?',
      options: ['Bóng ngang mép trên mặt gậy', 'Khoảng nửa quả bóng cao hơn đỉnh mặt gậy', 'Càng cao càng tốt'],
      answer: 1,
      explain: 'Điều chỉnh theo thiết kế và strike; không tăng tee chỉ để tạo góc tấn công dương.',
    },
    {
      q: 'Vị trí bóng khởi đầu cho driver?',
      options: ['Giữa stance', 'Gần phía trong gót chân lead', 'Ngoài mũi chân lead'],
      answer: 1,
      explain: 'Stance rộng hơn sắt, vẫn đủ xoay và chuyển tải.',
    },
    {
      q: 'Với driver, strike ở toe thường có xu hướng làm bóng cong về đâu (thuận phải)?',
      options: ['Cong trái', 'Cong phải', 'Không ảnh hưởng'],
      answer: 0,
      explain: 'Do gear effect: toe thường cong trái, heel cong phải. Không chẩn đoán slice chỉ qua path.',
    },
    {
      q: 'Cú 160 yard chơi được so với cú 220 yard vào OB, cú nào tốt hơn?',
      options: ['Cú 220 yard', 'Cú 160 yard chơi được'],
      answer: 1,
      explain: 'Mục tiêu người mới là bóng vào vùng chơi được và finish cân bằng.',
    },
  ],
  10: [
    {
      q: 'Chip và pitch khác nhau thế nào?',
      options: ['Chip bay ngắn rồi lăn nhiều; pitch bay dài hơn, lăn ít hơn', 'Chip bay cao hơn pitch', 'Không khác nhau'],
      answer: 0,
      explain: 'Tỷ lệ bay/lăn tùy loft, cỏ, dốc, tốc độ green và strike.',
    },
    {
      q: 'Setup chip lăn: vị trí bóng và áp lực?',
      options: ['Bóng giữa hoặc hơi trail, áp lực hơi lead', 'Bóng sát gót lead, áp lực về trail', 'Bóng giữa, áp lực hoàn toàn về trail'],
      answer: 0,
      explain: 'Stance hẹp, grip ngắn nhẹ, mặt gậy hướng vùng rơi.',
    },
    {
      q: 'Cú splash trong bunker: đầu gậy vào đâu?',
      options: ['Chạm thẳng vào bóng trước', 'Vào cát khoảng vài cm phía trail của bóng rồi đi xuyên cát', 'Dừng lại ngay khi chạm cát'],
      answer: 1,
      explain: 'Cát mang bóng ra; xoay và qua cú đánh, không dừng đầu gậy.',
    },
    {
      q: 'Trong vòng theo luật, điều nào bị hạn chế trong bunker?',
      options: ['Cào cát sau khi chơi', 'Chạm cát ngay trước/sau bóng hoặc trong backswing', 'Đứng hai chân trong cát'],
      answer: 1,
      explain: 'Theo Rule 12: không thử độ cát bằng gậy, không chạm cát ngay trước/sau bóng hoặc trong backswing.',
    },
  ],
  11: [
    {
      q: 'Grip putting phổ biến được nhắc trong bài là gì?',
      options: ['Reverse overlap', 'Interlock bắt buộc', 'Ten-finger bắt buộc'],
      answer: 0,
      explain: 'Cũng có cross-handed hoặc claw; chọn kiểu thoải mái giúp mặt gậy ổn định.',
    },
    {
      q: 'Bóng trên green cong về phía nào?',
      options: ['Phía cao', 'Phía thấp', 'Luôn đi thẳng'],
      answer: 1,
      explain: 'Tốc độ quyết định mức cong; chọn start line kết hợp tốc độ.',
    },
    {
      q: 'Bài kiểm tra lag putt 9 bóng: mốc 3 m đạt khi dừng trong bán kính bao nhiêu?',
      options: ['0,5 m', '1 m', '2 m'],
      answer: 1,
      explain: '1 m ở mốc 3 m; 1,5 m ở mốc 6/9 m. Mục tiêu 5/9.',
    },
    {
      q: 'Bóng vô tình chạm cờ đã để trong hố khi putt. Có bị phạt không?',
      options: ['Phạt 1 gậy', 'Phạt 2 gậy', 'Không phạt, chơi bóng như nằm'],
      answer: 2,
      explain: 'Rule 13.2: có thể putt khi cờ vẫn cắm.',
    },
  ],
  12: [
    {
      q: 'Rule 18: bóng OB hoặc mất ngoài khu phạt thì xử lý thế nào?',
      options: ['Thả bóng tại chỗ, không phạt', 'Phạt 1 gậy, chơi lại từ nơi cú trước', 'Phạt 2 gậy, thả tại điểm cắt biên'],
      answer: 1,
      explain: 'Stroke-and-distance. Local Rule E-5 (phạt 2 gậy) chỉ dùng khi sân/giải áp dụng.',
    },
    {
      q: 'Thời gian tìm bóng tối đa?',
      options: ['3 phút', '5 phút', 'Không giới hạn'],
      answer: 0,
      explain: 'Tính từ khi người chơi hoặc caddie bắt đầu tìm.',
    },
    {
      q: 'Bóng nằm ngoài bunker và ngoài khu phạt. Tuyên bố bóng không đánh được (Rule 19) thì mỗi lựa chọn bị phạt bao nhiêu gậy?',
      options: ['Không phạt', '1 gậy', '2 gậy'],
      answer: 1,
      explain: 'Ba lựa chọn đều phạt 1 gậy; không áp dụng trong khu phạt.',
    },
    {
      q: 'Khi thả bóng, thả từ độ cao nào?',
      options: ['Ngang vai', 'Ngang đầu gối khi đứng thẳng', 'Đặt sát mặt đất'],
      answer: 1,
      explain: 'Bóng phải rơi đúng cách và dừng trong vùng relief theo luật tương ứng.',
    },
  ],
};
