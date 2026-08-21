// Gaming X Center - Official Hanoi Cyber Game Menu & Branch Data

const GAMING_X_BRANCHES = [
  {
    id: 'gx-nguyentrai',
    name: 'Gaming X - Nguyễn Trãi',
    address: 'Tầng 3, 424 Nguyễn Trãi, Thanh Xuân, Hà Nội',
    phone: '0988.123.456',
    pcCount: '200+ Máy (Màn 540Hz Esport)',
    status: 'Hoạt động (24/7)'
  },
  {
    id: 'gx-nguyenngocvu',
    name: 'Gaming X - Nguyễn Ngọc Vũ',
    address: '123 Nguyễn Ngọc Vũ, Cầu Giấy, Hà Nội',
    phone: '0988.654.321',
    pcCount: '150 Máy (RTX 4080 Super)',
    status: 'Hoạt động (24/7)'
  },
  {
    id: 'gx-thaithinh',
    name: 'Gaming X - Thái Thịnh',
    address: '90 Thái Thịnh, Đống Đa, Hà Nội',
    phone: '0988.999.888',
    pcCount: '180 Máy (Couple Zone & Streamer)',
    status: 'Hoạt động (24/7)'
  },
  {
    id: 'gx-conhue',
    name: 'Gaming X - Cổ Nhuế',
    address: '521 Cổ Nhuế, Bắc Từ Liêm, Hà Nội',
    phone: '0988.777.666',
    pcCount: '120 Máy (ZOWIE 240Hz)',
    status: 'Hoạt động (24/7)'
  }
];

const FOOD_MENU = [
  {
    id: 'f01',
    name: 'Mì Xào Bắp Bò Gaming X Special',
    category: 'MonChinh',
    price: 45000,
    timeMinutes: 12,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&auto=format&fit=crop&q=80',
    description: 'Món tủ của Gaming X: Mì tôm xào giòn dai với bắp bò Úc tươi, trứng ốp la lòng đào và sốt đậm đà.',
    isPopular: true,
    tags: ['Bán chạy nhất Gaming X', 'Nóng hổi']
  },
  {
    id: 'f02',
    name: 'Cơm Gà Xối Mỡ Sốt Tỏi Ớt (Nguyễn Trãi)',
    category: 'MonChinh',
    price: 52000,
    timeMinutes: 15,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80',
    description: 'Đùi gà góc tư chiên giòn rụm, cơm chiên hoàng kim kèm canh súp gà & sốt tỏi ớt đặc biệt.',
    isPopular: true,
    tags: ['Đặc sản Gaming X', 'Giòn rụm']
  },
  {
    id: 'f03',
    name: 'Cơm Sườn Nướng Mật Ong Gaming X',
    category: 'MonChinh',
    price: 48000,
    timeMinutes: 14,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80',
    description: 'Sườn nướng tẩm mật rừng thơm lừng, ăn kèm chả trứng, đồ chua và mỡ hành thơm nức.',
    isPopular: false,
    tags: ['Thơm ngon']
  },
  {
    id: 'f04',
    name: 'Khoai Tây Chiên Lắc Phô Mai Cheddar',
    category: 'Snack',
    price: 30000,
    timeMinutes: 8,
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80',
    description: 'Khoai tây bổ cau chiên giòn lắc phô mai Cheddar béo ngậy kèm tương ớt xí muội.',
    isPopular: true,
    tags: ['Ăn vặt', 'Giòn lâu']
  },
  {
    id: 'f05',
    name: 'Gà Viên Popcorn Chiên Giòn',
    category: 'Snack',
    price: 38000,
    timeMinutes: 10,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=600&auto=format&fit=crop&q=80',
    description: 'Thịt ức gà cắt viên vừa ăn chiên xù đậm vị, chấm sốt Mayo mù tạt mật ong.',
    isPopular: true,
    tags: ['Dễ ăn khi chơi game']
  },
  {
    id: 'f06',
    name: 'Trà Chanh Giã Tay Quảng Đông (1 Litre)',
    category: 'NuocUong',
    price: 28000,
    timeMinutes: 5,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop&q=80',
    description: 'Chanh nước thơm Quảng Đông giã tay kết hợp trà đen đậm đà, giải khát cực độ khi tryhard.',
    isPopular: true,
    tags: ['Giải nhiệt', 'Đồ uống HOT']
  },
  {
    id: 'f07',
    name: 'Sting Dâu Xô Đá Tuyết Gaming Fuel',
    category: 'NuocUong',
    price: 25000,
    timeMinutes: 3,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&auto=format&fit=crop&q=80',
    description: 'Sting dâu ướp lạnh rót xô đá tuyết kèm thạch dừa giòn sần sật giúp tỉnh táo cày đêm.',
    isPopular: true,
    tags: ['Tỉnh táo', 'Game thủ thích']
  },
  {
    id: 'f08',
    name: 'Combo Cày Đêm Ulti (Mì Bò + Sting + Khoai)',
    category: 'Combo',
    price: 89000,
    timeMinutes: 14,
    rating: 5.0,
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80',
    description: 'Combo tiết kiệm 15%: 01 Mì xào bắp bò Gaming X + 01 Khoai phô mai + 01 Sting dâu đá tuyết.',
    isPopular: true,
    tags: ['Tiết kiệm 15k', 'Combo Đêm']
  }
];

const INITIAL_ORDERS = [
  {
    id: 'GX-9021',
    customerName: 'Hoàng Nam (NamPro99)',
    seatNumber: 'VIP-08',
    floor: 'Tầng 2 (Khu VIP Nguyễn Trãi)',
    items: [
      { name: 'Mì Xào Bắp Bò Gaming X Special', qty: 1, price: 45000 },
      { name: 'Trà Chanh Giã Tay Quảng Đông', qty: 1, price: 28000 }
    ],
    totalPrice: 73000,
    createdAt: new Date(Date.now() - 8 * 60000).toISOString(),
    status: 'cooking',
    estimatedMinutes: 12,
    cookingSecondsRemaining: 720,
    courierName: 'Nguyễn Văn Minh (NV Giao Tầng 2)',
    paymentMethod: 'Ví Gaming X Credit',
    kitchenNote: 'Mì xào ít cay, trà chanh 50% đường'
  },
  {
    id: 'GX-9020',
    customerName: 'Trần Đức Anh',
    seatNumber: 'STR-02',
    floor: 'Tầng 3 (Phòng Stream Thái Thịnh)',
    items: [
      { name: 'Combo Cày Đêm Ulti', qty: 1, price: 89000 }
    ],
    totalPrice: 89000,
    createdAt: new Date(Date.now() - 14 * 60000).toISOString(),
    status: 'delivering',
    estimatedMinutes: 14,
    cookingSecondsRemaining: 0,
    courierName: 'Lê Hoàng Nam (NV Giao Tầng 3)',
    paymentMethod: 'Ví Gaming X Credit',
    kitchenNote: 'Giao nhanh trước giờ lên sóng'
  },
  {
    id: 'GX-9018',
    customerName: 'Lê Quốc Việt',
    seatNumber: 'STD-15',
    floor: 'Tầng 1 (Khu Arena Cổ Nhuế)',
    items: [
      { name: 'Cơm Gà Xối Mỡ Sốt Tỏi Ớt', qty: 1, price: 52000 },
      { name: 'Sting Dâu Xô Đá Tuyết', qty: 1, price: 25000 }
    ],
    totalPrice: 77000,
    createdAt: new Date(Date.now() - 25 * 60000).toISOString(),
    status: 'delivered',
    estimatedMinutes: 15,
    courierName: 'Phạm Minh Trí',
    paymentMethod: 'Ví Gaming X Credit',
    kitchenNote: 'Thêm tương ớt',
    feedback: {
      rating: 5,
      comment: 'Cơm gà siêu giòn nóng sốt, giao xuống tận máy chưa tới 12 phút!',
      tags: ['Nóng hổi', 'Giao nhanh', 'Ngon miệng'],
      createdAt: '2026-08-18 22:45:10',
      photoProof: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=500&auto=format&fit=crop&q=80'
    }
  }
];

const SAMPLE_PROOF_PHOTOS = [
  {
    title: 'Mì xào bắp bò Gaming X nóng sốt',
    url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&auto=format&fit=crop&q=80',
    type: 'good'
  },
  {
    title: 'Cơm gà giòn rụm vừa ra bếp',
    url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=500&auto=format&fit=crop&q=80',
    type: 'good'
  },
  {
    title: 'Khoai tây bị nguội / ỉu',
    url: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=500&auto=format&fit=crop&q=80',
    type: 'bad'
  },
  {
    title: 'Trà chanh giao tràn ly',
    url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop&q=80',
    type: 'bad'
  }
];
