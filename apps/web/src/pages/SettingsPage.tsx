import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Skeleton,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  alpha,
  useTheme,
} from '@mui/material';
import InstagramIcon from '@mui/icons-material/Instagram';
import StorageIcon from '@mui/icons-material/Storage';
import SettingsApplicationsIcon from '@mui/icons-material/SettingsApplications';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import FolderIcon from '@mui/icons-material/Folder';
import ApiIcon from '@mui/icons-material/Api';
import MemoryIcon from '@mui/icons-material/Memory';
import { useSettings } from '../hooks/useSettings';

export function SettingsPage() {
  const theme = useTheme();
  const { data: settings, isLoading } = useSettings();

  if (isLoading) {
    return (
      <Box>
        <Typography variant="h4" fontWeight={800} gutterBottom>
          Settings
        </Typography>
        <Grid container spacing={3}>
          {[1, 2, 3].map((i) => (
            <Grid xs={12} md={6} key={i}>
              <Skeleton variant="rounded" height={250} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={800} gutterBottom>
        Settings
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        View your platform configuration and connection status.
      </Typography>

      <Grid container spacing={3}>
        {/* Instagram Connection */}
        <Grid xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    background: `linear-gradient(135deg, #E1306C, #F77737)`,
                    display: 'flex',
                  }}
                >
                  <InstagramIcon sx={{ color: '#fff', fontSize: 24 }} />
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" fontWeight={700}>
                    Instagram
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Private API
                  </Typography>
                </Box>
                <Chip
                  label={settings?.instagram.connected ? 'Connected' : 'Not Connected'}
                  color={settings?.instagram.connected ? 'success' : 'error'}
                  size="small"
                  icon={
                    settings?.instagram.connected ? (
                      <CheckCircleIcon />
                    ) : (
                      <CancelIcon />
                    )
                  }
                />
              </Box>

              <List dense disablePadding>
                <ListItem>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <ApiIcon fontSize="small" color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Connection Method"
                    secondary="Private API (Mobile)"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <CheckCircleIcon fontSize="small" color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Username"
                    secondary={
                      settings?.instagram.username || 'Not configured'
                    }
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Storage Configuration */}
        <Grid xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    backgroundColor: alpha(theme.palette.info.main, 0.1),
                    display: 'flex',
                  }}
                >
                  <StorageIcon sx={{ color: theme.palette.info.main, fontSize: 24 }} />
                </Box>
                <Typography variant="h6" fontWeight={700}>
                  Storage
                </Typography>
              </Box>

              <List dense disablePadding>
                <ListItem>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <FolderIcon fontSize="small" color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Storage Type"
                    secondary={settings?.storage.type?.toUpperCase() || 'LOCAL'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <FolderIcon fontSize="small" color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Storage Path"
                    secondary={settings?.storage.path || './uploads'}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Processing Configuration */}
        <Grid xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    backgroundColor: alpha(theme.palette.warning.main, 0.1),
                    display: 'flex',
                  }}
                >
                  <MemoryIcon sx={{ color: theme.palette.warning.main, fontSize: 24 }} />
                </Box>
                <Typography variant="h6" fontWeight={700}>
                  Processing
                </Typography>
              </Box>

              <List dense disablePadding>
                <ListItem>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <SettingsApplicationsIcon fontSize="small" color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary="LibreOffice Path"
                    secondary={settings?.processing.libreOfficePath || 'soffice'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <SettingsApplicationsIcon fontSize="small" color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Max File Size"
                    secondary={
                      settings?.processing.maxFileSize
                        ? `${(settings.processing.maxFileSize / (1024 * 1024)).toFixed(0)} MB`
                        : '50 MB'
                    }
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Application Configuration */}
        <Grid xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    backgroundColor: alpha(theme.palette.success.main, 0.1),
                    display: 'flex',
                  }}
                >
                  <SettingsApplicationsIcon
                    sx={{ color: theme.palette.success.main, fontSize: 24 }}
                  />
                </Box>
                <Typography variant="h6" fontWeight={700}>
                  Application
                </Typography>
              </Box>

              <List dense disablePadding>
                <ListItem>
                  <ListItemText
                    primary="Environment"
                    secondary={settings?.application.environment || 'development'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Port"
                    secondary={settings?.application.port || 3000}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="CORS Origin"
                    secondary={settings?.application.corsOrigin || 'http://localhost:5173'}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
