// Nội dung tĩnh của trang chủ (slide hero, lợi ích, chip lọc miền, mâm cơm).

export const SLIDES = [
  {
    k: "bac", region: "Bắc", nameEn: "Northern", st: "Hà Nội", km: "Km 0", pos: [29.88, 15.98],
    dish: "pho-bo", dishName: "Phở bò tái lăn", dishNameEn: "Hanoi beef pho",
    h: "Phở Hà Nội, nước trong ninh từ đêm", hEn: "Hanoi pho, clear broth simmered overnight",
    p: "Xương bò ninh 12 tiếng với quế, hồi và gừng nướng. Bánh phở tráng mỏng, rau thơm hái trong ngày.",
    pEn: "Beef bones simmered for 12 hours with cinnamon, star anise and charred ginger. Thin rice noodles, herbs picked the same day.",
    kick: "Thanh tao", kickEn: "Delicate",
    taste: "Hà Nội, vị thanh, nước trong, rau thơm tinh tế.", tasteEn: "Hanoi: light flavours, clear broths, fragrant herbs.",
  },
  {
    k: "trung", region: "Trung", nameEn: "Central", st: "Huế", km: "Km 688", pos: [42.97, 44.4],
    dish: "bun-bo-hue", dishName: "Bún bò Huế", dishNameEn: "Hue spicy beef noodles",
    h: "Bún bò Huế, cay nồng sả và mắm ruốc", hEn: "Bun bo Hue, fiery with lemongrass and shrimp paste",
    p: "Nước lèo nấu với mắm ruốc Huế, sa tế làm tại bếp. Ngồi ăn dưới đèn lồng ở sân vườn.",
    pEn: "Broth cooked with Hue shrimp paste and house-made chilli oil. Eat it under the lanterns in the garden.",
    kick: "Đậm đà", kickEn: "Bold",
    taste: "Huế, Hội An, cay nồng, mắm ruốc, món nhỏ chén xinh.", tasteEn: "Hue and Hoi An: spicy, shrimp paste, small bowls.",
  },
  {
    k: "nam", region: "Nam", nameEn: "Southern", st: "Sài Gòn", km: "Km 1.726", pos: [36.15, 79.74],
    dish: "com-tam", dishName: "Cơm tấm sườn bì chả", dishNameEn: "Broken rice with grilled pork",
    h: "Cơm tấm Sài Gòn, sườn nướng than hoa", hEn: "Saigon broken rice, pork chop grilled over charcoal",
    p: "Sườn ướp mật ong nướng than, mỡ hành, nước mắm kẹo. Đi nhóm đông thì gọi thêm lẩu mắm miền Tây.",
    pEn: "Honey-marinated pork grilled over charcoal, scallion oil, caramelised fish sauce. Bigger group? Add a Mekong fish-sauce hotpot.",
    kick: "Phóng khoáng", kickEn: "Generous",
    taste: "Sài Gòn, miền Tây, ngọt béo, rau nhiều, sông nước.", tasteEn: "Saigon and the Mekong: sweet, rich, plenty of greens.",
  },
];

export const USPS = [
  { icon: "fa-regular fa-calendar-check", t: "Đặt bàn trong một phút", s: "Chọn giờ, số khách, khu vực", tEn: "Book in a minute", sEn: "Pick a time, party size and area" },
  { icon: "fa-solid fa-bowl-food", t: "Đặt món trước", s: "Vừa ngồi xuống là món lên bàn", tEn: "Pre-order dishes", sEn: "Food arrives as you sit down" },
  { icon: "fa-solid fa-motorcycle", t: "Mang đi, giao tận nơi", s: "Gọi món ăn ở nhà, không cần đặt bàn", tEn: "Takeaway and delivery", sEn: "Eat at home, no table needed" },
  { icon: "fa-solid fa-shield-halved", t: "Hủy bàn rõ ràng", s: "Chính sách hoàn cọc ghi sẵn khi đặt", tEn: "Clear cancellation", sEn: "Refund rules shown when you book" },
];

export const CHIPS = [
  { k: "all", v: "", vi: "Tất cả", en: "All" },
  { k: "bac", v: "Bắc", vi: "Bắc", en: "North" },
  { k: "trung", v: "Trung", vi: "Trung", en: "Central" },
  { k: "nam", v: "Nam", vi: "Nam", en: "South" },
];

export const MAMS = [
  { k: "bac", name: "Mâm cơm Bắc", nameEn: "Northern tray", pax: "Cho 4 người", paxEn: "Serves 4", list: ["Phở bò tái lăn", "Chả cá Lã Vọng", "Nem rán Hà Nội", "Bún chả", "Trà sen Tây Hồ"] },
  { k: "trung", name: "Mâm cơm Trung", nameEn: "Central tray", pax: "Cho 4 người", paxEn: "Serves 4", list: ["Bún bò Huế", "Mì Quảng", "Bánh bèo chén", "Cơm hến", "Chè Huế"] },
  { k: "nam", name: "Mâm cơm Nam", nameEn: "Southern tray", pax: "Cho 4 đến 6 người", paxEn: "Serves 4 to 6", list: ["Cơm tấm sườn", "Canh chua cá lóc", "Cá kho tộ", "Gỏi cuốn", "Chè ba màu"] },
];
