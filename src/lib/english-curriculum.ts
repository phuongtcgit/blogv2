export interface CurriculumEntry {
  order: number;
  unitLabel: string;
  emoji: string;
  shortTitle: string;
  subtitle?: string;
}

export const ENGLISH_CURRICULUM: Record<string, CurriculumEntry> = {
  // Lớp 1 — Global Success (Unit 1 -> Unit 16)
  'lop-1/g1_u01_playground.html': { order: 1, unitLabel: 'Unit 1', emoji: '🛝', shortTitle: 'In the School Playground', subtitle: 'Sân chơi trường học' },
  'lop-1/g1_u02_dining_room.html': { order: 2, unitLabel: 'Unit 2', emoji: '🍽️', shortTitle: 'In the Dining Room', subtitle: 'Phòng ăn' },
  'lop-1/g1_u03_street_market.html': { order: 3, unitLabel: 'Unit 3', emoji: '🛒', shortTitle: 'At the Street Market', subtitle: 'Chợ đường phố' },
  'lop-1/g1_u04_bedroom.html': { order: 4, unitLabel: 'Unit 4', emoji: '🛏️', shortTitle: 'In the Bedroom', subtitle: 'Phòng ngủ' },
  'lop-1/g1_u05_fish_chip_shop.html': { order: 5, unitLabel: 'Unit 5', emoji: '🐟', shortTitle: 'At the Fish & Chip Shop', subtitle: 'Quán cá & khoai chiên' },
  'lop-1/g1_u06_classroom.html': { order: 6, unitLabel: 'Unit 6', emoji: '✏️', shortTitle: 'In the Classroom', subtitle: 'Trong lớp học' },
  'lop-1/g1_u07_garden.html': { order: 7, unitLabel: 'Unit 7', emoji: '🌸', shortTitle: 'In the Garden', subtitle: 'Trong khu vườn' },
  'lop-1/g1_u08_in_the_park.html': { order: 8, unitLabel: 'Unit 8', emoji: '🌳', shortTitle: 'In the Park', subtitle: 'Trong công viên' },
  'lop-1/g1_u09_in_the_shop.html': { order: 9, unitLabel: 'Unit 9', emoji: '🏪', shortTitle: 'In the Shop', subtitle: 'Trong cửa hàng' },
  'lop-1/g1_u10_at_the_zoo.html': { order: 10, unitLabel: 'Unit 10', emoji: '🦁', shortTitle: 'At the Zoo', subtitle: 'Ở sở thú' },
  'lop-1/g1_u11_bus_stop.html': { order: 11, unitLabel: 'Unit 11', emoji: '🚌', shortTitle: 'At the Bus Stop', subtitle: 'Trạm xe buýt' },
  'lop-1/g1_u12_at_the_lake.html': { order: 12, unitLabel: 'Unit 12', emoji: '⛵', shortTitle: 'At the Lake', subtitle: 'Bên hồ nước' },
  'lop-1/g1_u13_school_canteen.html': { order: 13, unitLabel: 'Unit 13', emoji: '🍜', shortTitle: 'In the School Canteen', subtitle: 'Nhà ăn trường học' },
  'lop-1/g1_u14_toy_shop.html': { order: 14, unitLabel: 'Unit 14', emoji: '🧸', shortTitle: 'In the Toy Shop', subtitle: 'Cửa hàng đồ chơi' },
  'lop-1/g1_u15_football_match.html': { order: 15, unitLabel: 'Unit 15', emoji: '⚽', shortTitle: 'At the Football Match', subtitle: 'Trận bóng đá' },
  'lop-1/g1_u16_at_home.html': { order: 16, unitLabel: 'Unit 16', emoji: '🏠', shortTitle: 'At Home', subtitle: 'Ở nhà' },

  // Lớp 3 — Global Success (Starter -> Unit 1 -> Unit 20)
  'lop-3/alphabet_learning.html': { order: 0, unitLabel: 'Starter', emoji: '🔤', shortTitle: 'The Alphabet (A–Z)', subtitle: 'Bảng chữ cái' },
  'lop-3/numbers_learning.html': { order: 0.5, unitLabel: 'Starter', emoji: '🔢', shortTitle: 'Numbers (1–12)', subtitle: 'Số đếm 1–12' },
  'lop-3/greetings_and_names_learning.html': { order: 1, unitLabel: 'Unit 1–2', emoji: '👋', shortTitle: 'Hello & Our Names', subtitle: 'Chào hỏi & Tên' },
  'lop-3/our_friends_learning.html': { order: 3, unitLabel: 'Unit 3', emoji: '👫', shortTitle: 'Our Friends', subtitle: 'Bạn bè của em' },
  'lop-3/body_parts_learning.html': { order: 4, unitLabel: 'Unit 4', emoji: '👀', shortTitle: 'Our Bodies', subtitle: 'Bộ phận cơ thể' },
  'lop-3/my_hobbies_learning.html': { order: 5, unitLabel: 'Unit 5', emoji: '🎨', shortTitle: 'My Hobbies', subtitle: 'Sở thích của em' },
  'lop-3/our_school_learning.html': { order: 6, unitLabel: 'Unit 6', emoji: '🏫', shortTitle: 'Our School', subtitle: 'Trường học' },
  'lop-3/classroom_instructions_learning.html': { order: 7, unitLabel: 'Unit 7', emoji: '📢', shortTitle: 'Classroom Instructions', subtitle: 'Mệnh lệnh lớp học' },
  'lop-3/my_school_things_learning.html': { order: 8, unitLabel: 'Unit 8', emoji: '🎒', shortTitle: 'My School Things', subtitle: 'Đồ dùng học tập' },
  'lop-3/colors_learning.html': { order: 9, unitLabel: 'Unit 9', emoji: '🌈', shortTitle: 'Colors', subtitle: 'Màu sắc' },
  'lop-3/break_time_activities_learning.html': { order: 10, unitLabel: 'Unit 10', emoji: '⚽', shortTitle: 'Break Time Activities', subtitle: 'Hoạt động giờ ra chơi' },
  'lop-3/my_family_learning.html': { order: 11, unitLabel: 'Unit 11', emoji: '👨‍👩‍👧‍👦', shortTitle: 'My Family', subtitle: 'Gia đình' },
  'lop-3/jobs_learning.html': { order: 12, unitLabel: 'Unit 12', emoji: '👩‍⚕️', shortTitle: 'Jobs', subtitle: 'Nghề nghiệp' },
  'lop-3/my_house_learning.html': { order: 13, unitLabel: 'Unit 13–14', emoji: '🏠', shortTitle: 'My House & Rooms', subtitle: 'Ngôi nhà & Phòng' },
  'lop-3/food_and_drinks_learning.html': { order: 15, unitLabel: 'Unit 15', emoji: '🍕', shortTitle: 'Food & Drinks', subtitle: 'Đồ ăn & Thức uống' },
  'lop-3/my_pets_learning.html': { order: 16, unitLabel: 'Unit 16', emoji: '🐾', shortTitle: 'My Pets', subtitle: 'Thú cưng' },
  'lop-3/our_toys_learning.html': { order: 17, unitLabel: 'Unit 17', emoji: '🧸', shortTitle: 'Our Toys', subtitle: 'Đồ chơi' },
  'lop-3/at_the_zoo_learning.html': { order: 20, unitLabel: 'Unit 20', emoji: '🦁', shortTitle: 'At the Zoo', subtitle: 'Động vật ở sở thú' },

  // Tăng cường 4-trong-1 — Lớp 1
  'lop-1/tang-cuong/l1_01_san_choi_phong_an.html': { order: 1, unitLabel: 'Unit 1–2', emoji: '🛝', shortTitle: 'Sân chơi & Phòng ăn', subtitle: '15 từ • 3 ngày/tuần' },
  'lop-1/tang-cuong/l1_02_cho_phong_ngu.html': { order: 2, unitLabel: 'Unit 3–4', emoji: '🛒', shortTitle: 'Ở chợ & Phòng ngủ', subtitle: '15 từ • 3 ngày/tuần' },
  'lop-1/tang-cuong/l1_03_do_an_lop_hoc.html': { order: 3, unitLabel: 'Unit 5–6', emoji: '🍟', shortTitle: 'Cửa hàng ăn & Lớp học', subtitle: '15 từ • 3 ngày/tuần' },
  'lop-1/tang-cuong/l1_04_vuon_cong_vien.html': { order: 4, unitLabel: 'Unit 7–8', emoji: '🌳', shortTitle: 'Khu vườn & Công viên', subtitle: '15 từ • 3 ngày/tuần' },
  'lop-1/tang-cuong/l1_05_cua_hang_so_thu.html': { order: 5, unitLabel: 'Unit 9–10', emoji: '🦁', shortTitle: 'Cửa hàng & Sở thú', subtitle: '15 từ • 3 ngày/tuần' },
  'lop-1/tang-cuong/l1_06_xe_buyt_ho_nuoc.html': { order: 6, unitLabel: 'Unit 11–12', emoji: '🚌', shortTitle: 'Xe buýt & Bên hồ', subtitle: '15 từ • 3 ngày/tuần' },
  'lop-1/tang-cuong/l1_07_nha_an_do_choi.html': { order: 7, unitLabel: 'Unit 13–14', emoji: '🧸', shortTitle: 'Nhà ăn & Đồ chơi', subtitle: '15 từ • 3 ngày/tuần' },
  'lop-1/tang-cuong/l1_08_bong_da_o_nha.html': { order: 8, unitLabel: 'Unit 15–16', emoji: '⚽', shortTitle: 'Bóng đá & Ở nhà', subtitle: '15 từ • 3 ngày/tuần' },

  // Tăng cường 4-trong-1 — Lớp 3
  'lop-3/tang-cuong/l3_01_chao_hoi_co_the_gia_dinh.html': { order: 1, unitLabel: 'Chủ đề 1', emoji: '👋', shortTitle: 'Chào hỏi, Cơ thể & Gia đình', subtitle: '30 từ • 3 ngày/tuần' },
  'lop-3/tang-cuong/l3_02_truong_hoc_lop_hoc_do_dung.html': { order: 2, unitLabel: 'Chủ đề 2', emoji: '🏫', shortTitle: 'Trường học & Đồ dùng', subtitle: '30 từ • 3 ngày/tuần' },
  'lop-3/tang-cuong/l3_03_so_thich_the_thao_mau_sac.html': { order: 3, unitLabel: 'Chủ đề 3', emoji: '🎨', shortTitle: 'Sở thích, Thể thao & Màu sắc', subtitle: '30 từ • 3 ngày/tuần' },
  'lop-3/tang-cuong/l3_04_nha_cua_do_an_dong_vat.html': { order: 4, unitLabel: 'Chủ đề 4', emoji: '🦁', shortTitle: 'Nhà cửa, Đồ ăn & Động vật', subtitle: '30 từ • 3 ngày/tuần' },
};
