import { IngestView } from '@/features/ingest/components/ingest-view';
import { DATE_PARAM, parseSource, SOURCE_PARAM } from '@/features/ingest/constants';
import { firstParam } from '@/features/tenants/routes';
import { isDay } from '@/lib/utc-day';

interface IngestFailuresPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function IngestFailuresPage({ searchParams }: IngestFailuresPageProps) {
  const query = await searchParams;
  const source = parseSource(firstParam(query[SOURCE_PARAM]));
  const day = firstParam(query[DATE_PARAM]);
  const date = isDay(day) ? day : undefined;
  // The key restarts the filters when a link opens another statement
  return <IngestView key={`${source}-${date}`} source={source} date={date} />;
}
