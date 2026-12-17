import { mediaUrl } from '@/api/endpoints';
import { getInterpreterPublicProfileApi } from '@/api/functions/session.api';
import MessageSessionButton from '@/components/SessionChat/MessageSessionButton';
import { queryKeys } from '@/config/constants';
import assest from '@/json/assest';
import MuiModalWrapper from '@/ui/Modal/MuiModalWrapper';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import { Box, Chip, CircularProgress, Divider, Rating, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import Image from 'next/image';

interface IInterpreterProfileModalProps {
  open: boolean;
  onClose: () => void;
  interpreterId?: string | null;
  /** When opened from a session, shows "Message Interpreter" if that session's chat is available. */
  sessionId?: string | null;
}

/** "City, State" from the API, or built from its parts for older responses. */
const locationLabel = (profile: { location_label?: string; city?: string; state?: string }) =>
  profile.location_label?.trim() ||
  [profile.city, profile.state]
    .map(part => part?.trim())
    .filter(Boolean)
    .join(', ');

/** Formats a rating summary such as "4.8 (12 reviews)". */
export const formatRatingSummary = (average?: number, total?: number) => {
  const count = Number(total) || 0;
  if (count === 0) return 'No reviews yet';
  return `${(Number(average) || 0).toFixed(1)} (${count} review${count === 1 ? '' : 's'})`;
};

function InterpreterProfileModal({
  open,
  onClose,
  interpreterId,
  sessionId,
}: IInterpreterProfileModalProps) {
  const profileQuery = useQuery({
    queryKey: queryKeys.interpreterPublicProfile(interpreterId as string),
    queryFn: () => getInterpreterPublicProfileApi(interpreterId as string),
    enabled: open && Boolean(interpreterId),
  });

  const profile = profileQuery.data?.data;
  const qualification =
    profile?.qualification || (profile?.isCertified ? 'Certified' : 'Qualified');
  const location = profile ? locationLabel(profile) : '';

  return (
    <MuiModalWrapper
      open={open}
      onClose={onClose}
      className='interpreter-profile-modal'
      isHeadingContainerWithTitle
      containerHeading='Interpreter Profile'
      maxWidth='sm'
      fullWidth
    >
      {profileQuery.isLoading ? (
        <Box display='flex' justifyContent='center' py={4}>
          <CircularProgress />
        </Box>
      ) : profileQuery.isError || !profile ? (
        <Typography color='error' py={2}>
          Could not load this interpreter&apos;s profile.
        </Typography>
      ) : (
        <Stack spacing={2.5}>
          <Stack direction='row' spacing={2} alignItems='center'>
            <Box
              component='figure'
              sx={{
                m: 0,
                width: 72,
                height: 72,
                borderRadius: '50%',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              <Image
                src={
                  profile.profile_image
                    ? mediaUrl(`interpreter_profile_pic/${profile.profile_image}`)
                    : assest.dashboardHeaderAvatarImage
                }
                width={72}
                height={72}
                alt={profile.full_name}
                style={{ objectFit: 'cover' }}
              />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' useFlexGap>
                <Typography variant='h6' sx={{ wordBreak: 'break-word' }}>
                  {profile.full_name}
                </Typography>
                <Chip
                  size='small'
                  color={qualification === 'Certified' ? 'success' : 'info'}
                  variant={qualification === 'Certified' ? 'filled' : 'outlined'}
                  label={qualification}
                />
              </Stack>
              {location && (
                <Stack direction='row' spacing={0.5} alignItems='center'>
                  <LocationOnOutlinedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                  <Typography variant='body2' color='textSecondary'>
                    {location}
                  </Typography>
                </Stack>
              )}
              <Stack direction='row' spacing={1} alignItems='center'>
                <Rating
                  value={Number(profile.average_rating) || 0}
                  precision={0.1}
                  readOnly
                  size='small'
                />
                <Typography variant='body2' color='textSecondary'>
                  {formatRatingSummary(profile.average_rating, profile.total_reviews)}
                </Typography>
              </Stack>
              <Typography variant='body2' color='textSecondary'>
                {profile.completedSessionsCount} completed session
                {profile.completedSessionsCount === 1 ? '' : 's'}
              </Typography>
            </Box>
          </Stack>

          {sessionId && (
            <MessageSessionButton
              role='user'
              sessionId={sessionId}
              enabled={open}
              fullWidth={false}
              onNavigate={onClose}
            />
          )}

          {profile.objectives && (
            <Box>
              <Typography variant='subtitle2' gutterBottom>
                About
              </Typography>
              <Typography variant='body2' sx={{ whiteSpace: 'pre-line' }}>
                {profile.objectives}
              </Typography>
            </Box>
          )}

          {profile.languages?.length > 0 && (
            <Box>
              <Typography variant='subtitle2' gutterBottom>
                Languages
              </Typography>
              <Stack direction='row' flexWrap='wrap' gap={1}>
                {profile.languages.map(language => (
                  <Chip key={language._id} size='small' label={language.language_display_name} />
                ))}
              </Stack>
            </Box>
          )}

          {profile.areas_of_expertise?.length > 0 && (
            <Box>
              <Typography variant='subtitle2' gutterBottom>
                Areas of Expertise
              </Typography>
              <Stack direction='row' flexWrap='wrap' gap={1}>
                {profile.areas_of_expertise.map(area => (
                  <Chip
                    key={area._id}
                    size='small'
                    variant='outlined'
                    label={area.expertise_display_name}
                  />
                ))}
              </Stack>
            </Box>
          )}

          <Divider />

          <Box>
            <Typography variant='subtitle2' gutterBottom>
              Recent Reviews
            </Typography>
            {profile.recent_reviews?.length ? (
              <Stack spacing={1.5} divider={<Divider flexItem />}>
                {profile.recent_reviews.map(review => (
                  <Box key={review._id}>
                    <Stack direction='row' spacing={1} alignItems='center'>
                      <Rating
                        value={Number(review.rating) || 0}
                        precision={0.5}
                        readOnly
                        size='small'
                      />
                      <Typography variant='caption' color='textSecondary'>
                        {dayjs(review.createdAt).format('MMM D, YYYY')}
                      </Typography>
                    </Stack>
                    {review.details && (
                      <Typography variant='body2' sx={{ wordBreak: 'break-word' }}>
                        {review.details}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Stack>
            ) : (
              <Typography variant='body2' color='textSecondary'>
                No reviews yet.
              </Typography>
            )}
          </Box>
        </Stack>
      )}
    </MuiModalWrapper>
  );
}

export default InterpreterProfileModal;
