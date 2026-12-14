import { getCollection, type CollectionEntry } from 'astro:content';

export type AirportEntry = CollectionEntry<'airports'>;
export type AirportData = AirportEntry['data'];

/**
 * 动态读取 src/data/airports/ 下的所有机场品牌数据
 * 按商业展示排序字段 sortOrder 升序排列（不构成客观性能排名）
 */
export async function getAllAirports(): Promise<AirportData[]> {
  const entries = await getCollection('airports');
  return entries
    .map((entry) => entry.data)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.chineseName.localeCompare(b.chineseName, 'zh-CN'));
}

export async function getFeaturedAirports(): Promise<AirportData[]> {
  const all = await getAllAirports();
  return all.filter((a) => a.featured);
}

export function estimateReadMinutes(body: string): number {
  const chineseChars = (body.match(/[\u4e00-\u9fa5]/g) || []).length;
  const latinWords = (body.match(/[A-Za-z0-9_]+/g) || []).length;
  const totalUnits = chineseChars + latinWords;
  return Math.max(3, Math.ceil(totalUnits / 420));
}
