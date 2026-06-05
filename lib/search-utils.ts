import { AreaData, TopicData } from './types';

export function searchTopics(
  areas: AreaData[],
  query: string,
  filterAreaId?: number | 'all'
): (TopicData & { areaTitle: string })[] {
  const results: (TopicData & { areaTitle: string })[] = [];
  
  if (!query.trim()) return results;

  const q = query.toLowerCase();

  areas.forEach((area) => {
    if (filterAreaId !== 'all' && filterAreaId !== undefined && area.id !== filterAreaId) {
      return;
    }

    (area?.topics ?? []).forEach((topic) => {
      if (
        (topic?.title ?? '').toLowerCase().includes(q) ||
        (topic?.category ?? '').toLowerCase().includes(q) ||
        (topic?.description ?? '').toLowerCase().includes(q)
      ) {
        results.push({
          ...topic,
          areaTitle: area?.title ?? '',
        });
      }
    });
  });

  return results;
}

export function countSearchResults(
  areas: AreaData[],
  query: string,
  filterAreaId?: number | 'all'
): number {
  return searchTopics(areas, query, filterAreaId).length;
}
