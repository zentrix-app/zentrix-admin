// Design-aligned 30-day sample data; replace once an agent analytics endpoint exists
import type { ZAvatarTone } from '@/components/zentrix/primitives';
import { AgentDto, AgentTopTraderDto } from './types';

type AgentSeed = [
  id: string,
  tenantCode: string,
  name: string,
  initials: string,
  tone: ZAvatarTone,
  referralCode: string,
  traders: number,
  lots: number,
  commissionUsd: number,
  changePct: number,
  clawbackPct: number,
  split: [r1: number, r2: number],
  topTraders: [string, number][]
];

const TREND_POINTS = 14;

// Commission shape from the design's detail panel for Trần Thị Lan
const LAN_TREND = [
  35.5, 37.6, 35.7, 43.1, 29.7, 34.2, 40.2, 33.2, 42.2, 44, 35.3, 36.7, 39.1, 37.1
];

// One row per agent, 30-day figures; kept on single lines for scanning
// prettier-ignore
const SEEDS: AgentSeed[] = [
  ['ag-lan', 'exness', 'Trần Thị Lan', 'TL', 2, 'LAN2025', 42, 2140.6, 12804.4, 11.2, 0.8, [70, 40], [['Lê Văn Hùng', 2061.3], ['Đặng Thu Hà', 958.75], ['Trương Văn Phúc', 716.8]]],
  ['ag-thao', 'exness', 'Nguyễn Thị Phương Thảo', 'PT', 3, 'THAO68', 37, 1702.35, 10226.1, 6.4, 1.1, [70, 40], [['Phan Hữu Lộc', 1648.2], ['Vũ Mai Anh', 1102.4], ['Kiều Đức Long', 640.15]]],
  ['ag-bao', 'exness', 'Lê Quốc Bảo', 'QB', 4, 'BAOLQ', 21, 1051.8, 6318.65, 14.9, 0.4, [65, 35], [['Hà Minh Tú', 1210.6], ['Lâm Thị Ngọc', 744.3], ['Tống Gia Bình', 402.9]]],
  ['ag-huy', 'sanb', 'Hoàng Gia Huy', 'HH', 1, 'HUYGIA', 18, 812.4, 4872.3, 22.5, 0, [60, 30], [['Cao Văn Thành', 988.4], ['Quách Thu Thủy', 610.25], ['Mạc Đình Khôi', 355.7]]],
  ['ag-duc', 'exness', 'Phạm Minh Đức', 'MĐ', 5, 'DUCPM', 16, 692.1, 4155.2, -3.1, 2.6, [65, 35], [['Âu Thanh Hải', 802.5], ['Dương Mỹ Duyên', 516.4], ['La Quốc Việt', 298.35]]],
  ['ag-tam', 'sanb', 'Đỗ Thanh Tâm', 'ĐT', 3, 'TAMDO', 11, 540, 3235.15, 4, 0.7, [60, 30], [['Thái Bảo Ngân', 640.1], ['Hồ Văn Tài', 402.85], ['Ninh Thị Hoa', 251.6]]],
  ['ag-yen', 'exness', 'Võ Hoàng Yến', 'VY', 1, 'YENVO', 9, 338.25, 2027.5, -12.8, 3.4, [60, 30], [['Lưu Gia Hân', 512.2], ['Khúc Văn Đạt', 301.75], ['Ông Thị My', 188.4]]],
  ['ag-anh', 'exness', 'Bùi Ngọc Ánh', 'BA', 4, 'ANHBUI', 7, 201.9, 1210.05, 1.9, 0, [60, 30], [['Giang Minh Trí', 330.6], ['Triệu Thu Sương', 214.05], ['Văn Đức Mạnh', 120.3]]],
  ['ag-khang', 'exness', 'Trịnh Minh Khang', 'MK', 2, 'KHANG86', 6, 168.4, 1004.2, 7.3, 0, [60, 30], [['Lò Văn Sáng', 290.4], ['Bạch Thị Liên', 176.2], ['Doãn Quang Hưng', 98.6]]],
  ['ag-trang', 'sanb', 'Mai Thu Trang', 'TT', 5, 'TRANGMAI', 5, 142.75, 856.3, -5.6, 1.9, [60, 30], [['Nông Văn Bình', 244.7], ['Viên Thị Hạnh', 150.35], ['Hứa Minh Quân', 92.1]]],
  ['ag-nam', 'exness', 'Lý Hải Nam', 'HN', 3, 'NAMLY', 4, 98.1, 588.6, 2.2, 0, [60, 30], [['Kim Ngọc Bích', 182.4], ['Sầm Văn Lực', 110.6], ['Phí Thị Thoa', 64.25]]],
  ['ag-diep', 'exness', 'Châu Ngọc Diệp', 'ND', 1, 'DIEPCHAU', 3, 71.3, 427.8, -8.9, 4.1, [60, 30], [['Tăng Văn Nghĩa', 150.2], ['Lã Thị Tuyết', 96.4]]],
  ['ag-vinh', 'sanb', 'Đinh Công Vinh', 'CV', 4, 'VINHDC', 2, 40.6, 243.55, 18, 0, [60, 30], [['Mẫn Quốc Toàn', 140.3], ['Thân Thị Nhung', 63.2]]],
  ['ag-son', 'exness', 'Tạ Quang Sơn', 'QS', 2, 'SONTA', 1, 12.2, 73.2, -21.4, 0, [60, 30], [['Cù Văn Kiên', 41.6]]]
];

// Smooth deterministic wave that leans with the period change
function seededTrend(seed: number, changePct: number): number[] {
  const lean = Math.sign(changePct) * 0.6;
  return Array.from({ length: TREND_POINTS }, (_, i) => {
    const wave = 5 * Math.sin(i * 1.3 + seed) + 3 * Math.sin(i * 0.7 + seed * 2);
    return Number((38 + wave + lean * i).toFixed(1));
  });
}

const toTopTraders = (rows: [string, number][]): AgentTopTraderDto[] =>
  rows.map(([name, commissionUsd]) => ({ name, commissionUsd }));

export const MOCK_AGENTS: AgentDto[] = SEEDS.map((seed, index) => {
  const [id, tenantCode, name, initials, avatarTone, referralCode, traders, lots] = seed;
  const [, , , , , , , , commissionUsd, changePct, clawbackPct, [r1Pct, r2Pct], top] = seed;
  return {
    id,
    tenantCode,
    name,
    initials,
    avatarTone,
    referralCode,
    traders,
    lots,
    commissionUsd,
    changePct,
    clawbackPct,
    r1Pct,
    r2Pct,
    trend: index === 0 ? LAN_TREND : seededTrend(index + 1, changePct),
    topTraders: toTopTraders(top)
  };
});
