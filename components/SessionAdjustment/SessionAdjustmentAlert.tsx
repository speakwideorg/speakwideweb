import { getSessionAdjustmentApi } from '@/api/functions/session.api';
import { queryKeys } from '@/config/constants';
import { Alert, AlertTitle, Button, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import AdjustmentReviewModal from './AdjustmentReviewModal';
import {
  adjustmentStatusLabel,
  adjustmentSummaryText,
  formatMoney,
  isClientActionable,
} from './adjustment.utils';

interface ISessionAdjustmentAlertProps {
  sessionId: string;
  /** Only completed sessions can carry an adjustment. */
  enabled: boolean;
  sessionRef?: string;
  interpreterName?: string;
}

/** Alert card shown in the appointment drawer when a completed session has an open adjustment. */
function SessionAdjustmentAlert({
  sessionId,
  enabled,
  sessionRef,
  interpreterName,
}: ISessionAdjustmentAlertProps) {
  const [open, setOpen] = useState(false);

  const adjustmentQuery = useQuery({
    queryKey: queryKeys.sessionAdjustment(sessionId),
    queryFn: () => getSessionAdjustmentApi(sessionId),
    enabled: enabled && Boolean(sessionId),
    retry: false,
  });

  const summary = adjustmentQuery.data?.data;
  const adjustment = summary?.activeAdjustment;
  if (!summary?.featureEnabled || !adjustment) return null;

  const actionable = isClientActionable(adjustment);

  return (
    <>
      <Alert
        severity={actionable ? 'warning' : 'info'}
        action={
          <Button color='inherit' size='small' onClick={() => setOpen(true)}>
            {actionable ? 'Review & Pay' : 'View'}
          </Button>
        }
      >
        <AlertTitle>
          {actionable
            ? `Session time adjustment — ${formatMoney(adjustment.balanceDue)} due`
            : `Session time adjustment — ${adjustmentStatusLabel[adjustment.status] ?? adjustment.status}`}
        </AlertTitle>
        <Typography variant='body2'>{adjustmentSummaryText(adjustment)}</Typography>
      </Alert>

      <AdjustmentReviewModal
        open={open}
        onClose={() => setOpen(false)}
        sessionId={sessionId}
        adjustment={adjustment}
        sessionRef={sessionRef}
        interpreterName={interpreterName}
      />
    </>
  );
}

export default SessionAdjustmentAlert;
