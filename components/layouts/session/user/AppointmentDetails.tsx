import { mediaUrl } from '@/api/endpoints';
import { sessionDetailInterpreterApi } from '@/api/functions/session.api';
import InterpreterProfileModal, {
  formatRatingSummary,
} from '@/components/InterpreterProfileModal/InterpreterProfileModal';
import RatingModalContent from '@/components/RatingModalContent/RatingModalContent';
import SessionAdjustmentAlert from '@/components/SessionAdjustment/SessionAdjustmentAlert';
import MessageSessionButton from '@/components/SessionChat/MessageSessionButton';
import { queryKeys } from '@/config/constants';
import assest from '@/json/assest';
import {
  buildGoogleCalendarUrl,
  buildMapsDirectionsUrl,
  downloadIcsFile,
  ICalendarEvent,
} from '@/lib/functions/calendar.lib';
import { RequestedAppointmentDrawerStyled } from '@/styles/StyledComponents/ RequestedAppointmentDrawerStyled';
import CustomButtonPrimary from '@/ui/CustomButtons/CustomButtonPrimary';
import CalenderIcon2 from '@/ui/Icons/CalenderIcon2';
import CrossIcon2 from '@/ui/Icons/CrossIcon2';
import LanguageIcon from '@/ui/Icons/LanguageIcon';
import LocationOnIcon from '@/ui/Icons/LocationOnIcon';
import ProfileIcon from '@/ui/Icons/ProfileIcon';
import VideoIcon from '@/ui/Icons/VideoIcon';
import MuiModalWrapper from '@/ui/Modal/MuiModalWrapper';
import {
  Box,
  Button,
  Chip,
  Grid2,
  IconButton,
  Link,
  Rating,
  Stack,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

interface IAppointmentDetailsUserProps {
  open?: boolean;
  onClose?: () => void;
  sessionId?: string | null;
}

function AppointmentDetailsUser({ open, onClose, sessionId }: IAppointmentDetailsUserProps) {
  const router = useRouter();
  const querySessionDetail = router.query.sessionDetail as string | undefined;

  const currentSessionId = sessionId ?? querySessionDetail ?? null;
  const isControlled = open !== undefined;

  const [localOpen, setLocalOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [ratingOpen, setRatingOpen] = useState(false);

  useEffect(() => {
    if (!isControlled) {
      setLocalOpen(Boolean(querySessionDetail));
    }
  }, [querySessionDetail, isControlled]);

  const isDrawerOpen = isControlled ? Boolean(open) : localOpen;

  const handleToggleScheduledDrawer = () => {
    if (isControlled) {
      onClose?.();
      return;
    }
    setLocalOpen(false);
    const { sessionDetail: _, ...restQuery } = router.query;
    router.replace(
      {
        pathname: router.pathname,
        query: restQuery,
      },
      undefined,
      { shallow: true }
    );
  };

  const sessionDetailQuery = useQuery({
    queryKey: queryKeys.interpreterSessionDetail(currentSessionId as string),
    queryFn: () => sessionDetailInterpreterApi(currentSessionId as string),
    enabled: Boolean(currentSessionId && typeof currentSessionId === 'string'),
  });

  const data = sessionDetailQuery.data?.data ?? null;
  const interpreter = data?.approvedBy ?? null;
  const isCompleted = data?.session_status === 'completed';
  const onSiteAddress = data?.isOnSite && data?.location?.trim() ? data.location.trim() : '';

  const formatSessionDateRange = (startIso?: string, endIso?: string) => {
    if (!startIso || !endIso) return '—';
    const start = dayjs(startIso);
    const end = dayjs(endIso);

    const weekday = start.format('dddd');
    const date = start.format('DD MMMM');
    const startTime = start.format('h:mm A');
    const endTime = end.format('h:mm A');

    return `${weekday}, ${date}, ${startTime} - ${endTime}`;
  };

  const buildCalendarEvent = (): ICalendarEvent | null => {
    if (!data?.start_date_time || !data?.end_date_time) return null;
    return {
      uid: `${data._id}@speakwide.com`,
      title: `SpeakWide Session ${data.session_ref_number}`,
      description: `SpeakWide Session\nReference: ${data.session_ref_number}\nLanguages: ${
        data.language_one?.language_display_name || ''
      } - ${data.language_two?.language_display_name || ''}\nType: ${
        data.type?.expertise_display_name || ''
      }\nDetails: ${data.details || ''}`,
      location: onSiteAddress || data.location || data.format?.title || 'Online Video Session',
      start: data.start_date_time,
      end: data.end_date_time,
    };
  };

  const handleSyncToCalendar = () => {
    const event = buildCalendarEvent();
    if (!event) return;
    window.open(buildGoogleCalendarUrl(event), '_blank', 'noopener,noreferrer');
  };

  const handleDownloadIcs = () => {
    const event = buildCalendarEvent();
    if (!event) return;
    downloadIcsFile(event, `speakwide-${data?.session_ref_number || data?._id}.ics`);
  };

  return (
    <RequestedAppointmentDrawerStyled
      open={isDrawerOpen}
      onClose={handleToggleScheduledDrawer}
      anchor='right'
      className='scheduled-appointment'
    >
      <Stack
        direction='row'
        alignItems='center'
        justifyContent='space-between'
        className='head-stack'
      >
        <Stack direction='row' alignItems='center' spacing='10px'>
          {isCompleted ? (
            <Typography className='drawer-title'>Completed Session</Typography>
          ) : interpreter?._id ? (
            <Typography className='drawer-title'>Scheduled Appointment</Typography>
          ) : (
            <Typography className='drawer-title'>Requested Session</Typography>
          )}

          <IconButton
            disableRipple
            aria-label='close-button'
            className='close-btn'
            onClick={handleToggleScheduledDrawer}
          >
            <CrossIcon2 />
          </IconButton>
        </Stack>
      </Stack>

      <Box className='main-body'>
        <Typography variant='h5' pb={2}>
          Session Reference Number: {data?.session_ref_number}{' '}
        </Typography>
        {sessionDetailQuery.isLoading ? (
          <Box sx={{ p: 2 }}>
            <Typography>Loading session details...</Typography>
          </Box>
        ) : sessionDetailQuery.isError ? (
          <Box sx={{ p: 2 }}>
            <Typography color='error'>Failed to load session details.</Typography>
          </Box>
        ) : (
          <Grid2 container spacing='16px'>
            {/* Session time adjustment reported by the interpreter (Item 8) */}
            {isCompleted && data?._id && (
              <Grid2 size={{ xs: 12 }}>
                <SessionAdjustmentAlert
                  sessionId={data._id}
                  enabled={isCompleted}
                  sessionRef={data.session_ref_number}
                  interpreterName={interpreter?.full_name}
                />
              </Grid2>
            )}

            {/* Interpreter Section */}
            <Grid2 size={{ xs: 12 }}>
              <Box className='common-box'>
                <Typography className='cmn-head'>Interpreter</Typography>
                <Box className='coloured-box'>
                  <Box className='profile-box'>
                    <Stack direction={{ sm: 'row', xs: 'column' }} flexWrap='wrap'>
                      <Box className='left-box'>
                        <figure>
                          <Image
                            src={
                              interpreter?.profile_image
                                ? mediaUrl(`interpreter_profile_pic/${interpreter?.profile_image}`)
                                : assest.dashboardHeaderAvatarImage
                            }
                            width={62}
                            height={62}
                            alt='profile-image'
                          />
                        </figure>
                      </Box>
                      <Box className='right-box'>
                        {interpreter ? (
                          <>
                            <Typography className='user-name'>{interpreter.full_name}</Typography>
                            <Stack direction='row' spacing='6px' alignItems='center' mb='6px'>
                              <Rating
                                value={Number(interpreter.average_rating) || 0}
                                precision={0.1}
                                readOnly
                                size='small'
                                max={1}
                              />
                              <Typography className='value' variant='body2'>
                                {formatRatingSummary(
                                  interpreter.average_rating,
                                  interpreter.total_reviews
                                )}
                              </Typography>
                            </Stack>
                            {interpreter._id && (
                              <Button
                                variant='text'
                                size='small'
                                sx={{ mt: '6px', px: 0, textTransform: 'none' }}
                                onClick={() => setProfileOpen(true)}
                              >
                                View Profile &amp; Reviews ›
                              </Button>
                            )}
                          </>
                        ) : (
                          <>
                            <Typography className='user-name'>
                              Interpreter not assigned yet
                            </Typography>
                            <Typography className='value' variant='body2'>
                              This session currently has no assigned interpreter.
                            </Typography>
                          </>
                        )}
                      </Box>
                    </Stack>
                  </Box>
                </Box>
              </Box>
            </Grid2>

            {/* Session Info */}
            <Grid2 size={{ xs: 12 }}>
              <Box className='common-box session-box'>
                <Typography className='cmn-head'>Session Information</Typography>
                <Box className='coloured-box'>
                  <Grid2 container rowSpacing='20px' columnSpacing='40px'>
                    <Grid2 size={{ sm: 6.5, xs: 12 }}>
                      <Stack direction='row'>
                        <i className='icon'>
                          <CalenderIcon2 />
                        </i>
                        <Box className='right-part'>
                          <Typography className='label'>Date</Typography>
                          <Typography className='value'>
                            {formatSessionDateRange(data?.start_date_time, data?.end_date_time)}
                          </Typography>
                        </Box>
                      </Stack>
                    </Grid2>

                    <Grid2 size={{ sm: 5.5, xs: 12 }}>
                      <Stack direction='row'>
                        <i className='icon'>
                          <ProfileIcon />
                        </i>
                        <Box className='right-part'>
                          <Typography className='label'>Appointment Type</Typography>
                          <Typography className='value'>{data?.format?.title ?? '—'}</Typography>
                        </Box>
                      </Stack>
                    </Grid2>

                    <Grid2 size={{ sm: 6.5, xs: 12 }}>
                      <Stack direction='row'>
                        <i className='icon'>
                          <VideoIcon />
                        </i>
                        <Box className='right-part'>
                          <Typography className='label'>Session Platform</Typography>
                          <Typography className='value'>
                            {data?.type?.expertise_display_name ?? '—'}
                          </Typography>
                        </Box>
                      </Stack>
                    </Grid2>

                    <Grid2 size={{ sm: 5.5, xs: 12 }}>
                      <Stack direction='row'>
                        <i className='icon'>
                          <LanguageIcon />
                        </i>
                        <Box className='right-part'>
                          <Typography className='label'>Languages</Typography>
                          <Typography className='value'>
                            {[
                              data?.language_one?.language_display_name,
                              data?.language_two?.language_display_name,
                            ]
                              .filter(Boolean)
                              .join(', ') || '—'}
                          </Typography>
                        </Box>
                      </Stack>
                    </Grid2>

                    <Grid2 size={{ sm: 5.5, xs: 12 }}>
                      <Stack direction='row'>
                        <i className='icon'>
                          <LocationOnIcon />
                        </i>
                        <Box className='right-part' sx={{ minWidth: 0 }}>
                          {onSiteAddress ? (
                            <Link
                              href={buildMapsDirectionsUrl(onSiteAddress)}
                              target='_blank'
                              rel='noopener noreferrer'
                              variant='body2'
                              underline='always'
                              sx={{ wordBreak: 'break-word' }}
                              aria-label={`Get directions to ${onSiteAddress}`}
                            >
                              {onSiteAddress}
                            </Link>
                          ) : (
                            <Typography variant='body2' sx={{ wordBreak: 'break-word' }}>
                              {data?.location || data?.format?.title || '—'}
                            </Typography>
                          )}
                        </Box>
                      </Stack>
                    </Grid2>
                  </Grid2>
                </Box>
              </Box>
            </Grid2>

            {/* Description */}
            <Grid2 size={{ xs: 12 }}>
              <Box className='common-box session-box'>
                <Typography className='cmn-head'>Description</Typography>
                <Box className='coloured-box'>
                  <Typography className='desc-content'>
                    {data?.details ?? 'No description provided.'}
                  </Typography>
                </Box>
              </Box>
            </Grid2>
          </Grid2>
        )}
      </Box>

      <Box className='btn-box'>
        <MessageSessionButton
          role='user'
          sessionId={data?._id}
          enabled={Boolean(interpreter?._id)}
        />
        {isCompleted ? (
          interpreter?._id &&
          (data?.isReviewed ? (
            <Chip color='success' variant='outlined' label='Feedback Submitted ★' />
          ) : (
            <CustomButtonPrimary
              disableRipple
              variant='contained'
              fullWidth
              className='add-btn'
              onClick={() => setRatingOpen(true)}
            >
              Rate Interpreter
            </CustomButtonPrimary>
          ))
        ) : (
          <>
            <CustomButtonPrimary
              disableRipple
              variant='contained'
              fullWidth
              className='add-btn'
              onClick={handleSyncToCalendar}
              disabled={!data}
            >
              Sync To Google Calendar
            </CustomButtonPrimary>
            <CustomButtonPrimary
              disableRipple
              variant='outlined'
              fullWidth
              className='cancel-btn'
              onClick={handleDownloadIcs}
              disabled={!data}
            >
              Download .ics (Apple / Outlook)
            </CustomButtonPrimary>
          </>
        )}
      </Box>

      <InterpreterProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        interpreterId={interpreter?._id}
        sessionId={data?._id}
      />

      <MuiModalWrapper
        open={ratingOpen}
        onClose={() => setRatingOpen(false)}
        className='rating-modal'
      >
        <RatingModalContent
          handleClose={() => setRatingOpen(false)}
          sessionId={data?._id}
          interpreterId={interpreter?._id}
          sessionFormat={data?.format?.title}
        />
      </MuiModalWrapper>
    </RequestedAppointmentDrawerStyled>
  );
}

export default AppointmentDetailsUser;
