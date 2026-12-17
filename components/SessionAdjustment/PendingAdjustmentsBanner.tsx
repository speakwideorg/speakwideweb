import { getPendingAdjustmentsApi } from '@/api/functions/session.api';
import { queryKeys } from '@/config/constants';
import { IPendingAdjustmentItem } from '@/typescript/interface/adjustment.interface';
import { Alert, AlertTitle, Button, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import AdjustmentReviewModal from './AdjustmentReviewModal';
import { adjustmentSummaryText, formatMoney, isClientActionable } from './adjustment.utils';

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
          const actionable = isClientActionable(item.adjustment);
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
                {actionable
                  ? ` — additional ${formatMoney(item.adjustment.balanceDue)} to approve`
                  : ' — payment processing'}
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
        />
      )}
    </>
  );
}

export default PendingAdjustmentsBanner;
