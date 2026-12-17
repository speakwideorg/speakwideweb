import { useState } from 'react';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from '@mui/material';
import CaptchaCheckbox, { TCaptchaEvent } from './CaptchaCheckbox';

export default function RegistrationCaptchaModal({
  open,
  busy,
  cooldown,
  revision,
  message,
  onSolve,
  onCancel,
  onEvent,
}: {
  open: boolean;
  busy: boolean;
  cooldown: number;
  revision: number;
  message: string;
  onSolve: (token: string) => void;
  onCancel: () => void;
  onEvent: (event: TCaptchaEvent) => void;
}) {
  const [notice, setNotice] = useState('');
  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onCancel}
      fullWidth
      maxWidth={false}
      disableEscapeKeyDown={busy}
      disableEnforceFocus
      aria-labelledby='registration-check-title'
      aria-describedby='registration-check-description'
      sx={{
        '& .MuiBackdrop-root': { bgcolor: 'rgba(0, 3, 38, 0.65)', backdropFilter: 'blur(5px)' },
        '& .MuiDialog-paper': {
          width: 'calc(100% - 24px)',
          maxWidth: 440,
          m: '12px',
          borderRadius: '16px',
          bgcolor: 'common.white',
          maxHeight: 'calc(100dvh - 24px)',
        },
      }}
    >
      <IconButton
        aria-label='Close verification'
        disabled={busy}
        onClick={onCancel}
        sx={{ position: 'absolute', top: 12, right: 12, color: 'text.secondary' }}
      >
        <CloseRoundedIcon fontSize='small' />
      </IconButton>
      <Box sx={{ display: 'flex', justifyContent: 'center', pt: 4 }}>
        <Box
          sx={{
            display: 'grid',
            placeItems: 'center',
            width: 56,
            height: 56,
            borderRadius: '50%',
            bgcolor: 'rgba(112, 70, 229, 0.08)',
            color: 'primary.main',
          }}
        >
          <VerifiedUserOutlinedIcon sx={{ fontSize: 28 }} />
        </Box>
      </Box>
      <DialogTitle
        id='registration-check-title'
        sx={{
          textAlign: 'center',
          fontSize: { xs: 21, sm: 24 },
          fontWeight: 700,
          px: 3,
          pt: 2,
          pb: 1,
        }}
      >
        Verify you’re human
      </DialogTitle>
      <DialogContent sx={{ px: { xs: 2, sm: 3 }, pt: '0 !important', pb: 0 }}>
        <Typography
          id='registration-check-description'
          sx={{
            textAlign: 'center',
            color: 'text.secondary',
            fontSize: 14,
            lineHeight: 1.7,
            mb: 3,
          }}
        >
          Complete this quick check to finish registration.
        </Typography>
        <Box
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '12px',
            bgcolor: '#f8f9fc',
            py: 2.5,
            minHeight: 120,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
          }}
        >
          {cooldown > 0 ? (
            <Typography role='status' sx={{ textAlign: 'center', px: 2, fontSize: 14 }}>
              Try again in {cooldown} seconds.
            </Typography>
          ) : (
            <CaptchaCheckbox
              key={revision}
              disabled={busy}
              onEvent={event => {
                onEvent(event);
                if (event.type === 'solved') {
                  setNotice('');
                  onSolve(event.token);
                }
                if (event.type === 'expired')
                  setNotice('The check expired. Please complete it again.');
                if (event.type === 'ready') setNotice('');
              }}
            />
          )}
        </Box>
        {(message || notice) && (
          <Typography
            aria-live='polite'
            sx={{
              mt: 2,
              fontSize: 13,
              lineHeight: 1.6,
              textAlign: 'center',
              color: 'text.secondary',
            }}
          >
            {message || notice}
          </Typography>
        )}
        <Box
          role='status'
          aria-live='polite'
          sx={{
            minHeight: 44,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            mt: 1,
          }}
        >
          {busy ? (
            <>
              <CircularProgress size={16} />
              <Typography sx={{ fontSize: 13 }}>Finishing registration…</Typography>
            </>
          ) : (
            <Typography sx={{ fontSize: 12, color: 'text.secondary', textAlign: 'center' }}>
              Your registration will continue automatically.
            </Typography>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: { xs: 2, sm: 3 }, pb: 3, pt: 1 }}>
        <Button
          fullWidth
          variant='outlined'
          disabled={busy}
          onClick={onCancel}
          sx={{ minHeight: 44, borderRadius: '8px', textTransform: 'none', fontSize: 14 }}
        >
          Back to form
        </Button>
      </DialogActions>
    </Dialog>
  );
}
