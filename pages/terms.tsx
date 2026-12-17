import { cmsDataApi } from '@/api/functions/cms.api';
import Wrapper from '@/layout/wrapper/Wrapper';
import {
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

function Terms() {
  const { data, isLoading } = useQuery({
    queryKey: ['terms-conditions'],
    queryFn: () => cmsDataApi({ slug: 'terms-conditions' }),
  });

  const terms = data?.data;

  return (
    <Wrapper
      isFixedHeader
      title='Terms of Service | Speakwide'
      description='Terms of Service for Speakwide language services and interpretation platform.'
      canonical='https://speakwide.com/terms/'
      url='https://speakwide.com/terms/'
    >
      <Container maxWidth='md'>
        <Box py={12}>
          <Typography variant='h2' pb={2} component='h1' gutterBottom fontWeight={700}>
            {terms?.title || 'Terms of Service'}
          </Typography>

          {isLoading && !terms ? (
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
                  terms?.content ||
                  '<p>Welcome to Speakwide, LLC ("Speakwide"). These Terms of Service ("Terms") govern your access to and use of Speakwide\'s website, mobile applications, and language interpretation services.</p><p>By accessing or using our services, you agree to be bound by these Terms. Speakwide provides on-demand video remote, over-the-phone, and in-person interpretation services for certified professional requirements.</p>',
              }}
            />
          )}
        </Box>
      </Container>
      <Container maxWidth='md'>
        <Divider sx={{ mb: 2 }} />
        <Box display='flex' flexDirection='column' gap={1} pb={3}>
          <Stack direction='row' spacing={3} flexWrap='wrap'>
            <MuiLink component={NextLink} href='/about/' underline='hover'>
              About Us
            </MuiLink>
            <MuiLink component={NextLink} href='/privacy/' underline='hover'>
              Privacy Policy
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

export default Terms;
