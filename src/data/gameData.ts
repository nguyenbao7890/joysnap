import rawCatalog from './catalog.json';

export type Language = 'vi' | 'en';

export interface EasyItem {
  id: string;
  name_en: string;
  name_vi: string;
  step1_prompt: string;
}

export interface HardDiscovery {
  id: string;
  order_label: string;
  title_en: string;
  title_vi: string;
  teaser_en: string;
  teaser_vi: string;
  kind: 'discovery' | 'boss';
  principle_id: string | null;
  principle_name_en: string | null;
  principle_name_vi: string | null;
}

export interface RoomData {
  id: string;
  name: string;
  unlocked: boolean;
  hotspot: { x: number; y: number; w: number; h: number };
  items: EasyItem[];
  discoveries: HardDiscovery[];
}

export interface LocationData {
  id: 'home' | 'school' | 'park';
  name: string;
  unlocked: boolean;
  scene_image: string | null;
  rooms: RoomData[];
}

export const CATALOG = rawCatalog as { locations: LocationData[] };

export const LOCATION_LABELS: Record<string, { vi: string; en: string }> = {
  home: { vi: 'Nhà', en: 'Home' },
  school: { vi: 'Trường học', en: 'School' },
  park: { vi: 'Công viên', en: 'Park' },
};

export const ROOM_LABELS: Record<string, { vi: string; en: string }> = {
  study_room: { vi: 'Phòng học', en: 'Study room' },
  bedroom: { vi: 'Phòng ngủ', en: 'Bedroom' },
  bathroom: { vi: 'Phòng tắm', en: 'Bathroom' },
  living_room: { vi: 'Phòng khách', en: 'Living room' },
  kitchen: { vi: 'Nhà bếp', en: 'Kitchen' },
  balcony_garden: { vi: 'Ban công hoặc vườn', en: 'Balcony or garden' },
  classroom: { vi: 'Lớp học', en: 'Classroom' },
  library: { vi: 'Thư viện', en: 'Library' },
  art_room: { vi: 'Phòng mỹ thuật', en: 'Art room' },
  computer_room: { vi: 'Phòng máy tính', en: 'Computer room' },
  science_corner: { vi: 'Góc khoa học', en: 'Science corner' },
  playground: { vi: 'Sân chơi', en: 'Playground' },
  school_garden: { vi: 'Vườn trường', en: 'School garden' },
};

export const CARD_PASTEL_BGS = [
  'bg-amber-50',
  'bg-sky-50',
  'bg-teal-50',
  'bg-yellow-50',
  'bg-rose-50',
];

export const EASY_PROMPT_VI: Record<string, string> = {
  desk: 'Chụp ảnh bàn nhé!',
  book: 'Chụp ảnh quyển sách nhé!',
  water_bottle: 'Chụp ảnh bình nước nhé!',
  pencil: 'Chụp ảnh cây bút chì nhé!',
  chair: 'Chụp ảnh chiếc ghế nhé!',
  lamp: 'Em có tìm thấy đèn bàn không? Chụp ảnh cho Anh Joy nhé!',
  towel: 'Em có tìm thấy khăn mặt không? Chụp ảnh cho Anh Joy nhé!',
  cushion: 'Em có tìm thấy gối tựa không? Chụp ảnh cho Anh Joy nhé!',
  window: 'Em có tìm thấy cửa sổ không? Chụp ảnh cho Anh Joy nhé!',
  spoon: 'Em có tìm thấy chiếc thìa không? Chụp ảnh cho Anh Joy nhé!',
  plant_pot: 'Em có tìm thấy chậu cây không? Chụp ảnh cho Anh Joy nhé!',
  ruler: 'Em có tìm thấy thước kẻ không? Chụp ảnh cho Anh Joy nhé!',
  eraser: 'Em có tìm thấy cục tẩy không? Chụp ảnh cho Anh Joy nhé!',
  paper: 'Em có tìm thấy tờ giấy không? Chụp ảnh cho Anh Joy nhé!',
  bookshelf: 'Em có tìm thấy giá sách không? Chụp ảnh cho Anh Joy nhé!',
  crayons: 'Em có tìm thấy bút sáp màu không? Chụp ảnh cho Anh Joy nhé!',
  keyboard: 'Em có tìm thấy bàn phím không? Chụp ảnh cho Anh Joy nhé!',
  magnifying_glass: 'Em có tìm thấy kính lúp không? Chụp ảnh cho Anh Joy nhé!',
  ball: 'Em có tìm thấy quả bóng không? Chụp ảnh cho Anh Joy nhé!',
  leaf: 'Em có tìm thấy chiếc lá không? Chụp ảnh cho Anh Joy nhé!',
};

export interface StepSpec {
  title_vi: string;
  title_en: string;
  sub_vi: string;
  sub_en: string;
}

export const EASY_STEPS: StepSpec[] = [
  {
    title_vi: 'Chụp ảnh đồ vật',
    title_en: 'Snap the object',
    sub_vi: 'Chụp hoặc tải ảnh đồ vật lên',
    sub_en: 'Take or upload a photo of the object',
  },
  {
    title_vi: 'Hoạt động với đồ vật',
    title_en: 'Try an activity',
    sub_vi: 'Làm theo hướng dẫn rồi chụp ảnh',
    sub_en: 'Follow the prompt and snap a photo',
  },
  {
    title_vi: 'Vì sao? & Mở rộng',
    title_en: 'Why? & Explore more',
    sub_vi: 'Trả lời câu hỏi Vì sao? và Mở rộng cùng Anh Joy',
    sub_en: 'Answer Why? and explore further with Joy',
  },
  {
    title_vi: 'Thực hành STEM',
    title_en: 'STEM Practice',
    sub_vi: 'Làm thử rồi chụp ảnh kết quả',
    sub_en: 'Try it out and photograph your result',
  },
];

export const HARD_STEPS: StepSpec[] = [
  {
    title_vi: 'Tìm đồ vật',
    title_en: 'Find an object',
    sub_vi: 'Tìm món đồ hợp với gợi ý',
    sub_en: 'Find an item that matches the clue',
  },
  {
    title_vi: 'Đoán thử',
    title_en: 'Make a guess',
    sub_vi: 'Em nghĩ Anh Joy đoán đúng không?',
    sub_en: 'Do you think Joy guessed right?',
  },
  {
    title_vi: 'Làm thử · Cấp 1',
    title_en: 'Try it · Level 1',
    sub_vi: 'Làm thử rồi chụp ảnh',
    sub_en: 'Test it out and take a photo',
  },
  {
    title_vi: 'Cấp 2 và 3',
    title_en: 'Levels 2 & 3',
    sub_vi: 'Thử vượt kỷ lục của em',
    sub_en: 'Try to beat your own record',
  },
  {
    title_vi: 'Mở bí mật',
    title_en: 'Unlock the secret',
    sub_vi: 'Xem vì sao lại như vậy',
    sub_en: 'See why it works that way',
  },
];

export interface WardrobeItem {
  id: string;
  name_vi: string;
  name_en: string;
  cost: number;
  unlockType: 'coin' | 'quest' | 'mystery';
  condition_vi?: string;
  condition_en?: string;
}

export const WARDROBE_ITEMS: WardrobeItem[] = [
  {
    id: 'detective_hat',
    name_vi: 'Mũ thám tử',
    name_en: 'Detective Hat',
    cost: 30,
    unlockType: 'coin',
  },
  {
    id: 'hero_cape',
    name_vi: 'Áo choàng siêu nhân',
    name_en: 'Hero Cape',
    cost: 40,
    unlockType: 'coin',
  },
  {
    id: 'chef_hat',
    name_vi: 'Mũ đầu bếp',
    name_en: 'Chef Hat',
    cost: 40,
    unlockType: 'coin',
  },
  {
    id: 'lab_goggles',
    name_vi: 'Kính bảo hộ',
    name_en: 'Lab Goggles',
    cost: 50,
    unlockType: 'quest',
    condition_vi: 'Mở một nguyên lý hoặc hoàn thành hai đồ vật trong phòng học.',
    condition_en: 'Unlock a principle or complete two objects in the study room.',
  },
  {
    id: 'cloud_hat',
    name_vi: 'Mũ đám mây',
    name_en: 'Cloud Hat',
    cost: 50,
    unlockType: 'quest',
    condition_vi: 'Hoàn thành Bình nước ở mức Dễ hoặc mở một bí mật trong phòng khách.',
    condition_en: 'Complete Water bottle on Easy or unlock a secret in the living room.',
  },
  {
    id: 'astronaut_helmet',
    name_vi: 'Mũ phi hành gia',
    name_en: 'Astronaut Helmet',
    cost: 70,
    unlockType: 'quest',
    condition_vi: 'Vượt qua cả hai hiệp của Thử thách căn phòng.',
    condition_en: 'Clear both rounds of a Room Boss challenge.',
  },
  {
    id: 'explorer_hat',
    name_vi: 'Mũ tai bèo thám hiểm',
    name_en: 'Explorer Hat',
    cost: 0,
    unlockType: 'mystery',
    condition_vi: 'Mở Hộp Bí Ẩn trong Săn Đồ Vật.',
    condition_en: 'Open a Mystery Box in JoyRadar Hunt.',
  },
  {
    id: 'adventure_backpack',
    name_vi: 'Ba lô thám hiểm',
    name_en: 'Adventure Backpack',
    cost: 0,
    unlockType: 'mystery',
    condition_vi: 'Mở Hộp Bí Ẩn trong Săn Đồ Vật.',
    condition_en: 'Open a Mystery Box in JoyRadar Hunt.',
  },
  {
    id: 'star_glasses',
    name_vi: 'Kính ngôi sao',
    name_en: 'Star Glasses',
    cost: 0,
    unlockType: 'mystery',
    condition_vi: 'Mở Hộp Bí Ẩn trong Săn Đồ Vật.',
    condition_en: 'Open a Mystery Box in JoyRadar Hunt.',
  },
];

export interface RadarTarget {
  id: string;
  objectImg: string;
  name_vi: string;
  name_en: string;
  difficulty: 'easy' | 'hard';
  clue_vi: string;
  clue_en: string;
  hint_vi: string;
  hint_en: string;
  material_vi: string;
  material_en: string;
  fact_vi: string;
  fact_en: string;
}

export const RADAR_TARGETS: Record<'home' | 'school' | 'park', RadarTarget[]> = {
  home: [
    {
      id: 'home_bottle',
      objectImg: '/objects/water_bottle.webp',
      name_vi: 'Bình nước',
      name_en: 'Water bottle',
      difficulty: 'easy',
      clue_vi: 'Mình đựng nước để em uống mỗi ngày!',
      clue_en: 'I hold the water you drink every day!',
      hint_vi: 'Hãy nhìn trên bàn học hoặc trong bếp nhé!',
      hint_en: 'Look on your study desk or in the kitchen!',
      material_vi: 'Nhựa / Kim loại',
      material_en: 'Plastic / Metal',
      fact_vi: 'Nắp bình vặn chặt giúp nước không bị tràn ra ngoài dù bình nghiêng.',
      fact_en: 'A tight lid keeps water sealed inside even when tilted.',
    },
    {
      id: 'home_cushion',
      objectImg: '/objects/cushion.webp',
      name_vi: 'Gối tựa',
      name_en: 'Cushion',
      difficulty: 'hard',
      clue_vi: 'Mình êm ái và nằm trên ghế sofa đợi em tựa lưng!',
      clue_en: 'I am soft and sit on the sofa waiting for you to lean back!',
      hint_vi: 'Món này hình vuông, mềm và ở phòng khách.',
      hint_en: 'It is square, squishy, and lives in the living room.',
      material_vi: 'Vải bông',
      material_en: 'Soft Fabric',
      fact_vi: 'Bên trong gối có nhiều sợi bông giữ không khí nên ấn xuống sẽ phồng lại!',
      fact_en: 'Fluffy fibers trap air inside so the cushion bounces right back!',
    },
    {
      id: 'home_book',
      objectImg: '/objects/book.webp',
      name_vi: 'Quyển sách',
      name_en: 'Book',
      difficulty: 'easy',
      clue_vi: 'Mở mình ra là thấy bao nhiêu trang giấy và câu chuyện hay!',
      clue_en: 'Open me up to find lots of paper pages and fun stories!',
      hint_vi: 'Tìm ở bàn học hoặc kệ sách của em nhé.',
      hint_en: 'Check your desk or bookshelf.',
      material_vi: 'Giấy',
      material_en: 'Paper',
      fact_vi: 'Giấy được làm từ sợi gỗ ép mỏng và phơi khô.',
      fact_en: 'Paper is made from pressed and dried plant fibers.',
    },
    {
      id: 'home_lamp',
      objectImg: '/objects/lamp.webp',
      name_vi: 'Đèn bàn',
      name_en: 'Lamp',
      difficulty: 'hard',
      clue_vi: 'Khi trời tối, bật mình lên là góc phòng sáng trưng!',
      clue_en: 'When it gets dark, switch me on to light up your corner!',
      hint_vi: 'Mình thường đứng cạnh giường ngủ hoặc trên bàn học.',
      hint_en: 'I usually stand by the bed or on a study desk.',
      material_vi: 'Kim loại & Nhựa',
      material_en: 'Metal & Plastic',
      fact_vi: 'Chụp đèn hướng ánh sáng chiếu gọn xuống trang sách mà không làm chói mắt.',
      fact_en: 'A lampshade directs light downward onto your book without glaring in your eyes.',
    },
  ],
  school: [
    {
      id: 'school_pencil',
      objectImg: '/objects/pencil.webp',
      name_vi: 'Bút chì',
      name_en: 'Pencil',
      difficulty: 'easy',
      clue_vi: 'Mình có ruột đen viết lên giấy và tẩy sạch được!',
      clue_en: 'I leave dark lines on paper that an eraser can wipe clean!',
      hint_vi: 'Mình nằm ngay trong hộp bút của em đấy.',
      hint_en: 'I am right inside your pencil case.',
      material_vi: 'Gỗ & Than chì',
      material_en: 'Wood & Graphite',
      fact_vi: 'Ruột bút chì không phải chì thật mà là than chì mềm!',
      fact_en: 'Pencil "lead" is actually safe, soft graphite!',
    },
    {
      id: 'school_crayons',
      objectImg: '/objects/crayons.webp',
      name_vi: 'Bút sáp màu',
      name_en: 'Crayons',
      difficulty: 'hard',
      clue_vi: 'Chúng mình có đủ sắc cầu vồng để em tô bức tranh thật đẹp!',
      clue_en: 'We come in rainbow colors to help you color bright pictures!',
      hint_vi: 'Hãy tìm hộp màu ở góc mỹ thuật hoặc cặp sách.',
      hint_en: 'Look in the art corner or your schoolbag.',
      material_vi: 'Sáp màu',
      material_en: 'Colored Wax',
      fact_vi: 'Sáp không thấm nước nên nhỏ giọt nước lên nét sáp, nước sẽ lăn tròn!',
      fact_en: 'Wax repels water, so water droplets bead right off crayon drawings!',
    },
    {
      id: 'school_eraser',
      objectImg: '/objects/eraser.webp',
      name_vi: 'Cục tẩy',
      name_en: 'Eraser',
      difficulty: 'easy',
      clue_vi: 'Viết nhầm một nét bút chì? Chà nhẹ mình là sạch ngay!',
      clue_en: 'Made a pencil mistake? Rub me gently and it disappears!',
      hint_vi: 'Món nhỏ mềm nằm cạnh cây bút chì.',
      hint_en: 'A small rubbery friend sitting next to your pencil.',
      material_vi: 'Cao su',
      material_en: 'Rubber',
      fact_vi: 'Cao su có độ bám lớn nên cuốn hạt than chì ra khỏi mặt giấy.',
      fact_en: 'Grippy rubber lifts graphite specks right off paper fibers.',
    },
    {
      id: 'school_ball',
      objectImg: '/objects/ball.webp',
      name_vi: 'Quả bóng',
      name_en: 'Ball',
      difficulty: 'hard',
      clue_vi: 'Mình tròn xoe, thích lăn và nảy tưng tưng ngoài sân chơi!',
      clue_en: 'I am round and love rolling and bouncing on the playground!',
      hint_vi: 'Nhìn quanh sân chơi hoặc góc thể dục nhé.',
      hint_en: 'Check the playground or sports corner.',
      material_vi: 'Cao su / Da',
      material_en: 'Rubber / Leather',
      fact_vi: 'Không khí nén bên trong giúp quả bóng bật nảy trở lại khi chạm đất.',
      fact_en: 'Compressed air inside pushes the ball right back up when it hits the ground.',
    },
  ],
  park: [
    {
      id: 'park_leaf',
      objectImg: '/objects/leaf.webp',
      name_vi: 'Chiếc lá',
      name_en: 'Leaf',
      difficulty: 'easy',
      clue_vi: 'Mình màu xanh, mọc trên cành cây và có những đường gân nhỏ!',
      clue_en: 'I am green, grow on branches, and have tiny veins!',
      hint_vi: 'Nhìn dưới gốc cây hoặc luống hoa quanh em nhé.',
      hint_en: 'Look under a tree or near a flowerbed.',
      material_vi: 'Tự nhiên',
      material_en: 'Natural Plant',
      fact_vi: 'Gân lá giống như những ống nước tí hon dẫn nước nuôi khắp chiếc lá!',
      fact_en: 'Leaf veins work like tiny pipes carrying water to every part of the leaf!',
    },
    {
      id: 'park_pebble',
      objectImg: '/objects/pebble.webp',
      name_vi: 'Viên sỏi',
      name_en: 'Pebble',
      difficulty: 'hard',
      clue_vi: 'Mình nhỏ, cứng cáp và nằm yên dọc lối đi trong công viên!',
      clue_en: 'I am small, hard, and rest quietly along the park path!',
      hint_vi: 'Nhìn xuống mép đường dạo hoặc bồn cây nhé.',
      hint_en: 'Check along the garden path or planter edge.',
      material_vi: 'Đá khoáng',
      material_en: 'Mineral Stone',
      fact_vi: 'Nước chảy qua lâu ngày mài mòn các góc nhọn giúp viên sỏi tròn nhẵn.',
      fact_en: 'Flowing water tumbles rocks over time until their edges turn smooth.',
    },
    {
      id: 'park_bench',
      objectImg: '/objects/bench.webp',
      name_vi: 'Ghế dài công viên',
      name_en: 'Park bench',
      difficulty: 'easy',
      clue_vi: 'Đi dạo mỏi chân, nhiều người có thể cùng ngồi nghỉ trên mình!',
      clue_en: 'Tired from walking? Several people can sit and rest on me together!',
      hint_vi: 'Mình đứng dọc lối đi dưới bóng cây mát.',
      hint_en: 'I sit beside walkways under shady trees.',
      material_vi: 'Gỗ & Sắt',
      material_en: 'Wood & Iron',
      fact_vi: 'Các thanh gỗ ghế công viên đặt cách nhau để nước mưa thoát nhanh không đọng lại.',
      fact_en: 'Slats on a park bench have gaps so rainwater drains away fast.',
    },
    {
      id: 'park_trash_bin',
      objectImg: '/objects/trash_bin.webp',
      name_vi: 'Thùng rác',
      name_en: 'Trash bin',
      difficulty: 'hard',
      clue_vi: 'Bỏ vỏ kẹo vào bụng mình để công viên luôn sạch đẹp nhé!',
      clue_en: 'Feed wrappers into me to keep the park clean and green!',
      hint_vi: 'Mình thường đứng gần ghế đá hoặc cổng công viên.',
      hint_en: 'I usually stand near benches or park entrances.',
      material_vi: 'Nhựa tái chế',
      material_en: 'Recycled Plastic',
      fact_vi: 'Phân loại rác tái chế giúp tiết kiệm tài nguyên và bảo vệ môi trường.',
      fact_en: 'Sorting recyclables saves resources and keeps nature healthy.',
    },
  ],
};

export const EXPEDITION_CHALLENGES = [
  {
    vi: 'Em hãy tìm và chụp một món đồ màu đỏ hoặc vàng nhỏ hơn bàn tay em nhé.',
    en: 'Find and photograph a red or yellow object that is smaller than your hand.',
    hint_vi: 'Có thể là nắp chai, cục tẩy màu, bút sáp hoặc chiếc lá vàng!',
    hint_en: 'Try a bottle cap, colorful eraser, crayon, or yellow leaf!',
  },
  {
    vi: 'Em hãy tìm một món đồ có bề mặt nhẵn bóng và chạm vào thấy mát nhé.',
    en: 'Find an object with a smooth surface that feels cool to the touch.',
    hint_vi: 'Hãy thử tìm chiếc thìa inox, bình nước hoặc mặt kính nhé!',
    hint_en: 'Try a metal spoon, water bottle, or glass window!',
  },
  {
    vi: 'Em hãy chụp hai món đồ đặt cạnh nhau: một món mềm và một món cứng nhé.',
    en: 'Photograph two objects side by side: one soft and one hard.',
    hint_vi: 'Ví dụ: gối tựa cạnh quyển sách, hoặc khăn mặt cạnh chiếc cốc!',
    hint_en: 'For example: a cushion next to a book, or a towel beside a cup!',
  },
];
