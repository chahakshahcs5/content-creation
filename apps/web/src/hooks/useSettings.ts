import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '../api/settings.api';

export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: () => settingsApi.getSettings(),
    staleTime: 60_000,
  });
}
