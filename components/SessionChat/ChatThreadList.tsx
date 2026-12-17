import { useDebounce } from '@/hooks/utils/useDebounce';
import { IChatThread } from '@/typescript/interface/sessionChat.interface';
import InputFieldCommon from '@/ui/CommonInput/CommonInput';
import SearchIconSmall from '@/ui/Icons/SearchIconSmall';
import { Badge, Box, Chip, CircularProgress, Stack, Typography } from '@mui/material';
import dayjs from 'dayjs';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import { languagePair, otherPartyImage } from './chat.utils';

interface IChatThreadListProps {
  threads: IChatThread[];
  isLoading: boolean;
  isError: boolean;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  selectedSessionId: string;
  onSelect: (sessionId: string) => void;
  featureEnabled: boolean;
}

const activityTime = (thread: IChatThread) =>
  thread.lastMessage?.createdAt || thread.start_date_time;

const formatActivity = (iso?: string) => {
  if (!iso) return '';
  const day = dayjs(iso);
  return day.isSame(dayjs(), 'day') ? day.format('h:mm A') : day.format('MMM D');
};

/** Item 4: left column of the chat page — one row per session thread. */
function ChatThreadList({
  threads,
  isLoading,
  isError,
  hasNextPage,
  fetchNextPage,
  selectedSessionId,
  onSelect,
  featureEnabled,
}: IChatThreadListProps) {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  // The API has no search parameter: filter what is loaded.
  const visibleThreads = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    if (!term) return threads;
    return threads.filter(thread =>
      [
        thread.otherParty?.full_name,
        thread.session_ref_number,
        thread.language_one,
        thread.language_two,
        thread.format,
      ]
        .filter(Boolean)
        .some(value => String(value).toLowerCase().includes(term))
    );
  }, [threads, debouncedSearch]);

  if (isLoading) {
    return (
      <Box className='left-box'>
        <Stack alignItems='center' justifyContent='center' sx={{ py: 4 }}>
          <CircularProgress />
        </Stack>
      </Box>
    );
  }

  if (isError) {
    return (
      <Box className='left-box'>
        <Stack alignItems='center' justifyContent='center' sx={{ py: 4 }}>
          <Typography color='error'>Failed to load chats</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box className='left-box'>
      <Box sx={{ position: 'relative' }}>
        <InputFieldCommon
          className='search-field'
          placeholder='Search chats...'
          value={search}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
          endAdornment={
            search !== debouncedSearch ? <CircularProgress size={20} /> : <SearchIconSmall />
          }
        />
      </Box>

      <Stack className='main-item-stack' spacing='5px' id='sessionChatThreadScroll'>
        {visibleThreads.length ? (
          <InfiniteScroll
            dataLength={visibleThreads.length}
            next={fetchNextPage}
            hasMore={Boolean(hasNextPage) && !debouncedSearch}
            loader={
              <Stack alignItems='center' sx={{ py: 2 }}>
                <CircularProgress size={24} />
              </Stack>
            }
            scrollableTarget='sessionChatThreadScroll'
            scrollThreshold={0.9}
            style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
            {visibleThreads.map(thread => {
              const isSelected = thread.sessionId === selectedSessionId;
              const preview = thread.lastMessage
                ? `${thread.lastMessage.isMine ? 'You: ' : ''}${thread.lastMessage.text}`
                : thread.hasCallHistory
                  ? 'In-call chat history'
                  : 'No messages yet';
              return (
                <Stack
                  key={thread.sessionId}
                  direction='column'
                  spacing={1}
                  role='button'
                  tabIndex={0}
                  aria-label={`Open chat with ${thread.otherParty?.full_name || 'participant'}`}
                  onClick={() => onSelect(thread.sessionId)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(thread.sessionId);
                    }
                  }}
                  className={isSelected ? 'message-item-stack active-chat' : 'message-item-stack'}
                  sx={{
                    cursor: 'pointer',
                    p: 2,
                    borderRadius: 2,
                    transition: 'all 0.2s ease-in-out',
                    bgcolor: isSelected ? 'action.selected' : 'transparent',
                    border: theme =>
                      isSelected
                        ? `1px solid ${theme.palette.primary.main}`
                        : '1px solid transparent',
                    '&:hover': {
                      bgcolor: isSelected ? 'action.selected' : 'action.hover',
                      borderColor: 'divider',
                    },
                  }}
                >
                  <Stack direction='row' alignItems='flex-start' spacing={1.5}>
                    <Badge
                      color='error'
                      badgeContent={thread.unreadCount}
                      invisible={!thread.unreadCount}
                      max={99}
                      overlap='circular'
                    >
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: '50%',
                          overflow: 'hidden',
                          flexShrink: 0,
                        }}
                      >
                        <Image
                          src={otherPartyImage(thread.otherParty)}
                          width={44}
                          height={44}
                          alt={thread.otherParty?.full_name || 'participant'}
                          style={{ objectFit: 'cover' }}
                        />
                      </Box>
                    </Badge>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack direction='row' justifyContent='space-between' spacing={1}>
                        <Typography
                          variant='body1'
                          sx={{
                            fontWeight: thread.unreadCount ? 700 : 600,
                            fontSize: '0.95rem',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                          title={thread.otherParty?.full_name}
                        >
                          {thread.otherParty?.full_name || 'NA'}
                        </Typography>
                        <Typography variant='caption' color='textSecondary' sx={{ flexShrink: 0 }}>
                          {formatActivity(activityTime(thread))}
                        </Typography>
                      </Stack>
                      <Typography
                        variant='caption'
                        sx={{
                          display: 'block',
                          color: 'text.secondary',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {thread.session_ref_number} ·{' '}
                        {dayjs(thread.start_date_time).format('MMM D')}
                      </Typography>
                      <Typography
                        variant='body2'
                        sx={{
                          color: 'text.secondary',
                          fontSize: '0.8rem',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {languagePair(thread.language_one, thread.language_two)}
                      </Typography>
                      <Typography
                        variant='body2'
                        sx={{
                          mt: 0.5,
                          fontSize: '0.8rem',
                          fontWeight: thread.unreadCount ? 600 : 400,
                          color: thread.unreadCount ? 'text.primary' : 'text.secondary',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {preview}
                      </Typography>
                    </Box>
                  </Stack>
                  {featureEnabled && (
                    <Stack direction='row' justifyContent='flex-end'>
                      <Chip
                        size='small'
                        variant='outlined'
                        color={thread.isChatWritable ? 'success' : 'default'}
                        label={thread.isChatWritable ? 'Open' : 'Read-only'}
                      />
                    </Stack>
                  )}
                </Stack>
              );
            })}
          </InfiniteScroll>
        ) : (
          <Stack alignItems='center' spacing={1} sx={{ py: 4, px: 2 }}>
            <Typography variant='body2' sx={{ textAlign: 'center', color: 'text.secondary' }}>
              {debouncedSearch
                ? 'No chats match your search'
                : featureEnabled
                  ? 'No chats yet. A chat opens when an interpreter accepts a session.'
                  : 'No chat history yet.'}
            </Typography>
          </Stack>
        )}
      </Stack>
    </Box>
  );
}

export default ChatThreadList;
