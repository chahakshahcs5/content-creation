import { useCallback } from 'react';
import { useDropzone, type Accept } from 'react-dropzone';
import { Box, Typography, alpha, useTheme } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';

const ACCEPTED_FILES: Accept = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/webp': ['.webp'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
};

interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  disabled?: boolean;
}

export function FileDropzone({ onFileSelect, selectedFile, disabled }: FileDropzoneProps) {
  const theme = useTheme();

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect],
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: ACCEPTED_FILES,
    maxFiles: 1,
    disabled,
    maxSize: 50 * 1024 * 1024, // 50MB
  });

  const getBorderColor = () => {
    if (isDragReject) return theme.palette.error.main;
    if (isDragActive) return theme.palette.primary.main;
    if (selectedFile) return theme.palette.success.main;
    return alpha(theme.palette.text.primary, 0.2);
  };

  const getBgColor = () => {
    if (isDragReject) return alpha(theme.palette.error.main, 0.05);
    if (isDragActive) return alpha(theme.palette.primary.main, 0.05);
    return 'transparent';
  };

  return (
    <Box
      {...getRootProps()}
      sx={{
        border: `2px dashed ${getBorderColor()}`,
        borderRadius: 3,
        p: 5,
        textAlign: 'center',
        cursor: disabled ? 'not-allowed' : 'pointer',
        backgroundColor: getBgColor(),
        transition: 'all 0.3s ease',
        opacity: disabled ? 0.5 : 1,
        '&:hover': {
          borderColor: disabled ? undefined : theme.palette.primary.main,
          backgroundColor: disabled ? undefined : alpha(theme.palette.primary.main, 0.03),
        },
      }}
    >
      <input {...getInputProps()} />

      {selectedFile ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
          <InsertDriveFileIcon
            sx={{ fontSize: 48, color: 'success.main' }}
          />
          <Typography variant="h6" fontWeight={600}>
            {selectedFile.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB •{' '}
            {selectedFile.type.includes('presentation') ? 'PowerPoint' : 'Image'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Click or drag to replace
          </Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
          <CloudUploadIcon
            sx={{
              fontSize: 56,
              color: isDragActive ? 'primary.main' : 'text.secondary',
              transition: 'color 0.3s ease',
            }}
          />
          <Typography variant="h6" fontWeight={600}>
            {isDragActive ? 'Drop your file here' : 'Drag & drop your file'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            or click to browse
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              mt: 1,
              px: 2,
              py: 0.5,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.text.primary, 0.04),
            }}
          >
            PPTX • PNG • JPG • JPEG • WEBP — Max 50MB
          </Typography>
        </Box>
      )}

      {isDragReject && (
        <Typography variant="body2" color="error" sx={{ mt: 2 }}>
          Unsupported file type. Please use PPTX, PNG, JPG, JPEG, or WEBP.
        </Typography>
      )}
    </Box>
  );
}
