import { useState, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Divider,
  alpha,
  useTheme,
  CircularProgress,
} from '@mui/material';
import PublishIcon from '@mui/icons-material/Publish';
import SaveIcon from '@mui/icons-material/Save';
import { FileDropzone } from '../components/FileDropzone';
import { HashtagInput } from '../components/HashtagInput';
import { ProgressTracker } from '../components/ProgressTracker';
import { useUploadPost } from '../hooks/usePosts';
import { useSnackbar } from '../components/SnackbarProvider';

export function NewPostPage() {
  const theme = useTheme();
  const { showSnackbar } = useSnackbar();
  const { mutateAsync: upload, isPending, uploadProgress } = useUploadPost();

  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [altText, setAltText] = useState('');
  const [publishingState, setPublishingState] = useState<
    'idle' | 'uploading' | 'processing' | 'complete' | 'error'
  >('idle');

  const isPptx = file?.type.includes('presentation');
  const isImage = file?.type.startsWith('image/');

  const handleFileSelect = useCallback((selectedFile: File) => {
    setFile(selectedFile);
  }, []);

  const handleSubmit = async (action: 'publish' | 'draft') => {
    if (!file) {
      showSnackbar('Please select a file', 'warning');
      return;
    }

    if (!caption.trim()) {
      showSnackbar('Please add a caption', 'warning');
      return;
    }

    try {
      setPublishingState('uploading');

      await upload({
        file,
        metadata: {
          caption,
          hashtags,
          altText: altText || undefined,
          action,
        },
      });

      setPublishingState('processing');

      showSnackbar(
        action === 'publish'
          ? 'Post uploaded and queued for processing! 🚀'
          : 'Draft saved successfully! 💾',
        'success',
      );

      // Reset form after success
      setTimeout(() => {
        setFile(null);
        setCaption('');
        setHashtags([]);
        setAltText('');
        setPublishingState('idle');
      }, 2000);
    } catch (error) {
      setPublishingState('error');
      showSnackbar(`Upload failed: ${(error as Error).message}`, 'error');
      setTimeout(() => setPublishingState('idle'), 3000);
    }
  };

  const getProgressSteps = () => {
    const steps = [
      {
        label: 'Upload',
        status:
          publishingState === 'uploading'
            ? ('active' as const)
            : publishingState === 'processing' || publishingState === 'complete'
              ? ('completed' as const)
              : publishingState === 'error'
                ? ('error' as const)
                : ('pending' as const),
      },
      {
        label: 'Processing',
        status:
          publishingState === 'processing'
            ? ('active' as const)
            : publishingState === 'complete'
              ? ('completed' as const)
              : ('pending' as const),
      },
      {
        label: 'Publishing',
        status:
          publishingState === 'complete'
            ? ('completed' as const)
            : ('pending' as const),
      },
    ];
    return steps;
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={800} gutterBottom>
        Create New Post
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Upload a PPTX file or an image to publish to Instagram.
      </Typography>

      <Grid container spacing={3}>
        {/* Left Column — Upload & Preview */}
        <Grid xs={12} md={7}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Upload File
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                The system will automatically detect the file type and process it accordingly.
              </Typography>

              <FileDropzone
                onFileSelect={handleFileSelect}
                selectedFile={file}
                disabled={isPending}
              />

              {/* File Preview Info */}
              {file && (
                <Box
                  sx={{
                    mt: 3,
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: alpha(theme.palette.primary.main, 0.04),
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                  }}
                >
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    File Details
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Name:</strong> {file.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Size:</strong> {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Type:</strong>{' '}
                    {isPptx ? '📊 PowerPoint Presentation → Will be published as Carousel' : ''}
                    {isImage ? '🖼️ Image → Will be published as Single Image Post' : ''}
                  </Typography>

                  {/* Image Preview */}
                  {isImage && (
                    <Box
                      sx={{
                        mt: 2,
                        borderRadius: 2,
                        overflow: 'hidden',
                        maxHeight: 300,
                        display: 'flex',
                        justifyContent: 'center',
                      }}
                    >
                      <img
                        src={URL.createObjectURL(file)}
                        alt="Preview"
                        style={{
                          maxWidth: '100%',
                          maxHeight: 300,
                          objectFit: 'contain',
                          borderRadius: 8,
                        }}
                      />
                    </Box>
                  )}
                </Box>
              )}

              {/* Progress Tracker */}
              {publishingState !== 'idle' && (
                <Box sx={{ mt: 3 }}>
                  <ProgressTracker
                    steps={getProgressSteps()}
                    currentProgress={
                      publishingState === 'uploading' ? uploadProgress : undefined
                    }
                  />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column — Metadata Form */}
        <Grid xs={12} md={5}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Post Details
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 2 }}>
                <TextField
                  label="Caption"
                  multiline
                  rows={4}
                  fullWidth
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Write your Instagram caption..."
                  helperText={`${caption.length}/2200 characters`}
                  inputProps={{ maxLength: 2200 }}
                  size="small"
                />

                <HashtagInput value={hashtags} onChange={setHashtags} />

                <TextField
                  label="Alt Text (Optional)"
                  fullWidth
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Describe this image for accessibility"
                  helperText="Improves accessibility for visually impaired users"
                  size="small"
                />
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Action Buttons */}
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  fullWidth
                  startIcon={isPending ? <CircularProgress size={18} color="inherit" /> : <PublishIcon />}
                  onClick={() => handleSubmit('publish')}
                  disabled={!file || !caption.trim() || isPending}
                >
                  {isPending ? 'Uploading...' : 'Publish'}
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  size="large"
                  fullWidth
                  startIcon={<SaveIcon />}
                  onClick={() => handleSubmit('draft')}
                  disabled={!file || !caption.trim() || isPending}
                >
                  Save Draft
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
