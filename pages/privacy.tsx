import { cmsDataApi } from '@/api/functions/cms.api';
import Wrapper from '@/layout/wrapper/Wrapper';
import {
  Alert,
  Box,
  CircularProgress,
  Container,
  Divider,
  Link as MuiLink,
  Stack,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import NextLink from 'next/link';

function Privacy() {
  const { data, isLoading } = useQuery({
    queryKey: ['privacy-policy'],
    queryFn: () => cmsDataApi({ slug: 'privacy-policy' }),
  });

  const privacy = data?.data;

  return (
    <Wrapper
      isFixedHeader
      title='Privacy Policy | Speakwide'
      description='Privacy Policy for Speakwide language services and SMS notifications.'
      canonical='https://speakwide.com/privacy/'
      url='https://speakwide.com/privacy/'
    >
      <Container maxWidth='md'>
        <Box py={12}>
          <Typography variant='h2' pb={2} component='h1' gutterBottom fontWeight={700}>
            {privacy?.title || 'Privacy Policy'}
          </Typography>

          {isLoading && !privacy ? (
            <Box py={4} display='flex' justifyContent='center'>
              <CircularProgress />
            </Box>
          ) : (
            <Box
              sx={{
                '& p': { mb: 2, lineHeight: 1.7 },
              }}
              dangerouslySetInnerHTML={{
                __html:
                  privacy?.content ||
                  '<p>Speakwide, LLC ("Speakwide", "we", "us", or "our") respects your privacy and is committed to protecting your personal data. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website speakwide.com or use our interpretation services.</p><p>We collect information you provide directly to us when registering an account, requesting interpretation services, or communicating with us. This may include your name, email address, phone number, payment information, and service requirements.</p>',
              }}
            />
          )}

          <Box mt={4}>
            <Typography variant='h5' component='h2' gutterBottom sx={{ fontWeight: 600 }}>
              SMS Communications &amp; Consent
            </Typography>
            <Typography paragraph>
              <strong>Collection of Phone Numbers:</strong> We collect your phone number when you
              voluntarily provide it during the registration or signup process for our services.
            </Typography>
            <Typography paragraph>
              <strong>Purpose of SMS Messages:</strong> We use SMS to send you important updates,
              notifications regarding your account, appointment reminders, and service-related
              alerts.
            </Typography>
            <Typography paragraph>
              <strong>Opt-out Instructions:</strong> You can opt out of receiving SMS messages at
              any time by replying &quot;STOP&quot; to any message you receive from us. Upon
              receiving your opt-out request, we will send one final message confirming your request
              has been processed.
            </Typography>
            <Alert severity='info' sx={{ mt: 2, fontWeight: 600 }}>
              Speakwide does not sell, rent, or share phone numbers collected for SMS consent with
              third parties for marketing purposes.
            </Alert>
          </Box>
        </Box>
      </Container>

      <Container maxWidth='md'>
        <Divider sx={{ mb: 2 }} />
        <Box display='flex' flexDirection='column' gap={1} pb={3}>
          <Stack direction='row' spacing={3} flexWrap='wrap'>
            <MuiLink component={NextLink} href='/about/' underline='hover'>
              About Us
            </MuiLink>
            <MuiLink component={NextLink} href='/terms/' underline='hover'>
              Terms of Service
            </MuiLink>
            <MuiLink component={NextLink} href='/sms-consent/' underline='hover'>
              SMS Consent
            </MuiLink>
          </Stack>
          <Typography variant='body2' color='text.secondary'>
            © {new Date().getFullYear()} Speakwide, LLC. All rights reserved.
          </Typography>
        </Box>
      </Container>
    </Wrapper>
  );
}

export default Privacy;
