// F1 agents from the canvas; anchors are their commission over the last 30 days
import type { DimOption } from './types';

export interface AgentSeed extends DimOption {
  tenant: string;
  // Commission over the last 30 days, used to derive the daily share
  anchor: number;
}

export const AGENT_SEEDS: AgentSeed[] = [
  {
    id: 'lan',
    label: 'Trần Thị Lan',
    initials: 'TL',
    tone: 2,
    tenant: 'exness',
    anchor: 12804.4,
    joinedAt: '2025-08-12'
  },
  {
    id: 'thao',
    label: 'Nguyễn Thị Phương Thảo',
    initials: 'PT',
    tone: 3,
    tenant: 'exness',
    anchor: 10226.1,
    joinedAt: '2025-10-02'
  },
  {
    id: 'bao',
    label: 'Lê Quốc Bảo',
    initials: 'QB',
    tone: 4,
    tenant: 'exness',
    anchor: 6318.65,
    joinedAt: '2026-05-19'
  },
  {
    id: 'huy',
    label: 'Hoàng Gia Huy',
    initials: 'HH',
    tone: 1,
    tenant: 'sanb',
    anchor: 4872.3,
    joinedAt: '2025-09-21'
  },
  {
    id: 'duc',
    label: 'Phạm Minh Đức',
    initials: 'MĐ',
    tone: 5,
    tenant: 'exness',
    anchor: 4155.2,
    joinedAt: '2026-06-08'
  },
  {
    id: 'tung',
    label: 'Đỗ Thanh Tùng',
    initials: 'TT',
    tone: 1,
    tenant: 'exness',
    anchor: 3420.15,
    joinedAt: '2026-06-30'
  },
  {
    id: 'mai',
    label: 'Vũ Thị Mai',
    initials: 'VM',
    tone: 3,
    tenant: 'exness',
    anchor: 2986.4,
    joinedAt: '2026-07-14'
  },
  {
    id: 'nam',
    label: 'Bùi Văn Nam',
    initials: 'BN',
    tone: 4,
    tenant: 'exness',
    anchor: 2210.6,
    joinedAt: '2026-08-03'
  },
  {
    id: 'trang',
    label: 'Lý Thu Trang',
    initials: 'LT',
    tone: 5,
    tenant: 'sanb',
    anchor: 2140.75,
    joinedAt: '2026-10-21'
  },
  {
    id: 'ngocanh',
    label: 'Đặng Ngọc Anh',
    initials: 'NA',
    tone: 2,
    tenant: 'exness',
    anchor: 1240.25,
    joinedAt: '2026-10-27'
  },
  {
    id: 'long',
    label: 'Ngô Đức Long',
    initials: 'ĐL',
    tone: 3,
    tenant: 'sanb',
    anchor: 1094.4,
    joinedAt: '2026-11-02'
  },
  {
    id: 'hoainam',
    label: 'Trịnh Hoài Nam',
    initials: 'HN',
    tone: 1,
    tenant: 'exness',
    anchor: 949,
    joinedAt: '2026-11-03'
  }
];
