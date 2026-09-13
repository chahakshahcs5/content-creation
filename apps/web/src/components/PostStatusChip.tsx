import { Chip } from '@mui/material';
import type { PostStatus } from '../types';

const statusConfig: Record<PostStatus, { label: string; color: 'success' | 'error' | 'warning' | 'info' | 'default' }> = {
  DRAFT: { label: 'Draft', color: 'default' },
  PROCESSING: { label: 'Processing', color: 'warning' },
  PROCESSED: { label: 'Processed', color: 'info' },
  PUBLISHING: { label: 'Publishing', color: 'warning' },
  PUBLISHED: { label: 'Published', color: 'success' },
  FAILED: { label: 'Failed', color: 'error' },
};

interface PostStatusChipProps {
  status: PostStatus;
  size?: 'small' | 'medium';
}

export function PostStatusChip({ status, size = 'small' }: PostStatusChipProps) {
  const config = statusConfig[status] || { label: status, color: 'default' as const };

  return (
    <Chip
      label={config.label}
      color={config.color}
      size={size}
      variant="filled"
      sx={{
        fontWeight: 600,
        fontSize: size === 'small' ? '0.7rem' : '0.8rem',
        animation: ['PROCESSING', 'PUBLISHING'].includes(status)
          ? 'pulse 2s ease-in-out infinite'
          : undefined,
        '@keyframes pulse': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.6 },
        },
      }}
    />
  );
}
