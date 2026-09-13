import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  alpha,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { useThemeMode } from '../theme/ThemeProvider';
import { useLocation } from 'react-router-dom';

interface TopBarProps {
  onMenuToggle: () => void;
  isMobile: boolean;
}

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/new-post': 'Create New Post',
  '/posts': 'Posts History',
  '/settings': 'Settings',
};

export function TopBar({ onMenuToggle, isMobile }: TopBarProps) {
  const theme = useTheme();
  const { mode, toggleTheme } = useThemeMode();
  const location = useLocation();

  const pageTitle = pageTitles[location.pathname] || 'Dashboard';

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: alpha(theme.palette.background.default, 0.8),
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${theme.palette.divider}`,
        color: 'text.primary',
      }}
    >
      <Toolbar sx={{ px: { xs: 2, md: 4 } }}>
        {isMobile && (
          <IconButton
            edge="start"
            onClick={onMenuToggle}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
        )}

        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h6" fontWeight={700} noWrap>
            {pageTitle}
          </Typography>
        </Box>

        <IconButton
          onClick={toggleTheme}
          sx={{
            backgroundColor: alpha(theme.palette.text.primary, 0.04),
            '&:hover': {
              backgroundColor: alpha(theme.palette.text.primary, 0.08),
            },
          }}
        >
          {mode === 'dark' ? (
            <LightModeIcon fontSize="small" />
          ) : (
            <DarkModeIcon fontSize="small" />
          )}
        </IconButton>
      </Toolbar>
    </AppBar>
  );
}
