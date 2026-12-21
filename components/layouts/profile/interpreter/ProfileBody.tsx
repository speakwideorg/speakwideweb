import { mediaUrl } from '@/api/endpoints';
import { useInterpreterData } from '@/hooks/react-query/useVisitor';
import { downloadFile, maskEIN, maskSSN } from '@/lib/functions/_helpers.lib';
import {
  certificationReviewNote,
  certificationStatusText,
} from '@/lib/functions/certification.lib';
import BusinessIcon from '@/ui/Icons/BusinessIcon';
import DocumentsIcon from '@/ui/Icons/DocumentsIcon';
import DownloadIcon from '@/ui/Icons/DownloadIcon';
import ImageIcon2 from '@/ui/Icons/ImageIcon2';
import InfoIcon from '@/ui/Icons/InfoIcon';
import LicenseIcon from '@/ui/Icons/LicenseIcon';
import MapIcon2 from '@/ui/Icons/MapIcon2';
import PdfIcon2 from '@/ui/Icons/PdfIcon2';
import ProfileDetailsIcon from '@/ui/Icons/ProfileDetailsIcon';
import {
  Box,
  CircularProgress,
  Grid2,
  IconButton,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import dayjs from 'dayjs';

const formatFileName = (fileName: string) => {
  if (!fileName) return '';
  const parts = fileName.split('-');
  if (parts.length > 1 && !isNaN(Number(parts[0]))) {
    return parts.slice(1).join('-');
  }
  return fileName;
};

function ProfileBodyInt() {
  const theme = useTheme();
  const { interpreterData, isInterpreterLoading } = useInterpreterData();

  if (isInterpreterLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Grid2 container spacing={{ sm: '37px', xs: '20px' }}>
      <Grid2 size={{ xs: 12 }}>
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
          flexWrap={'wrap'}
          className='common-head-stack'
        >
          <Typography className='title'>Profile Details</Typography>
          <i className='icon'>
            <ProfileDetailsIcon />
          </i>
        </Stack>
        <Box className='details-box-main'>
          <Grid2 container spacing={{ sm: '20px', xs: '10px' }}>
            <Grid2 size={{ md: 3, xs: 12 }}>
              <Box className='details-box'>
                <Typography className='input-label' variant='body2'>
                  Full Name
                </Typography>
                <Typography className='input-value'>{interpreterData?.full_name}</Typography>
              </Box>
            </Grid2>
            <Grid2 size={{ md: 4, xs: 12 }}>
              <Box className='details-box'>
                <Typography className='input-label' variant='body2'>
                  Email
                </Typography>
                <Typography className='input-value'>{interpreterData?.email}</Typography>
              </Box>
            </Grid2>
            <Grid2 size={{ md: 2, xs: 12 }}>
              <Box className='details-box'>
                <Typography className='input-label' variant='body2'>
                  Gender
                </Typography>
                <Typography className='input-value'>{interpreterData?.gender}</Typography>
              </Box>
            </Grid2>
            <Grid2
              size={{ md: 3, xs: 12 }}
              sx={{ display: 'flex', justifyContent: { md: 'flex-end', xs: 'flex-start' } }}
            >
              <Box className='details-box' sx={{ textAlign: { xs: 'left' } }}>
                <Typography className='input-label' variant='body2'>
                  Phone
                </Typography>
                <Typography className='input-value'>{interpreterData?.phone}</Typography>
              </Box>
            </Grid2>
          </Grid2>
        </Box>
      </Grid2>
      <Grid2 size={{ xs: 12 }}>
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
          flexWrap={'wrap'}
          className='common-head-stack'
        >
          <Typography className='title'>About Me</Typography>
          <i className='icon'>
            <InfoIcon IconWidth='24' IconHeight='24' IconColor={theme.palette.primary.main} />
          </i>
        </Stack>
        <Box className='details-box-main'>
          <Grid2 container spacing={{ sm: '20px', xs: '10px' }}>
            <Grid2 size={{ xs: 12 }}>
              <Box className='details-box'>
                <Typography
                  fontSize={'18px'}
                  fontWeight={400}
                  color={theme.palette.customColors.light}
                >
                  {interpreterData?.objectives}
                </Typography>
              </Box>
            </Grid2>
          </Grid2>
        </Box>
      </Grid2>
      <Grid2 size={{ xs: 12 }}>
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
          flexWrap={'wrap'}
          className='common-head-stack'
        >
          <Typography className='title'>Address</Typography>
          <i className='icon'>
            <MapIcon2 />
          </i>
        </Stack>
        <Box className='details-box-main'>
          <Grid2 container spacing={{ sm: '20px', xs: '10px' }}>
            <Grid2 size={{ xs: 12 }}>
              <Box className='details-box'>
                <Typography
                  fontSize={'18px'}
                  fontWeight={400}
                  color={theme.palette.customColors.light}
                >
                  {interpreterData?.address}
                </Typography>
              </Box>
            </Grid2>
          </Grid2>
        </Box>
      </Grid2>
      <Grid2 size={{ xs: 12 }}>
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
          flexWrap={'wrap'}
          className='common-head-stack'
        >
          <Typography className='title'>Business Information</Typography>
          <i className='icon'>
            <BusinessIcon />
          </i>
        </Stack>
        <Box className='details-box-main'>
          <Grid2 container spacing={{ sm: '20px', xs: '10px' }}>
            <Grid2 size={{ md: 4.5, xs: 12 }}>
              <Box className='details-box'>
                <Typography className='input-label' variant='body2'>
                  Area Of Expertise
                </Typography>
                <Typography className='input-value'>
                  {interpreterData?.areas_of_expertise
                    ?.map(item => item.expertise_display_name)
                    ?.join(' ,')}
                </Typography>
              </Box>
            </Grid2>
            <Grid2 size={{ md: 3.5, xs: 12 }}>
              <Box className='details-box'>
                <Typography className='input-label' variant='body2'>
                  Supported Languages
                </Typography>
                <Typography className='input-value'>
                  {interpreterData?.languages.map(item => item.language_display_name).join(' ,')}
                </Typography>
              </Box>
            </Grid2>
            <Grid2
              size={{ md: 4, xs: 12 }}
              sx={{ display: 'flex', justifyContent: { md: 'flex-end', xs: 'flex-start' } }}
            >
              <Box className='details-box' sx={{ textAlign: { xs: 'left' } }}>
                <Typography className='input-label' variant='body2'>
                  EIN
                </Typography>
                <Typography className='input-value'>{maskEIN(interpreterData?.ein)}</Typography>
              </Box>
            </Grid2>
            <Grid2 size={{ md: 4.5, xs: 12 }}>
              <Box className='details-box'>
                <Typography className='input-label' variant='body2'>
                  Social Security Number
                </Typography>
                <Typography className='input-value'>
                  {maskSSN(interpreterData?.social_security_number)}
                </Typography>
              </Box>
            </Grid2>
            <Grid2 size={{ md: 3.5, xs: 12 }}>
              <Box className='details-box'>
                <Typography className='input-label' variant='body2'>
                  Title
                </Typography>
                <Typography className='input-value'>CEO</Typography>
              </Box>
            </Grid2>
          </Grid2>
        </Box>
      </Grid2>
      <Grid2 size={{ xs: 12 }}>
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
          flexWrap={'wrap'}
          className='common-head-stack'
        >
          <Typography className='title'>Certifications</Typography>
          <i className='icon'>
            <DocumentsIcon />
          </i>
        </Stack>
        <Box className='details-box-main'>
          <Box sx={{ mb: 2 }}>
            <Typography variant='body2' sx={{ fontWeight: 600 }}>
              Status: {certificationStatusText(interpreterData)}
            </Typography>
            {interpreterData?.certification_review_pending && (
              <Typography variant='caption' color='text.secondary' component='p'>
                {certificationReviewNote}
              </Typography>
            )}
          </Box>
          {interpreterData?.certificate_documents &&
          interpreterData.certificate_documents.length > 0 ? (
            <Grid2 container spacing={2}>
              {interpreterData.certificate_documents.map(item => {
                const displayName = formatFileName(item.document);
                const isPdf = item.document?.toLowerCase().endsWith('.pdf');
                return (
                  <Grid2 size={{ lg: 4, md: 6, xs: 12 }} key={item._id || item.document}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '12px 16px',
                        borderRadius: '12px',
                        border: '1px solid',
                        borderColor: 'divider',
                        backgroundColor: 'background.paper',
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.03)',
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': {
                          borderColor: 'primary.main',
                          boxShadow: '0 4px 14px rgba(0, 0, 0, 0.08)',
                        },
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '42px',
                          height: '42px',
                          borderRadius: '10px',
                          backgroundColor: isPdf ? '#ffefef' : '#eef4ff',
                          flexShrink: 0,
                        }}
                      >
                        {isPdf ? <PdfIcon2 /> : <ImageIcon2 />}
                      </Box>

                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Tooltip title={displayName} arrow placement='top'>
                          <Typography
                            variant='body2'
                            sx={{
                              fontWeight: 600,
                              color: 'text.primary',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              display: 'block',
                            }}
                          >
                            {displayName}
                          </Typography>
                        </Tooltip>
                        {item.expiration_date && (
                          <Typography
                            variant='caption'
                            sx={{
                              color: 'text.secondary',
                              display: 'block',
                              mt: '2px',
                              fontSize: '12px',
                            }}
                          >
                            Expires: {dayjs(item.expiration_date).format('MMM DD, YYYY')}
                          </Typography>
                        )}
                      </Box>

                      <IconButton
                        size='small'
                        aria-label='download certificate'
                        onClick={() =>
                          downloadFile(
                            mediaUrl(`interpreter_certificate/${item.document}`),
                            item.document
                          )
                        }
                        sx={{
                          color: 'primary.main',
                          backgroundColor: 'action.hover',
                          '&:hover': {
                            backgroundColor: 'primary.main',
                            color: '#ffffff',
                          },
                          transition: 'all 0.2s ease-in-out',
                          flexShrink: 0,
                        }}
                      >
                        <DownloadIcon />
                      </IconButton>
                    </Box>
                  </Grid2>
                );
              })}
            </Grid2>
          ) : (
            <Typography variant='body2' color='text.secondary' sx={{ py: 1 }}>
              No certificates uploaded.
            </Typography>
          )}
        </Box>
      </Grid2>
      <Grid2 size={{ xs: 12 }}>
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
          flexWrap={'wrap'}
          className='common-head-stack'
        >
          <Typography className='title'>Resume / CV</Typography>
          <i className='icon'>
            <DocumentsIcon />
          </i>
        </Stack>
        <Box className='details-box-main'>
          {interpreterData?.resume_document ? (
            <Stack direction='row' alignItems='center' spacing={1.5}>
              <Typography variant='body2' sx={{ fontWeight: 600, wordBreak: 'break-all' }}>
                {formatFileName(interpreterData.resume_document)}
              </Typography>
              <IconButton
                size='small'
                aria-label='download resume'
                onClick={() =>
                  downloadFile(
                    mediaUrl(`interpreter_resume/${interpreterData.resume_document}`),
                    interpreterData.resume_document || 'resume'
                  )
                }
                sx={{ color: 'primary.main', backgroundColor: 'action.hover' }}
              >
                <DownloadIcon />
              </IconButton>
            </Stack>
          ) : (
            <Typography variant='body2' color='text.secondary' sx={{ py: 1 }}>
              No resume uploaded.
            </Typography>
          )}
        </Box>
      </Grid2>
      <Grid2 size={{ xs: 12 }}>
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
          flexWrap={'wrap'}
          className='common-head-stack'
        >
          <Typography className='title'>Drivers License / Identification Card</Typography>
          <i className='icon'>
            <LicenseIcon />
          </i>
        </Stack>
        <Box className='details-box-main'>
          {interpreterData?.identity_proofs && interpreterData.identity_proofs.length > 0 ? (
            <Grid2 container spacing={2}>
              {interpreterData.identity_proofs.map(item => {
                const displayName = formatFileName(item);
                const isPdf = item?.toLowerCase().endsWith('.pdf');
                return (
                  <Grid2 size={{ lg: 4, md: 6, xs: 12 }} key={item}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '12px 16px',
                        borderRadius: '12px',
                        border: '1px solid',
                        borderColor: 'divider',
                        backgroundColor: 'background.paper',
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.03)',
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': {
                          borderColor: 'primary.main',
                          boxShadow: '0 4px 14px rgba(0, 0, 0, 0.08)',
                        },
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '42px',
                          height: '42px',
                          borderRadius: '10px',
                          backgroundColor: isPdf ? '#ffefef' : '#eef4ff',
                          flexShrink: 0,
                        }}
                      >
                        {isPdf ? <PdfIcon2 /> : <ImageIcon2 />}
                      </Box>

                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Tooltip title={displayName} arrow placement='top'>
                          <Typography
                            variant='body2'
                            sx={{
                              fontWeight: 600,
                              color: 'text.primary',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              display: 'block',
                            }}
                          >
                            {displayName}
                          </Typography>
                        </Tooltip>
                      </Box>

                      <IconButton
                        size='small'
                        aria-label='download identity proof'
                        onClick={() =>
                          downloadFile(mediaUrl(`interpreter_identity_proofs/${item}`), item)
                        }
                        sx={{
                          color: 'primary.main',
                          backgroundColor: 'action.hover',
                          '&:hover': {
                            backgroundColor: 'primary.main',
                            color: '#ffffff',
                          },
                          transition: 'all 0.2s ease-in-out',
                          flexShrink: 0,
                        }}
                      >
                        <DownloadIcon />
                      </IconButton>
                    </Box>
                  </Grid2>
                );
              })}
            </Grid2>
          ) : (
            <Typography variant='body2' color='text.secondary' sx={{ py: 1 }}>
              No drivers license or ID proof uploaded.
            </Typography>
          )}
        </Box>
      </Grid2>
    </Grid2>
  );
}

export default ProfileBodyInt;
