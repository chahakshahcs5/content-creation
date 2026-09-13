import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  IconButton,
  Tooltip,
  Chip,
  Link,
  Skeleton,
  InputAdornment,
  alpha,
  useTheme,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import DeleteIcon from '@mui/icons-material/Delete';
import ReplayIcon from '@mui/icons-material/Replay';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { PostStatusChip } from '../components/PostStatusChip';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { usePosts, useRetryPost, useDeletePost } from '../hooks/usePosts';
import { useSnackbar } from '../components/SnackbarProvider';
import { formatDate, truncate } from '../utils/format';
import type { Post } from '../types';

export function PostsHistoryPage() {
  const theme = useTheme();
  const { showSnackbar } = useSnackbar();

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);

  const { data, isLoading, refetch } = usePosts({
    page: page + 1,
    limit: rowsPerPage,
    search: search || undefined,
  });

  const retryMutation = useRetryPost();
  const deleteMutation = useDeletePost();

  const posts = data?.items || [];
  const totalCount = data?.meta?.total || 0;

  const handleRetry = async (id: string) => {
    try {
      await retryMutation.mutateAsync(id);
      showSnackbar('Post queued for retry', 'success');
    } catch (error) {
      showSnackbar(`Retry failed: ${(error as Error).message}`, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      showSnackbar('Post deleted', 'success');
      setDeleteTarget(null);
    } catch (error) {
      showSnackbar(`Delete failed: ${(error as Error).message}`, 'error');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Posts History
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View and manage all your posts.
          </Typography>
        </Box>
        <Tooltip title="Refresh">
          <IconButton onClick={() => refetch()}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Card>
        <CardContent sx={{ p: 0 }}>
          {/* Search Bar */}
          <Box sx={{ p: 2.5, pb: 0 }}>
            <TextField
              fullWidth
              placeholder="Search posts by caption..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          {/* Table */}
          {isLoading ? (
            <Box sx={{ p: 3 }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} variant="rounded" height={52} sx={{ mb: 1, borderRadius: 2 }} />
              ))}
            </Box>
          ) : posts.length === 0 ? (
            <EmptyState
              title="No posts found"
              message={search ? 'Try a different search term.' : 'Create your first post to see it here.'}
            />
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Status</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Caption</TableCell>
                      <TableCell align="center">Media</TableCell>
                      <TableCell>Created</TableCell>
                      <TableCell>Instagram</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {posts.map((post) => (
                      <TableRow
                        key={post.id}
                        hover
                        sx={{
                          '&:last-child td': { border: 0 },
                          transition: 'background-color 0.2s ease',
                        }}
                      >
                        <TableCell>
                          <PostStatusChip status={post.status} />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={post.type}
                            size="small"
                            variant="outlined"
                            sx={{ fontSize: '0.7rem', fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={500}>
                            {truncate(post.caption || 'Untitled', 50)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2" color="text.secondary">
                            {post._count?.media || post.media?.length || 0}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(post.createdAt)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {post.instagramUrl ? (
                            <Link
                              href={post.instagramUrl}
                              target="_blank"
                              rel="noopener"
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                                fontSize: '0.8rem',
                              }}
                            >
                              View <OpenInNewIcon sx={{ fontSize: 14 }} />
                            </Link>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              —
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                            {post.status === 'FAILED' && (
                              <Tooltip title="Retry">
                                <IconButton
                                  size="small"
                                  color="warning"
                                  onClick={() => handleRetry(post.id)}
                                >
                                  <ReplayIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => setDeleteTarget(post)}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <TablePagination
                component="div"
                count={totalCount}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
                rowsPerPageOptions={[5, 10, 25, 50]}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Post"
        message={`Are you sure you want to delete "${truncate(deleteTarget?.caption || 'this post', 40)}"? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteMutation.isPending}
      />
    </Box>
  );
}
