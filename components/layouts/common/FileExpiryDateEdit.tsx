import { downloadFile } from '@/lib/functions/_helpers.lib';
import CrossIcon from '@/ui/Icons/CrossIcon';
import ImageIcon2 from '@/ui/Icons/ImageIcon2';
import PdfIcon2 from '@/ui/Icons/PdfIcon2';
import { Download as DownloadIcon } from '@mui/icons-material';
import { Box, Button, IconButton, InputLabel, Stack, Tooltip, Typography } from '@mui/material';
import dayjs, { Dayjs } from 'dayjs';
import React, { useEffect, useState } from 'react';
import FileExpiryDate from './FileExpiryDate';

interface IExistingFile {
  url: string;
  filename: string;
  expiryDate?: string; // ISO string
}

interface INewFileWithExpiry {
  file: File;
  expiryDate: string;
}

interface INewFileInput {
  id: number;
  file: File | null;
  expiryDate: Dayjs | null;
}

interface IFileExpiryDateEditProps {
  existingFiles?: IExistingFile[];
  onChange: (data: { keepUrls: string[]; newFiles: INewFileWithExpiry[] }) => void;
  supportedFileText?: string;
  errorText?: string;
  maxFiles?: number;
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

export const FileExpiryDateEdit: React.FC<IFileExpiryDateEditProps> = ({
  existingFiles = [],
  onChange,
  supportedFileText = 'PNG, JPEG, PDF files only 2MB',
  errorText = '',
  maxFiles = 5,
  label = 'Upload & Attach Certificates / Documents',
}) => {
  const [keptFiles, setKeptFiles] = useState<IExistingFile[]>(existingFiles);
  const [newFiles, setNewFiles] = useState<INewFileWithExpiry[]>([]);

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

  // Handle new files from FileExpiryDate component
  const handleNewFilesChange = (files: INewFileInput[]) => {
    const newFiles = files.map(item => ({
      file: item.file as File,
      expiryDate: item.expiryDate ? item.expiryDate?.toISOString() : '',
    }));
    setNewFiles(newFiles);

    // Trigger onChange
    const keepUrls = keptFiles.map(f => f.url);

    onChange({ keepUrls, newFiles: newFiles });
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
            gap={'10px'}
            sx={{
              mb: '12px',
            }}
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
                    {isPdf ? <PdfIcon2 /> : <ImageIcon2 />}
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
                  {file.expiryDate && (
                    <Typography
                      variant='caption'
                      sx={{ color: 'text.secondary', fontSize: '11px', flexShrink: 0 }}
                    >
                      (Expires: {dayjs(file.expiryDate).format('MMM DD, YYYY')})
                    </Typography>
                  )}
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

        <FileExpiryDate
          onChange={handleNewFilesChange}
          supportedFileText={`${supportedFileText} (${maxFiles - totalFiles} slots remaining)`}
          errorText={errorText}
          maxFiles={maxFiles - keptFiles.length}
        />
      </Box>
    </Box>
  );
};
