import { getPendingAdjustmentsApi } from '@/api/functions/session.api';
import { queryKeys } from '@/config/constants';
import { IPendingAdjustmentItem } from '@/typescript/interface/adjustment.interface';
import { Alert, AlertTitle, Button, Stack, Typography } from '@mui/material';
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

const bannerTitleSuffix = (item: IPendingAdjustmentItem, actionable: boolean) => {
  if (!isFlowB(item.adjustment)) {
    return actionable
      ? ` — additional ${formatMoney(item.adjustment.balanceDue)} to approve`
      : ' — payment processing';
  }
  const actions = clientActionsFor(item.adjustment, item.actions);
  if (actions.canApprove)
    return ` — extra time, ${formatMoney(item.adjustment.balanceDue)} to approve`;
  return ` — ${statusLabelFor(item.adjustment)}`;
};

/** Dashboard banner listing session time adjustments waiting on the client. */
function PendingAdjustmentsBanner() {
  const [selected, setSelected] = useState<IPendingAdjustmentItem | null>(null);

  const pendingQuery = useQuery({
    queryKey: queryKeys.pendingAdjustments,
    queryFn: getPendingAdjustmentsApi,
    retry: false,
  });

  const items = (pendingQuery.data?.data ?? []).filter(item => item?.adjustment);
  if (items.length === 0) return null;

  return (
    <>
      <Stack spacing={1.5} mb={2}>
        {items.map(item => {
          const actionable = isClientActionable(item.adjustment, item.actions);
          return (
            <Alert
              key={item.adjustment._id}
              severity={actionable ? 'warning' : 'info'}
              action={
                <Button color='inherit' size='small' onClick={() => setSelected(item)}>
                  {actionable ? 'Review' : 'View'}
                </Button>
              }
            >
              <AlertTitle>
                Session {item.session_ref_number}
                {bannerTitleSuffix(item, actionable)}
              </AlertTitle>
              <Typography variant='body2'>{adjustmentSummaryText(item.adjustment)}</Typography>
            </Alert>
          );
        })}
      </Stack>

      {selected && (
        <AdjustmentReviewModal
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
          sessionId={selected.session_id}
          adjustment={selected.adjustment}
          sessionRef={selected.session_ref_number}
          interpreterName={selected.interpreter_name}
          actions={selected.actions}
          isEnterprise={selected.isEnterprise}
          clientRespondBy={selected.clientRespondBy}
        />
      )}
    </>
  );
}

export default PendingAdjustmentsBanner;
