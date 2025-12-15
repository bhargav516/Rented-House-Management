import { useState, useRef } from 'react'
import { useSnackbar } from 'notistack'
import {
  Box,
  Button,
  Typography,
  Stack,
  Paper,
  IconButton,
  CircularProgress,
} from '@mui/material'
import {
  CloudUpload,
  CameraAlt,
  Close,
  CheckCircle,
} from '@mui/icons-material'

const DocumentUpload = ({ label, value, onChange, accept = 'image/*' }) => {
  const [preview, setPreview] = useState(value || null)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)
  const cameraInputRef = useRef(null)
  const { enqueueSnackbar } = useSnackbar()

  const handleFileSelect = (event) => {
    const file = event.target.files[0]
    if (file) {
      processFile(file)
    }
  }

  const processFile = (file) => {
    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      enqueueSnackbar('File size must be less than 10MB', { variant: 'error' })
      return
    }

    // Validate file type
    if (!file.type.startsWith('image/') && !file.type.startsWith('application/pdf')) {
      enqueueSnackbar('Please upload an image or PDF file', { variant: 'error' })
      return
    }

    // Create preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result)
      }
      reader.readAsDataURL(file)
    } else {
      setPreview('pdf-file')
    }

    // Pass file to parent
    onChange(file)
  }

  const handleRemove = () => {
    setPreview(null)
    onChange(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (cameraInputRef.current) cameraInputRef.current.value = ''
  }

  const handleFileClick = () => {
    fileInputRef.current?.click()
  }

  const handleCameraClick = () => {
    cameraInputRef.current?.click()
  }

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        {label}
      </Typography>

      {!preview ? (
        <Paper
          variant="outlined"
          sx={{
            p: 3,
            textAlign: 'center',
            borderStyle: 'dashed',
            borderWidth: 2,
            borderColor: 'divider',
            '&:hover': {
              borderColor: 'primary.main',
              backgroundColor: 'action.hover',
            },
          }}
        >
          <Stack spacing={2} alignItems="center">
            <CloudUpload sx={{ fontSize: 48, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              Upload document (Image or PDF)
            </Typography>
            <Stack direction="row" spacing={2}>
              <Button
                variant="outlined"
                startIcon={<CloudUpload />}
                onClick={handleFileClick}
              >
                Choose File
              </Button>
              <Button
                variant="outlined"
                startIcon={<CameraAlt />}
                onClick={handleCameraClick}
              >
                Take Photo
              </Button>
            </Stack>
            <Typography variant="caption" color="text.secondary">
              Max file size: 10MB
            </Typography>
          </Stack>

          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
        </Paper>
      ) : (
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            position: 'relative',
          }}
        >
          <Stack spacing={1}>
            {preview === 'pdf-file' ? (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 200,
                  backgroundColor: 'grey.100',
                  borderRadius: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  PDF Document Selected
                </Typography>
              </Box>
            ) : (
              <Box
                component="img"
                src={preview}
                alt="Preview"
                sx={{
                  width: '100%',
                  maxHeight: 300,
                  objectFit: 'contain',
                  borderRadius: 1,
                }}
              />
            )}
            <Stack direction="row" spacing={1} alignItems="center">
              <CheckCircle color="success" fontSize="small" />
              <Typography variant="body2" color="success.main">
                Document selected
              </Typography>
            </Stack>
          </Stack>

          <IconButton
            size="small"
            onClick={handleRemove}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              backgroundColor: 'background.paper',
              '&:hover': {
                backgroundColor: 'error.main',
                color: 'white',
              },
            }}
          >
            <Close fontSize="small" />
          </IconButton>
        </Paper>
      )}
    </Box>
  )
}

export default DocumentUpload

