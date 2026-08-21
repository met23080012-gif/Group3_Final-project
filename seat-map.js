// Gaming X Center - Official Hanoi Cyber Game PC Seat Layout & Specs

const PC_ZONES = [
  {
    id: 'VIP',
    name: 'Khu VIP Esport 540Hz (Tầng 2)',
    badge: 'FPS 540Hz Ultra',
    pricePerHour: 18000,
    specs: 'Core i9-14900K | RTX 4080 Super | RAM 32GB DDR5 | Monitor ROG Swift 540Hz 0.2ms | Ghế Công Thái Học Noblechairs',
    color: '#00f3ff'
  },
  {
    id: 'STR',
    name: 'Phòng Streamer Đôi (Tầng 3)',
    badge: 'Pro Studio 4K',
    pricePerHour: 28000,
    specs: 'Dual PC Core i9 + Elgato 4K Capture | RTX 4090 | Mic Shure SM7B | Cam Sony Alpha | Soundproof Studio',
    color: '#9d4edd'
  },
  {
    id: 'CPL',
    name: 'Khu Couple Đôi (Tầng 2)',
    badge: 'Gaming X Couple',
    pricePerHour: 22000,
    specs: 'Màn cong Samsung Odyssey 32" 240Hz | RTX 4070 Ti | Sofa đôi êm ái | Không gian riêng tư',
    color: '#ff2a85'
  },
  {
    id: 'STD',
    name: 'Khu Arena Thi Đấu (Tầng 1)',
    badge: 'ZOWIE 240Hz Arena',
    pricePerHour: 12000,
    specs: 'Core i7-13700F | RTX 4070 | RAM 32GB | Monitor BenQ ZOWIE XL2546K 240Hz DyAc+ | Phím cơ Ducky',
    color: '#ff5500'
  }
];

const PC_SEATS = [
  // VIP Zone (VIP-01 to VIP-12)
  ...Array.from({ length: 12 }, (_, i) => ({
    id: `VIP-${String(i + 1).padStart(2, '0')}`,
    zoneId: 'VIP',
    floor: 'Tầng 2',
    seatNumber: i + 1,
    status: [1, 3, 5, 8].includes(i + 1) ? 'occupied' : [2, 6].includes(i + 1) ? 'reserved' : 'available',
    currentUser: [1, 3, 5, 8].includes(i + 1) ? `ProGamer_VIP${i + 1}` : null,
    reservedTime: [2, 6].includes(i + 1) ? '23:30 Hôm nay' : null,
    hardware: PC_ZONES[0].specs
  })),

  // Streamer Zone (STR-01 to STR-06)
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `STR-${String(i + 1).padStart(2, '0')}`,
    zoneId: 'STR',
    floor: 'Tầng 3',
    seatNumber: i + 1,
    status: [2, 4].includes(i + 1) ? 'occupied' : [1].includes(i + 1) ? 'reserved' : 'available',
    currentUser: [2, 4].includes(i + 1) ? `Streamer_GamingX${i + 1}` : null,
    reservedTime: [1].includes(i + 1) ? '00:00 Đêm nay' : null,
    hardware: PC_ZONES[1].specs
  })),

  // Couple Zone (CPL-01 to CPL-08)
  ...Array.from({ length: 8 }, (_, i) => ({
    id: `CPL-${String(i + 1).padStart(2, '0')}`,
    zoneId: 'CPL',
    floor: 'Tầng 2',
    seatNumber: i + 1,
    status: [3, 4, 7].includes(i + 1) ? 'occupied' : [2].includes(i + 1) ? 'reserved' : 'available',
    currentUser: [3, 4, 7].includes(i + 1) ? `Couple_GX${i + 1}` : null,
    reservedTime: [2].includes(i + 1) ? '23:15 Hôm nay' : null,
    hardware: PC_ZONES[2].specs
  })),

  // Standard Zone (STD-01 to STD-22)
  ...Array.from({ length: 22 }, (_, i) => ({
    id: `STD-${String(i + 1).padStart(2, '0')}`,
    zoneId: 'STD',
    floor: 'Tầng 1',
    seatNumber: i + 1,
    status: [2, 5, 7, 9, 12, 14, 18, 20].includes(i + 1) ? 'occupied' : [4, 11].includes(i + 1) ? 'reserved' : 'available',
    currentUser: [2, 5, 7, 9, 12, 14, 18, 20].includes(i + 1) ? `Gamer_STD${i + 1}` : null,
    reservedTime: [4, 11].includes(i + 1) ? '23:45 Hôm nay' : null,
    hardware: PC_ZONES[3].specs
  }))
];

function getSeatStats() {
  const total = PC_SEATS.length;
  const available = PC_SEATS.filter(s => s.status === 'available').length;
  const occupied = PC_SEATS.filter(s => s.status === 'occupied').length;
  const reserved = PC_SEATS.filter(s => s.status === 'reserved').length;
  const occupancyRate = Math.round((occupied / total) * 100);

  return { total, available, occupied, reserved, occupancyRate };
}
