import { TopicData } from './types';

export function topicMatchesQuery(topic: TopicData, query: string): boolean {
  const q = query.toLowerCase();

  return (
    (topic?.title ?? '').toLowerCase().includes(q) ||
    (topic?.category ?? '').toLowerCase().includes(q) ||
    (topic?.description ?? '').toLowerCase().includes(q)
  );
}

export function filterTopics(topics: TopicData[], query: string): TopicData[] {
  if (!query) return topics;

  return topics.filter((t: TopicData) => topicMatchesQuery(t, query));
}
