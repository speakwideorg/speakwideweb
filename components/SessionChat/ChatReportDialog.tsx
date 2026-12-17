import { reportChatApi } from '@/api/functions/sessionChat.api';
import MuiModalWrapper from '@/ui/Modal/MuiModalWrapper';
import { Box, Button, CircularProgress, Stack, TextField, Typography } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  getApiErrorMessage,
  getApiErrorStatus,
  reportMaxLength,
  reportMinLength,
} from './chat.utils';

export interface IChatReportTarget {
  sessionId: string;
  /** Omit to report the whole conversation. */
  messageId?: string;
  /** Shown as a quote so the reporter knows what they are reporting. */
  messageText?: string;
}

interface IChatReportDialogProps {
  target: IChatReportTarget | null;
  onClose: () => void;
}

/** Item 4: report a chat message (or the whole conversation) to the SpeakWide team. */
function ChatReportDialog({ target, onClose }: IChatReportDialogProps) {
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setReason('');
    setTouched(false);
  }, [target?.sessionId, target?.messageId]);

  const reportMutation = useMutation({
    mutationFn: reportChatApi,
    onSuccess: () => {
      toast.success('Report sent. Our team will review it.');
      onClose();
    },
    onError: error => {
      if (getApiErrorStatus(error) === 409) {
        toast.error(
          target?.messageId
            ? 'You have already reported this message.'
            : 'You have already reported this conversation.'
        );
        onClose();
        return;
      }
      toast.error(getApiErrorMessage(error, 'Could not send the report. Please try again.'));
    },
  });

  const trimmed = reason.trim();
  const isValid = trimmed.length >= reportMinLength && trimmed.length <= reportMaxLength;
  const showError = touched && !isValid;

  const handleSubmit = () => {
    setTouched(true);
    if (!target || !isValid || reportMutation.isPending) return;
    reportMutation.mutate({
      sessionId: target.sessionId,
      messageId: target.messageId,
      reason: trimmed,
    });
  };

  return (
    <MuiModalWrapper
      open={Boolean(target)}
      onClose={() => !reportMutation.isPending && onClose()}
      className='chat-report-modal'
      isHeadingContainerWithTitle
      containerHeading={target?.messageId ? 'Report message' : 'Report conversation'}
      maxWidth='sm'
      fullWidth
    >
      <Stack spacing={2}>
        <Typography variant='body2' color='textSecondary'>
          Tell us what happened. Our team reviews every report and can see the original
          conversation.
        </Typography>
        {target?.messageText && (
          <Box
            sx={{
              borderLeft: '3px solid',
              borderColor: 'divider',
              pl: 1.5,
              py: 0.5,
              color: 'text.secondary',
              wordBreak: 'break-word',
              whiteSpace: 'pre-wrap',
            }}
          >
            <Typography variant='body2'>{target.messageText}</Typography>
          </Box>
        )}
        <TextField
          label='Reason'
          multiline
          minRows={3}
          maxRows={8}
          fullWidth
          value={reason}
          onChange={e => setReason(e.target.value.slice(0, reportMaxLength))}
          onBlur={() => setTouched(true)}
          error={showError}
          helperText={
            showError
              ? `Please enter between ${reportMinLength} and ${reportMaxLength} characters.`
              : `${trimmed.length}/${reportMaxLength}`
          }
          inputProps={{ maxLength: reportMaxLength }}
        />
        <Stack direction='row' spacing={1.5} justifyContent='flex-end'>
          <Button variant='outlined' onClick={onClose} disabled={reportMutation.isPending}>
            Cancel
          </Button>
          <Button
            variant='contained'
            color='error'
            onClick={handleSubmit}
            disabled={reportMutation.isPending}
            startIcon={reportMutation.isPending ? <CircularProgress size={16} /> : undefined}
          >
            Send report
          </Button>
        </Stack>
      </Stack>
    </MuiModalWrapper>
  );
}

export default ChatReportDialog;
