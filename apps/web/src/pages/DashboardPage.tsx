import { Grid, Box, Typography, Card, CardContent, List, ListItem, ListItemText, Skeleton, alpha, useTheme } from '@mui/material';
import ArticleIcon from '@mui/icons-material/Article';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import DraftsIcon from '@mui/icons-material/Drafts';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { StatsCard } from '../components/StatsCard';
import { PostStatusChip } from '../components/PostStatusChip';
import { EmptyState } from '../components/EmptyState';
import { useDashboard } from '../hooks/useDashboard';
import { formatRelativeTime, truncate } from '../utils/format';

export function DashboardPage() {
  const theme = useTheme();
  const { data, isLoading } = useDashboard();

  if (isLoading) {
    return (
      <Box>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {[1, 2, 3, 4].map((i) => (
            <Grid xs={12} sm={6} lg={3} key={i}>
              <Skeleton variant="rounded" height={140} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
        <Skeleton variant="rounded" height={400} sx={{ borderRadius: 3 }} />
      </Box>
    );
  }

  const stats = data?.stats;
  const recentActivity = data?.recentActivity || [];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} gutterBottom>
          Welcome back 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's what's happening with your content today.
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid xs={12} sm={6} lg={3}>
          <StatsCard
            title="Total Posts"
            value={stats?.total || 0}
            icon={ArticleIcon}
            color={theme.palette.primary.main}
            subtitle="All time"
          />
        </Grid>
        <Grid xs={12} sm={6} lg={3}>
          <StatsCard
            title="Published"
            value={stats?.published || 0}
            icon={CheckCircleIcon}
            color={theme.palette.success.main}
            subtitle="Successfully posted"
          />
        </Grid>
        <Grid xs={12} sm={6} lg={3}>
          <StatsCard
            title="Failed"
            value={stats?.failed || 0}
            icon={ErrorIcon}
            color={theme.palette.error.main}
            subtitle="Needs attention"
          />
        </Grid>
        <Grid xs={12} sm={6} lg={3}>
          <StatsCard
            title="Drafts"
            value={stats?.drafts || 0}
            icon={DraftsIcon}
            color={theme.palette.warning.main}
            subtitle="Awaiting publish"
          />
        </Grid>
      </Grid>

      {/* Recent Activity */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <TrendingUpIcon color="primary" />
            <Typography variant="h6" fontWeight={700}>
              Recent Activity
            </Typography>
          </Box>

          {recentActivity.length === 0 ? (
            <EmptyState
              title="No activity yet"
              message="Your recent posts will appear here. Start by creating a new post."
            />
          ) : (
            <List disablePadding>
              {recentActivity.map((item, index) => (
                <ListItem
                  key={item.id}
                  sx={{
                    px: 2,
                    py: 1.5,
                    borderRadius: 2,
                    mb: 0.5,
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.text.primary, 0.02),
                    },
                  }}
                  secondaryAction={
                    <PostStatusChip status={item.status} />
                  }
                >
                  <ListItemText
                    primary={truncate(item.caption || 'Untitled post', 60)}
                    secondary={`${item.type} • ${formatRelativeTime(item.createdAt)}`}
                    primaryTypographyProps={{ fontWeight: 500, fontSize: '0.9rem' }}
                    secondaryTypographyProps={{ fontSize: '0.75rem' }}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
