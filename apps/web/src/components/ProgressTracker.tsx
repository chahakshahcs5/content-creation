import { Box, LinearProgress, Typography, alpha, useTheme } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';

interface Step {
  label: string;
  status: 'pending' | 'active' | 'completed' | 'error';
}

interface ProgressTrackerProps {
  steps: Step[];
  currentProgress?: number;
}

export function ProgressTracker({ steps, currentProgress }: ProgressTrackerProps) {
  const theme = useTheme();

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        {steps.map((step, index) => (
          <Box
            key={index}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              flex: 1,
            }}
          >
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 1,
                backgroundColor:
                  step.status === 'completed'
                    ? 'success.main'
                    : step.status === 'active'
                      ? 'primary.main'
                      : step.status === 'error'
                        ? 'error.main'
                        : alpha(theme.palette.text.primary, 0.1),
                color:
                  step.status === 'pending'
                    ? 'text.secondary'
                    : '#fff',
                transition: 'all 0.3s ease',
                animation:
                  step.status === 'active'
                    ? 'pulse 2s ease-in-out infinite'
                    : undefined,
                '@keyframes pulse': {
                  '0%, 100%': { boxShadow: `0 0 0 0 ${alpha(theme.palette.primary.main, 0.4)}` },
                  '50%': { boxShadow: `0 0 0 8px ${alpha(theme.palette.primary.main, 0)}` },
                },
              }}
            >
              {step.status === 'completed' ? (
                <CheckCircleIcon sx={{ fontSize: 20 }} />
              ) : (
                <Typography variant="body2" fontWeight={700}>
                  {index + 1}
                </Typography>
              )}
            </Box>
            <Typography
              variant="caption"
              fontWeight={step.status === 'active' ? 700 : 500}
              color={
                step.status === 'active'
                  ? 'primary.main'
                  : step.status === 'completed'
                    ? 'success.main'
                    : 'text.secondary'
              }
              sx={{ textAlign: 'center' }}
            >
              {step.label}
            </Typography>
          </Box>
        ))}
      </Box>

      {currentProgress !== undefined && (
        <LinearProgress
          variant="determinate"
          value={currentProgress}
          sx={{
            height: 6,
            borderRadius: 3,
            backgroundColor: alpha(theme.palette.primary.main, 0.1),
            '& .MuiLinearProgress-bar': {
              borderRadius: 3,
              background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            },
          }}
        />
      )}
    </Box>
  );
}
