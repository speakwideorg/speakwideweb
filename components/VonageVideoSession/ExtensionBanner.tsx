// components/VonageVideoSession/ExtensionBanner.tsx
// Item 8 Stage 2 (Flow A): the in-call banner for continuing past the booked
// time, the card-fix dialog and the hourly re-confirmation dialog.
import { IExtensionView } from '@/typescript/interface/extension.interface';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';
import dayjs from 'dayjs';
import React from 'react';

interface IExtensionBannerProps {
  view: IExtensionView | null;
  controlled: boolean;
  now: number;
  busy: boolean;
  cardError: string | null;
  onAsk: () => void;
  onAccept: () => void;
  onDecline: () => void;
  onReconfirm: () => void;
  onEndNow: () => void;
  onCloseCardError: () => void;
}

const paymentSettingsPath = '/user/dashboard/payment-subscription';

const at = (iso?: string | null) => (iso ? dayjs(iso).format('h:mm A') : '');
const money = (n?: number | null) => `$${(Number(n) || 0).toFixed(2)}`;

function rateNote(view: IExtensionView): string {
  const grace = view.graceMinutes || 5;
  if (view.role !== 'client') {
    return `Only the client can extend the session. If they agree, extra time is paid per minute after a ${grace}-minute grace period.`;
  }
  if (view.isEnterprise) {
    return `Extra time is billed per minute after a ${grace}-minute grace period and added to your company invoice.`;
  }
  const rate = view.rate;
  const price = rate
    ? `${money(rate.hourly)}/hr + ${rate.platformFeePercent}% fee`
    : 'the rate on your booking';
  return `Extra time is billed per minute after a ${grace}-minute grace period at ${price}, charged to your saved card after the call.`;
}

export const ExtensionBanner: React.FC<IExtensionBannerProps> = ({
  view,
  controlled,
  now,
  busy,
  cardError,
  onAsk,
  onAccept,
  onDecline,
  onReconfirm,
  onEndNow,
  onCloseCardError,
}) => {
  if (!view || !controlled) return null;

  const isClient = view.role === 'client';
  const other = isClient ? 'Your interpreter' : 'The client';
  const promptAt = view.promptAt ? new Date(view.promptAt).getTime() : Infinity;
  const bookedEnd = view.bookedEndAt ? new Date(view.bookedEndAt).getTime() : Infinity;
  const otherPresent = isClient ? view.presence.interpreter : view.presence.client;
  const ext = view.extension;

  let banner: React.ReactNode = null;

  if (view.status === 'active') {
    if (!otherPresent) {
      banner = (
        <Alert severity='warning'>
          {other} lost connection. Waiting for them to reconnect. The call ends at{' '}
          {at(view.closesAt)} if they do not return.
        </Alert>
      );
    } else {
      banner = (
        <Alert severity='success'>
          <AlertTitle>Session extended</AlertTitle>
          The call can continue until {at(ext?.hardStopAt)} at the latest. {rateNote(view)}
          {!isClient && ext?.reconfirmRequired && (
            <Box mt={0.5}>
              Waiting for the client to confirm the next hour (by {at(ext.reconfirmDeadlineAt)}).
            </Box>
          )}
        </Alert>
      );
    }
  } else if (view.status === 'finalizing' || view.status === 'finalized') {
    banner = <Alert severity='info'>The extension has ended.</Alert>;
  } else if (now >= promptAt && view.closesAt) {
    if (!view.offered) {
      banner = (
        <Alert severity='info'>
          Booked time ends at {at(view.bookedEndAt)}. The call will close at {at(view.closesAt)}.
        </Alert>
      );
    } else if (view.status === 'declined') {
      banner = (
        <Alert
          severity='info'
          action={
            view.actions.canAccept ? (
              <Button color='inherit' size='small' disabled={busy} onClick={onAccept}>
                Continue after all
              </Button>
            ) : undefined
          }
        >
          {isClient ? 'You chose' : 'The client chose'} to end on time. The call closes at{' '}
          {at(view.closesAt)}.
        </Alert>
      );
    } else if (view.showPrompt) {
      const askedLine =
        view.status === 'requested' && view.requestedBy
          ? view.requestedBy === view.role
            ? isClient
              ? 'You asked to continue.'
              : 'You asked to continue. Waiting for the client.'
            : `${view.requestedBy === 'interpreter' ? 'Your interpreter' : 'The client'} asked to continue.`
          : null;
      banner = (
        <Alert severity='info' icon={false}>
          <AlertTitle>Booked time ends at {at(view.bookedEndAt)}. Continue the session?</AlertTitle>
          {askedLine && <Typography variant='body2'>{askedLine}</Typography>}
          <Typography variant='body2'>{rateNote(view)}</Typography>
          {now >= bookedEnd && (
            <Typography variant='body2' mt={0.5}>
              Grace period: the call closes at {at(view.closesAt)} unless the client continues.
            </Typography>
          )}
          <Stack direction='row' spacing={1} mt={1.5} flexWrap='wrap' useFlexGap>
            {isClient ? (
              <>
                <Button
                  variant='contained'
                  size='small'
                  disabled={busy || !view.actions.canAccept}
                  onClick={onAccept}
                >
                  Yes, continue
                </Button>
                <Button
                  variant='outlined'
                  size='small'
                  disabled={busy || !view.actions.canDecline}
                  onClick={onDecline}
                >
                  No, end on time
                </Button>
              </>
            ) : (
              view.actions.canAsk && (
                <Button variant='contained' size='small' disabled={busy} onClick={onAsk}>
                  Ask to continue
                </Button>
              )
            )}
          </Stack>
        </Alert>
      );
    }
  }

  return (
    <>
      {banner && (
        <Box sx={{ maxWidth: 900, mx: 'auto', mb: 2, px: { xs: 1, sm: 0 } }}>{banner}</Box>
      )}

      {/* Card pre-check failed: fix the card in another tab, then try again. */}
      <Dialog open={Boolean(cardError)} onClose={onCloseCardError} maxWidth='xs' fullWidth>
        <DialogTitle>Update your payment method</DialogTitle>
        <DialogContent>
          <DialogContentText>{cardError}</DialogContentText>
          <DialogContentText mt={1}>
            Extra time is charged to your saved card after the call. Add or update a card in your
            payment settings (it opens in a new tab), then come back and try again.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={onCloseCardError}>Cancel</Button>
          <Button onClick={() => window.open(paymentSettingsPath, '_blank', 'noopener,noreferrer')}>
            Open payment settings
          </Button>
          <Button variant='contained' disabled={busy} onClick={onAccept}>
            Try again
          </Button>
        </DialogActions>
      </Dialog>

      {/* Hourly re-confirmation (client). */}
      <Dialog open={isClient && view.actions.canReconfirm} maxWidth='xs' fullWidth>
        <DialogTitle>Continue for another hour?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Please confirm by {at(ext?.reconfirmDeadlineAt)} or the call will end. {rateNote(view)}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button disabled={busy} onClick={onEndNow}>
            End now
          </Button>
          <Button variant='contained' disabled={busy} onClick={onReconfirm}>
            Keep going
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
