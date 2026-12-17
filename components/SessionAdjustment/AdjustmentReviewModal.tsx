import { approveAdjustmentApi, disputeAdjustmentApi } from '@/api/functions/session.api';
import ButtonCommon from '@/components/layouts/common/ButtonCommon';
import { queryKeys } from '@/config/constants';
import { queryClient } from '@/pages/_app';
import { IAdjustment } from '@/typescript/interface/adjustment.interface';
import MuiModalWrapper from '@/ui/Modal/MuiModalWrapper';
import {
  Alert,
  Box,
  Button,
  Divider,
  Link,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  adjustmentStatusLabel,
  adjustmentSummaryText,
  formatLocalDateTime,
  formatMinutes,
  formatMoney,
  isClientActionable,
  isImageUrl,
} from './adjustment.utils';

interface IAdjustmentReviewModalProps {
  open: boolean;
  onClose: () => void;
  sessionId: string;
  adjustment: IAdjustment;
  sessionRef?: string;
  interpreterName?: string;
}

const disputeMinLength = 5;
const disputeMaxLength = 1000;

export const refreshAdjustmentQueries = (sessionId: string) => {
  queryClient.invalidateQueries({ queryKey: queryKeys.pendingAdjustments });
  queryClient.invalidateQueries({ queryKey: queryKeys.sessionAdjustment(sessionId) });
  queryClient.invalidateQueries({ queryKey: queryKeys.interpreterSessionDetail(sessionId) });
  queryClient.invalidateQueries({ queryKey: ['user-session-list'] });
};

function AdjustmentReviewModal({
  open,
  onClose,
  sessionId,
  adjustment,
  sessionRef,
  interpreterName,
}: IAdjustmentReviewModalProps) {
  const [mode, setMode] = useState<'review' | 'dispute'>('review');
  const [disputeReason, setDisputeReason] = useState('');
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setMode('review');
      setDisputeReason('');
      setPaymentUrl(null);
    }
  }, [open]);

  const approveMutation = useMutation({
    mutationFn: approveAdjustmentApi,
    onSuccess: res => {
      const outcome = res.data;
      refreshAdjustmentQueries(sessionId);
      switch (outcome?.result) {
        case 'paid':
          toast.success(`Payment of ${formatMoney(adjustment.balanceDue)} complete. Thank you!`);
          onClose();
          break;
        case 'processing':
          toast('Your payment is processing. We will update the session once it clears.');
          onClose();
          break;
        case 'payment_link': {
          setPaymentUrl(outcome.paymentUrl);
          // Opening after an async call can be blocked by the browser; the
          // "Complete payment" button below stays available either way.
          const popup = window.open(outcome.paymentUrl, '_blank', 'noopener,noreferrer');
          toast(
            popup
              ? 'Complete the payment in the new tab. We also emailed you the link.'
              : 'Your card needs confirmation. Use "Complete payment" to finish. We also emailed you the link.'
          );
          break;
        }
        case 'admin_review':
          toast('Our team will contact you about billing for this adjustment.');
          onClose();
          break;
        default:
          toast.success(res.message || 'Adjustment approved.');
          onClose();
      }
    },
  });

  const disputeMutation = useMutation({
    mutationFn: disputeAdjustmentApi,
    onSuccess: () => {
      toast.success('Dispute submitted. Our team will review it and get back to you.');
      refreshAdjustmentQueries(sessionId);
      onClose();
    },
  });

  const trimmedReason = disputeReason.trim();
  const disputeReasonError =
    trimmedReason.length > 0 && trimmedReason.length < disputeMinLength
      ? `Please enter at least ${disputeMinLength} characters.`
      : '';
  const isBusy = approveMutation.isPending || disputeMutation.isPending;
  const canAct = isClientActionable(adjustment);
  const linkToComplete = paymentUrl || adjustment.paymentLinkUrl;
  const minimumApplied = adjustment.billableMinutes > adjustment.actualMinutes;

  return (
    <MuiModalWrapper
      open={open}
      onClose={isBusy ? undefined : onClose}
      className='session-adjustment-modal'
      isHeadingContainerWithTitle
      containerHeading='Session Time Adjustment'
      maxWidth='sm'
      fullWidth
    >
      <Stack spacing={2}>
        <Box>
          {sessionRef && (
            <Typography variant='body2' color='textSecondary'>
              Session {sessionRef}
              {interpreterName ? ` · ${interpreterName}` : ''}
            </Typography>
          )}
          <Typography variant='body1' fontWeight={600}>
            {adjustmentSummaryText(adjustment)}
          </Typography>
          <Typography variant='caption' color='textSecondary'>
            Status: {adjustmentStatusLabel[adjustment.status] ?? adjustment.status}
          </Typography>
        </Box>

        <Table size='small'>
          <TableHead>
            <TableRow>
              <TableCell />
              <TableCell>Booked</TableCell>
              <TableCell>Reported</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>Start</TableCell>
              <TableCell>{formatLocalDateTime(adjustment.bookedStart)}</TableCell>
              <TableCell>{formatLocalDateTime(adjustment.actualStart)}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>End</TableCell>
              <TableCell>{formatLocalDateTime(adjustment.bookedEnd)}</TableCell>
              <TableCell>{formatLocalDateTime(adjustment.actualEnd)}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Duration</TableCell>
              <TableCell>{formatMinutes(adjustment.bookedDurationMinutes)}</TableCell>
              <TableCell>{formatMinutes(adjustment.actualMinutes)}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        {minimumApplied && (
          <Typography variant='caption' color='textSecondary'>
            On-site sessions are billed for a minimum of {formatMinutes(adjustment.billableMinutes)}
            .
          </Typography>
        )}

        <Box>
          <Typography variant='subtitle2'>Interpreter&apos;s note</Typography>
          <Typography variant='body2' sx={{ whiteSpace: 'pre-line', wordBreak: 'break-word' }}>
            {adjustment.reason}
          </Typography>
        </Box>

        {adjustment.attachmentUrl && (
          <Box>
            <Typography variant='subtitle2' gutterBottom>
              Proof provided
            </Typography>
            {isImageUrl(adjustment.attachmentUrl) ? (
              <Link href={adjustment.attachmentUrl} target='_blank' rel='noopener noreferrer'>
                <Box
                  component='img'
                  src={adjustment.attachmentUrl}
                  alt='Proof of session time provided by the interpreter'
                  sx={{
                    maxWidth: '100%',
                    maxHeight: 240,
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: 'divider',
                    display: 'block',
                  }}
                />
              </Link>
            ) : (
              <Link href={adjustment.attachmentUrl} target='_blank' rel='noopener noreferrer'>
                View attachment
              </Link>
            )}
          </Box>
        )}

        <Divider />

        <Stack spacing={0.5}>
          <BreakdownRow
            label={`Service (${formatMinutes(adjustment.billableMinutes)})`}
            value={formatMoney(adjustment.newBeforePrice)}
          />
          <BreakdownRow label='Platform fee' value={formatMoney(adjustment.newPlatformFee)} />
          <BreakdownRow label='New session total' value={formatMoney(adjustment.newPrice)} />
          <BreakdownRow label='Already paid' value={`− ${formatMoney(adjustment.oldPrice)}`} />
          <BreakdownRow label='Balance due' value={formatMoney(adjustment.balanceDue)} strong />
        </Stack>

        {linkToComplete && adjustment.status !== 'paid' && (
          <Alert severity='info'>
            Your card needs confirmation before we can charge it.{' '}
            <Link href={linkToComplete} target='_blank' rel='noopener noreferrer'>
              Complete payment
            </Link>
          </Alert>
        )}
        {adjustment.status === 'disputed' && (
          <Alert severity='warning'>You disputed this adjustment. Our team is reviewing it.</Alert>
        )}
        {adjustment.status === 'expired' && (
          <Alert severity='warning'>
            This adjustment was passed to our support team because it was not answered within 72
            hours.
          </Alert>
        )}
        {adjustment.status === 'pending' && adjustment.requiresAdminReview && (
          <Alert severity='info'>Our team is reviewing this request. No action is needed.</Alert>
        )}

        {canAct && !paymentUrl && mode === 'review' && (
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent='flex-end'>
            <Button
              variant='outlined'
              color='primary'
              disabled={isBusy}
              onClick={() => setMode('dispute')}
            >
              Dispute
            </Button>
            <ButtonCommon
              variant='contained'
              color='primary'
              isLoading={approveMutation.isPending}
              disabled={isBusy}
              onClick={() => approveMutation.mutate({ sessionId })}
            >
              Approve &amp; Pay {formatMoney(adjustment.balanceDue)}
            </ButtonCommon>
          </Stack>
        )}

        {canAct && mode === 'dispute' && (
          <Stack spacing={1.5}>
            <TextField
              label='Why do you dispute this adjustment?'
              multiline
              minRows={3}
              value={disputeReason}
              onChange={e => setDisputeReason(e.target.value.slice(0, disputeMaxLength))}
              error={Boolean(disputeReasonError)}
              helperText={disputeReasonError || `${trimmedReason.length}/${disputeMaxLength}`}
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent='flex-end'>
              <Button variant='text' disabled={isBusy} onClick={() => setMode('review')}>
                Back
              </Button>
              <ButtonCommon
                variant='contained'
                color='primary'
                isLoading={disputeMutation.isPending}
                disabled={isBusy || trimmedReason.length < disputeMinLength}
                onClick={() => disputeMutation.mutate({ sessionId, reason: trimmedReason })}
              >
                Submit dispute
              </ButtonCommon>
            </Stack>
          </Stack>
        )}
      </Stack>
    </MuiModalWrapper>
  );
}

const BreakdownRow = ({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) => (
  <Stack direction='row' justifyContent='space-between'>
    <Typography variant='body2' fontWeight={strong ? 700 : 400}>
      {label}
    </Typography>
    <Typography variant='body2' fontWeight={strong ? 700 : 400}>
      {value}
    </Typography>
  </Stack>
);

export default AdjustmentReviewModal;
