import { downloadFile } from '@/lib/functions/_helpers.lib';
import CrossIcon from '@/ui/Icons/CrossIcon';
import ImageIcon2 from '@/ui/Icons/ImageIcon2';
import PdfIcon2 from '@/ui/Icons/PdfIcon2';
import { Download as DownloadIcon } from '@mui/icons-material';
import { Box, Button, IconButton, InputLabel, Stack, Tooltip, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import FileUploadMultiple from './FileUploadMultiple';

interface IExistingFile {
  url: string;
  filename: string;
}

interface IFileUploadMultipleEditProps {
  existingFiles: IExistingFile[];
  onChange: (data: { keepUrls: string[]; newFiles: File[] }) => void;
  supportedFileText?: string;
  maxFiles?: number;
  accept?: string;
  size?: number;
  error?: string;
  label?: string;
}

const formatFileName = (fileName: string) => {
  if (!fileName) return '';
  const parts = fileName.split('-');
  if (parts.length > 1 && !isNaN(Number(parts[0]))) {
    return parts.slice(1).join('-');
  }
  return fileName;
};

export const FileUploadMultipleEdit: React.FC<IFileUploadMultipleEditProps> = ({
  existingFiles = [],
  onChange,
  supportedFileText = 'PNG, JPEG, PDF files only 2MB each',
  maxFiles = 5,
  accept = 'image/png, image/jpeg, image/jpg, application/pdf',
  size,
  error = '',
  label = 'Drivers License / Identification Card',
}) => {
  const [keptFiles, setKeptFiles] = useState<IExistingFile[]>(existingFiles);
  const [newFiles, setNewFiles] = useState<File[]>([]);

  // Get file icon based on file type
  const getFileIcon = (filename: string) => {
    const extension = filename?.toLowerCase().split('.').pop();
    if (extension === 'pdf') {
      return <PdfIcon2 />;
    }
    return <ImageIcon2 />;
  };

  // Handle download
  const handleDownload = (url: string, filename: string) => {
    downloadFile(url, filename);
  };

  // Remove existing file
  const handleRemoveExistingFile = (urlToRemove: string) => {
    const updatedKeptFiles = keptFiles.filter(file => file.url !== urlToRemove);
    setKeptFiles(updatedKeptFiles);

    // Trigger onChange
    const keepUrls = updatedKeptFiles.map(f => f.url);
    onChange({ keepUrls, newFiles });
  };

  // Handle new files from FileUploadMultiple component
  const handleNewFilesChange = (files: File[]) => {
    const totalExistingFiles = keptFiles.length;
    const maxNewFiles = Math.max(0, maxFiles - totalExistingFiles);
    const limitedNewFiles = files.slice(0, maxNewFiles);

    setNewFiles(limitedNewFiles);

    // Trigger onChange
    const keepUrls = keptFiles.map(f => f.url);
    onChange({ keepUrls, newFiles: limitedNewFiles });
  };

  // Initialize kept files on mount
  useEffect(() => {
    setKeptFiles(existingFiles);
  }, [existingFiles]);

  const totalFiles = keptFiles.length + newFiles.length;

  return (
    <Box>
      <InputLabel>{label}</InputLabel>
      <Box className='grey-box'>
        {/* Existing Files Display */}
        {keptFiles.length > 0 && (
          <Stack
            direction={'row'}
            alignItems={'center'}
            flexWrap={'wrap'}
            className='file-list-stack'
            gap={'10px'}
            sx={{ mb: '12px' }}
          >
            {keptFiles.map(file => {
              const displayName = formatFileName(file.filename);
              const isPdf = file.filename?.toLowerCase().endsWith('.pdf');
              return (
                <Stack
                  key={file.url}
                  direction={'row'}
                  alignItems={'center'}
                  spacing={'8px'}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    backgroundColor: 'background.paper',
                    borderRadius: '24px',
                    py: '6px',
                    px: '12px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      borderColor: 'primary.main',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                    },
                    maxWidth: '100%',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: isPdf ? '#ffefef' : '#eef4ff',
                      flexShrink: 0,
                    }}
                  >
                    {getFileIcon(file.filename)}
                  </Box>
                  <Tooltip title={displayName} arrow placement='top'>
                    <Typography
                      variant='body2'
                      sx={{
                        fontWeight: 600,
                        maxWidth: { sm: '180px', xs: '120px' },
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {displayName}
                    </Typography>
                  </Tooltip>
                  <IconButton
                    size='small'
                    aria-label='download'
                    className='download-icon-btn'
                    onClick={() => handleDownload(file.url, file.filename)}
                    sx={{
                      color: 'primary.main',
                      p: 0.5,
                      '&:hover': { backgroundColor: 'action.hover' },
                    }}
                  >
                    <DownloadIcon fontSize='small' />
                  </IconButton>
                  <Button
                    disableRipple
                    aria-label='remove'
                    className='cross-icon-btn'
                    onClick={() => handleRemoveExistingFile(file.url)}
                    sx={{ minWidth: 'auto', p: 0.5 }}
                  >
                    <CrossIcon />
                  </Button>
                </Stack>
              );
            })}
          </Stack>
        )}

        {/* New File Upload Component */}

        <FileUploadMultiple
          supportedFileText={`${supportedFileText} (${maxFiles - totalFiles} slots remaining)`}
          maxFiles={maxFiles - keptFiles.length}
          accept={accept}
          onChange={handleNewFilesChange}
          size={size}
          error={error}
        />
      </Box>
    </Box>
  );
};
