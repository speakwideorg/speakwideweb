import { getSessionAdjustmentApi } from '@/api/functions/session.api';
import { queryKeys } from '@/config/constants';
import { Alert, AlertTitle, Button, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import AdjustmentReviewModal from './AdjustmentReviewModal';
import {
  adjustmentSummaryText,
  clientActionsFor,
  formatMoney,
  isClientActionable,
  isFlowB,
  statusLabelFor,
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

  const actionable = isClientActionable(adjustment, summary.actions);
  const flowB = isFlowB(adjustment);
  const flowBActions = clientActionsFor(adjustment, summary.actions);
  let title = actionable
    ? `Session time adjustment — ${formatMoney(adjustment.balanceDue)} due`
    : `Session time adjustment — ${statusLabelFor(adjustment)}`;
  if (flowB) {
    title = flowBActions.canApprove
      ? `Extra session time — ${formatMoney(adjustment.balanceDue)} to approve`
      : `Extra session time — ${statusLabelFor(adjustment)}`;
  }
  let buttonText = actionable ? 'Review & Pay' : 'View';
  if (flowB) buttonText = actionable ? 'Review' : 'View';

  return (
    <>
      <Alert
        severity={actionable ? 'warning' : 'info'}
        action={
          <Button color='inherit' size='small' onClick={() => setOpen(true)}>
            {buttonText}
          </Button>
        }
      >
        <AlertTitle>{title}</AlertTitle>
        <Typography variant='body2'>{adjustmentSummaryText(adjustment)}</Typography>
      </Alert>

      <AdjustmentReviewModal
        open={open}
        onClose={() => setOpen(false)}
        sessionId={sessionId}
        adjustment={adjustment}
        sessionRef={sessionRef}
        interpreterName={interpreterName}
        actions={summary.actions}
        rules={summary.rules}
        isEnterprise={summary.isEnterprise}
        clientRespondBy={summary.clientRespondBy}
      />
    </>
  );
}

export default SessionAdjustmentAlert;
