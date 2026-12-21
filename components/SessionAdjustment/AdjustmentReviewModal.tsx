import {
  approveAdjustmentApi,
  correctAdjustmentApi,
  disputeAdjustmentApi,
  escalateAdjustmentApi,
} from '@/api/functions/session.api';
import ButtonCommon from '@/components/layouts/common/ButtonCommon';
import { queryKeys } from '@/config/constants';
import { queryClient } from '@/pages/_app';
import {
  IAdjustment,
  IAdjustmentClientActions,
  IFlowBRules,
} from '@/typescript/interface/adjustment.interface';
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
import dayjs from 'dayjs';
import { type ReactNode, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  adjustmentSummaryText,
  clientActionsFor,
  defaultGraceMinutes,
  formatLocalDateTime,
  formatMinutes,
  formatMoney,
  isClientActionable,
  isFlowB,
  isImageUrl,
  statusLabelFor,
  toDateTimeLocalValue,
} from './adjustment.utils';

interface IAdjustmentReviewModalProps {
  open: boolean;
  onClose: () => void;
  sessionId: string;
  adjustment: IAdjustment;
  sessionRef?: string;
  interpreterName?: string;
  /** Item 8 Stage 1 (Flow B): from GET /session/:id/adjustment or the pending list. */
  actions?: IAdjustmentClientActions | null;
  rules?: IFlowBRules | null;
  isEnterprise?: boolean;
  clientRespondBy?: string | null;
}

const disputeMinLength = 5;
const disputeMaxLength = 1000;
const noteMaxLength = 1000;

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
  actions,
  rules,
  isEnterprise,
  clientRespondBy,
}: IAdjustmentReviewModalProps) {
  const [mode, setMode] = useState<'review' | 'dispute' | 'correct' | 'escalate'>('review');
  const [disputeReason, setDisputeReason] = useState('');
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [correctedEnd, setCorrectedEnd] = useState('');
  const [escalationNote, setEscalationNote] = useState('');

  useEffect(() => {
    if (!open) {
      setMode('review');
      setDisputeReason('');
      setPaymentUrl(null);
      setCorrectedEnd('');
      setEscalationNote('');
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
        case 'invoiced':
          toast.success('Approved. The extra time will be added to your company invoice.');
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

  const correctMutation = useMutation({
    mutationFn: correctAdjustmentApi,
    onSuccess: () => {
      toast.success('Thanks. We sent your corrected time to the interpreter.');
      refreshAdjustmentQueries(sessionId);
      onClose();
    },
  });

  const escalateMutation = useMutation({
    mutationFn: escalateAdjustmentApi,
    onSuccess: () => {
      toast.success('Thanks. SpeakWide will review it and let you both know.');
      refreshAdjustmentQueries(sessionId);
      onClose();
    },
  });

  const trimmedReason = disputeReason.trim();
  const disputeReasonError =
    trimmedReason.length > 0 && trimmedReason.length < disputeMinLength
      ? `Please enter at least ${disputeMinLength} characters.`
      : '';
  const isBusy =
    approveMutation.isPending ||
    disputeMutation.isPending ||
    correctMutation.isPending ||
    escalateMutation.isPending;
  const flowB = isFlowB(adjustment);
  const flowBActions = clientActionsFor(adjustment, actions);
  const canAct = flowB ? flowBActions.canApprove : isClientActionable(adjustment);
  const linkToComplete = paymentUrl || adjustment.paymentLinkUrl;
  const minimumApplied = adjustment.billableMinutes > adjustment.actualMinutes;
  const graceMinutes = rules?.graceMinutes ?? adjustment.graceMinutes ?? defaultGraceMinutes;
  const enterprise = Boolean(isEnterprise);

  // Flow B "Correct the time": an end time between the start and the reported end.
  const correctedEndValue = correctedEnd || toDateTimeLocalValue(adjustment.actualEnd);
  const correctedEndDate = correctedEndValue ? dayjs(correctedEndValue) : null;
  const correctedEndError = !correctedEndDate?.isValid()
    ? 'Please enter when the session ended.'
    : !correctedEndDate.isAfter(dayjs(adjustment.actualStart))
      ? 'The end time must be after the session start.'
      : correctedEndDate.isAfter(dayjs(adjustment.actualEnd))
        ? 'The end time cannot be later than the time the interpreter reported.'
        : '';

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
            Status: {statusLabelFor(adjustment)}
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

        {flowB && adjustment.correction && (
          <Typography variant='body2'>
            Your correction: ended {formatLocalDateTime(adjustment.correction.endTime)} (
            {formatMinutes(adjustment.correction.extraMinutes)} of extra time
            {adjustment.correction.extraClientTotal !== null
              ? `, ${formatMoney(adjustment.correction.extraClientTotal)}`
              : ''}
            ).
          </Typography>
        )}

        <Divider />

        {flowB ? (
          <FlowBDetails
            adjustment={adjustment}
            graceMinutes={graceMinutes}
            enterprise={enterprise}
            clientRespondBy={clientRespondBy}
            showRules={flowBActions.canApprove || flowBActions.canCorrect}
          />
        ) : (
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
        )}

        {linkToComplete && adjustment.status !== 'paid' && (
          <Alert severity='info'>
            Your card needs confirmation before we can charge it.{' '}
            <Link href={linkToComplete} target='_blank' rel='noopener noreferrer'>
              Complete payment
            </Link>
          </Alert>
        )}
        {flowB && <FlowBStatusAlert adjustment={adjustment} />}

        {flowB &&
          mode === 'review' &&
          (flowBActions.canApprove || flowBActions.canCorrect) &&
          !paymentUrl && (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent='flex-end'>
              {flowBActions.canCorrect && (
                <Button
                  variant='outlined'
                  color='primary'
                  disabled={isBusy}
                  onClick={() => setMode('correct')}
                >
                  Correct the time
                </Button>
              )}
              {flowBActions.canApprove && (
                <ButtonCommon
                  variant='contained'
                  color='primary'
                  isLoading={approveMutation.isPending}
                  disabled={isBusy}
                  onClick={() => approveMutation.mutate({ sessionId })}
                >
                  {enterprise
                    ? `Approve ${formatMoney(adjustment.balanceDue)} (company invoice)`
                    : `Approve & Pay ${formatMoney(adjustment.balanceDue)}`}
                </ButtonCommon>
              )}
            </Stack>
          )}

        {flowB && mode === 'correct' && flowBActions.canCorrect && (
          <Stack spacing={1.5}>
            <Typography variant='subtitle2'>Correct the time (you can do this once)</Typography>
            <TextField
              type='datetime-local'
              label='When did the session actually end?'
              value={correctedEndValue}
              onChange={e => setCorrectedEnd(e.target.value)}
              error={Boolean(correctedEndError)}
              helperText={
                correctedEndError ||
                `Between the start and ${formatLocalDateTime(adjustment.actualEnd)}`
              }
              inputProps={{
                min: toDateTimeLocalValue(adjustment.actualStart),
                max: toDateTimeLocalValue(adjustment.actualEnd),
              }}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField
              label='Reason'
              multiline
              minRows={2}
              value={disputeReason}
              onChange={e => setDisputeReason(e.target.value.slice(0, disputeMaxLength))}
              error={Boolean(disputeReasonError)}
              helperText={disputeReasonError || `${trimmedReason.length}/${disputeMaxLength}`}
              fullWidth
            />
            <Typography variant='caption' color='textSecondary'>
              {enterprise
                ? 'If the interpreter accepts your time, the corrected amount goes on your company invoice.'
                : 'If the interpreter accepts your time, your saved card is charged the corrected amount (or we send you a secure payment link).'}{' '}
              If they decline, either of you can ask SpeakWide to decide.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent='flex-end'>
              <Button variant='text' disabled={isBusy} onClick={() => setMode('review')}>
                Back
              </Button>
              <ButtonCommon
                variant='contained'
                color='primary'
                isLoading={correctMutation.isPending}
                disabled={
                  isBusy || Boolean(correctedEndError) || trimmedReason.length < disputeMinLength
                }
                onClick={() =>
                  correctMutation.mutate({
                    sessionId,
                    endTime: dayjs(correctedEndValue).toISOString(),
                    reason: trimmedReason,
                  })
                }
              >
                Send corrected time
              </ButtonCommon>
            </Stack>
          </Stack>
        )}

        {flowB && flowBActions.canEscalate && mode !== 'escalate' && (
          <Stack direction='row' justifyContent='flex-end'>
            <Button
              variant='contained'
              color='primary'
              disabled={isBusy}
              onClick={() => setMode('escalate')}
            >
              Ask SpeakWide to decide
            </Button>
          </Stack>
        )}

        {flowB && flowBActions.canEscalate && mode === 'escalate' && (
          <Stack spacing={1.5}>
            <TextField
              label='Anything SpeakWide should know? (optional)'
              multiline
              minRows={2}
              value={escalationNote}
              onChange={e => setEscalationNote(e.target.value.slice(0, noteMaxLength))}
              helperText={`${escalationNote.trim().length}/${noteMaxLength}`}
              fullWidth
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent='flex-end'>
              <Button variant='text' disabled={isBusy} onClick={() => setMode('review')}>
                Back
              </Button>
              <ButtonCommon
                variant='contained'
                color='primary'
                isLoading={escalateMutation.isPending}
                disabled={isBusy}
                onClick={() =>
                  escalateMutation.mutate({ sessionId, note: escalationNote.trim() || undefined })
                }
              >
                Ask SpeakWide to decide
              </ButtonCommon>
            </Stack>
          </Stack>
        )}

        {!flowB && adjustment.status === 'disputed' && (
          <Alert severity='warning'>You disputed this adjustment. Our team is reviewing it.</Alert>
        )}
        {!flowB && adjustment.status === 'expired' && (
          <Alert severity='warning'>
            This adjustment was passed to our support team because it was not answered within 72
            hours.
          </Alert>
        )}
        {adjustment.status === 'pending' && adjustment.requiresAdminReview && (
          <Alert severity='info'>Our team is reviewing this request. No action is needed.</Alert>
        )}

        {!flowB && canAct && !paymentUrl && mode === 'review' && (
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

        {!flowB && canAct && mode === 'dispute' && (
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

/** Item 8 Stage 1: extra-time breakdown and the rules the client agreed to. */
const FlowBDetails = ({
  adjustment,
  graceMinutes,
  enterprise,
  clientRespondBy,
  showRules,
}: {
  adjustment: IAdjustment;
  graceMinutes: number;
  enterprise: boolean;
  clientRespondBy?: string | null;
  showRules: boolean;
}) => {
  const onSiteMinimum = (adjustment.bookedBillableMinutes ?? 0) > adjustment.bookedDurationMinutes;
  return (
    <Stack spacing={1.5}>
      <Stack spacing={0.5}>
        <BreakdownRow
          label={`Extra time (${formatMinutes(adjustment.extraMinutes)} after the ${graceMinutes}-minute grace period)`}
          value={formatMoney(adjustment.extraServicePrice)}
        />
        <BreakdownRow label='Platform fee' value={formatMoney(adjustment.extraPlatformFee)} />
        <BreakdownRow label='Extra charge' value={formatMoney(adjustment.balanceDue)} strong />
        <Typography variant='caption' color='textSecondary'>
          Your booked session is billed as booked; this is only the time after it.
        </Typography>
      </Stack>
      {showRules && (
        <Box component='ul' sx={{ m: 0, pl: 2.5 }}>
          <RuleItem>The first {graceMinutes} minutes after the booked end are free.</RuleItem>
          <RuleItem>Extra minutes are billed per minute at the rate on your booking.</RuleItem>
          {onSiteMinimum && (
            <RuleItem>
              On-site sessions are billed for at least{' '}
              {formatMinutes(adjustment.bookedBillableMinutes)}; that minimum is counted once.
            </RuleItem>
          )}
          <RuleItem>
            {enterprise
              ? 'Approving adds the extra charge to your company invoice. No card is charged.'
              : 'Approving charges your saved card. If it needs confirmation, we give you a secure payment link (valid 23 hours).'}
          </RuleItem>
          <RuleItem>You can correct the time once.</RuleItem>
          <RuleItem>
            If there is no answer within 72 hours
            {clientRespondBy ? ` (by ${formatLocalDateTime(clientRespondBy)})` : ''}, the request
            closes without a charge.
          </RuleItem>
          <RuleItem>No automatic refunds are made when a session ends early.</RuleItem>
        </Box>
      )}
    </Stack>
  );
};

const RuleItem = ({ children }: { children: ReactNode }) => (
  <Typography component='li' variant='caption' color='textSecondary'>
    {children}
  </Typography>
);

/** Item 8 Stage 1: where a Flow B request stands, from the client's side. */
const FlowBStatusAlert = ({ adjustment }: { adjustment: IAdjustment }) => {
  switch (adjustment.status) {
    case 'client_corrected':
      return (
        <Alert severity='info'>
          We sent your corrected time to the interpreter. We will let you know when they answer.
        </Alert>
      );
    case 'disagreed':
      return (
        <Alert severity='warning'>
          The interpreter did not accept your corrected time. Nothing is charged until it is
          decided.
        </Alert>
      );
    case 'escalated_to_admin':
      return (
        <Alert severity='info'>
          SpeakWide is reviewing this extra time and will let you and the interpreter know.
        </Alert>
      );
    case 'expired':
      return (
        <Alert severity='info'>
          This request closed without a charge because it was not answered within 72 hours.
        </Alert>
      );
    case 'closed':
      return <Alert severity='success'>Closed. No extra charge is due.</Alert>;
    case 'rejected':
      return <Alert severity='info'>SpeakWide closed this request. No extra charge is due.</Alert>;
    case 'paid':
      return (
        <Alert severity='success'>
          {adjustment.chargeMode === 'enterprise_invoice'
            ? `Approved. ${formatMoney(adjustment.balanceDue)} will appear on your company's next invoice.`
            : 'Paid. Thank you!'}
        </Alert>
      );
    default:
      return null;
  }
};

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
