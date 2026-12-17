import { useSessionChatState } from '@/hooks/react-query/useSessionChatState';
import CustomButtonPrimary from '@/ui/CustomButtons/CustomButtonPrimary';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import { ButtonProps } from '@mui/material';
import { useRouter } from 'next/router';
import { chatPagePath, TChatRole } from './chat.utils';

interface IMessageSessionButtonProps {
  sessionId?: string | null;
  /** Who is looking: the client ('user') messages the interpreter and vice versa. */
  role: TChatRole;
  /** Only ask the backend when the session can have a chat (an interpreter is assigned). */
  enabled?: boolean;
  variant?: ButtonProps['variant'];
  className?: string;
  fullWidth?: boolean;
  onNavigate?: () => void;
}

/**
 * Item 4: "Message interpreter" / "Message client" call to action. Hidden unless
 * the backend says the feature is on and this session's chat can be opened.
 * Read-only threads (more than 24 h after the end) open as "View chat".
 */
function MessageSessionButton({
  sessionId,
  role,
  enabled = true,
  variant = 'outlined',
  className = 'cancel-btn',
  fullWidth = true,
  onNavigate,
}: IMessageSessionButtonProps) {
  const router = useRouter();
  const { isChatAvailable, isChatWritable } = useSessionChatState(sessionId, enabled);

  if (!sessionId || !isChatAvailable) return null;

  const label = isChatWritable
    ? role === 'interpreter'
      ? 'Message Client'
      : 'Message Interpreter'
    : 'View Chat';

  return (
    <CustomButtonPrimary
      disableRipple
      variant={variant}
      fullWidth={fullWidth}
      className={className}
      startIcon={<ChatBubbleOutlineIcon fontSize='small' />}
      onClick={() => {
        onNavigate?.();
        router.push(chatPagePath(role, sessionId));
      }}
    >
      {label}
    </CustomButtonPrimary>
  );
}

export default MessageSessionButton;
