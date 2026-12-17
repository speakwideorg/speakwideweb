import { getChatUnreadCountApi } from '@/api/functions/sessionChat.api';
import { queryKeys, storageKeys } from '@/config/constants';
import { getCookie } from '@/lib/functions/storage.lib';
import { Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

/**
 * Item 4: unread session-chat total for the sidebar "Chat History" item.
 * Renders nothing when there is nothing unread or the endpoint is unavailable.
 */
function ChatUnreadBadge() {
  const hasToken = Boolean(getCookie(storageKeys.cookies.jwtToken));
  const { data } = useQuery({
    queryKey: queryKeys.chatUnreadCount,
    queryFn: getChatUnreadCountApi,
    enabled: hasToken,
    retry: false,
    refetchInterval: 60 * 1000,
    staleTime: 30 * 1000,
  });

  const total = Number(data?.data?.total) || 0;
  if (total <= 0) return null;

  return (
    <Box
      component='span'
      aria-label={`${total} unread chat message${total === 1 ? '' : 's'}`}
      sx={{
        ml: 1,
        minWidth: 20,
        height: 20,
        px: '6px',
        borderRadius: '10px',
        bgcolor: 'error.main',
        color: 'common.white',
        fontSize: 11,
        fontWeight: 700,
        lineHeight: '20px',
        textAlign: 'center',
        display: 'inline-block',
      }}
    >
      {total > 99 ? '99+' : total}
    </Box>
  );
}

export default ChatUnreadBadge;
