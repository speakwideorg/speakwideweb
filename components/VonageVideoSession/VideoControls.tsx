import CameraswitchIcon from '@mui/icons-material/Cameraswitch';
import ChatIcon from '@mui/icons-material/Chat';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import PhoneIcon from '@mui/icons-material/Phone';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import { Badge, Box, Fab, useMediaQuery, useTheme } from '@mui/material';
import React, { useCallback, useEffect, useRef, useState } from 'react';

interface IVideoControlsProps {
  hasAudio: boolean;
  hasVideo: boolean;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onSwitchCamera?: () => void;
  onDisconnect: () => void;
  toggleChat: () => void;
  unreadChatCount: number;
  isAudio: boolean;
}

export const VideoControls: React.FC<IVideoControlsProps> = ({
  hasAudio,
  hasVideo,
  onToggleAudio,
  onToggleVideo,
  onSwitchCamera,
  onDisconnect,
  toggleChat,
  unreadChatCount = 0,
  isAudio,
}) => {
  const theme = useTheme();
  const isXSmall = useMediaQuery(theme.breakpoints.down(480));

  // Auto-hide controls
  const [isVisible, setIsVisible] = useState(true);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const controlsRef = useRef<HTMLDivElement>(null);

  // Draggable position state
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    posX: number;
    posY: number;
    moved: boolean;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // If clicking directly on a button/Fab, do not capture pointer for drag
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }

    const el = controlsRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      posX: position ? position.x : rect.left,
      posY: position ? position.y : rect.top,
      moved: false,
    };

    isDraggingRef.current = true;
    setIsDragging(true);
    try {
      el.setPointerCapture(e.pointerId);
    } catch (err) {
      console.warn('Pointer capture error:', err);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !dragStartRef.current || !controlsRef.current) return;

    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;

    if (Math.hypot(dx, dy) > 4) {
      dragStartRef.current.moved = true;
    }

    const rect = controlsRef.current.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width - 8;
    const maxY = window.innerHeight - rect.height - 8;

    const nextX = Math.max(8, Math.min(maxX, dragStartRef.current.posX + dx));
    const nextY = Math.max(8, Math.min(maxY, dragStartRef.current.posY + dy));

    setPosition({ x: nextX, y: nextY });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (controlsRef.current) {
      try {
        controlsRef.current.releasePointerCapture(e.pointerId);
      } catch (err) {
        console.warn('Pointer release error:', err);
      }
    }
    isDraggingRef.current = false;
    dragStartRef.current = null;
    setIsDragging(false);
  };

  const clearHideTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const setHideTimeout = useCallback(() => {
    clearHideTimeout();
    timeoutRef.current = setTimeout(() => setIsVisible(false), 4000);
  }, [clearHideTimeout]);

  const showControls = useCallback(() => {
    setIsVisible(true);
    setHideTimeout();
  }, [setHideTimeout]);

  useEffect(() => {
    const handleMouseMove = () => showControls();

    const handleMouseEnter = () => {
      clearHideTimeout();
      setIsVisible(true);
    };
    const handleMouseLeave = () => setHideTimeout();

    document.addEventListener('mousemove', handleMouseMove);

    const el = controlsRef.current;
    if (el) {
      el.addEventListener('mouseenter', handleMouseEnter);
      el.addEventListener('mouseleave', handleMouseLeave);
    }

    setHideTimeout();

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      if (el) {
        el.removeEventListener('mouseenter', handleMouseEnter);
        el.removeEventListener('mouseleave', handleMouseLeave);
      }
      clearHideTimeout();
    };
  }, [showControls, setHideTimeout, clearHideTimeout]);

  return (
    <Box
      ref={controlsRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      sx={{
        position: 'fixed',
        zIndex: 1400,
        touchAction: 'none',
        cursor: isDragging ? 'grabbing' : 'grab',
        opacity: isVisible ? 1 : 0,
        visibility: isVisible ? 'visible' : 'hidden',
        transition: isDragging ? 'none' : 'opacity 0.3s ease, visibility 0.3s ease',
        ...(position === null
          ? {
              bottom: { xs: 16, sm: 20, md: 24 },
              left: '50%',
              transform: 'translateX(-50%)',
            }
          : {
              left: `${position.x}px`,
              top: `${position.y}px`,
              bottom: 'auto',
              transform: 'none',
            }),
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 1, sm: 1.5, md: 2 },
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          borderRadius: { xs: 3, sm: 4, md: 5 },
          p: { xs: 1, sm: 1.5, md: 2 },
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
          maxWidth: { xs: '340px', sm: '390px', md: '450px' },
          userSelect: 'none',
        }}
      >
        {/* Drag Handle Indicator */}
        <DragIndicatorIcon
          sx={{
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: { xs: 18, sm: 22 },
            cursor: isDragging ? 'grabbing' : 'grab',
            userSelect: 'none',
            flexShrink: 0,
          }}
        />

        {/* Audio */}
        <Fab
          size={isXSmall ? 'small' : 'medium'}
          onClick={onToggleAudio}
          aria-label={hasAudio ? 'Mute audio' : 'Unmute audio'}
          sx={{
            backgroundColor: hasAudio ? '#F1E9FF' : '#8142E9',
            color: '#120248',
            width: { xs: 30, sm: 40, md: 40 },
            height: { xs: 30, sm: 40, md: 40 },
            minHeight: 'auto',
            '&:hover': { backgroundColor: hasAudio ? 'success.dark' : 'error.dark' },
          }}
        >
          {hasAudio ? (
            <MicIcon sx={{ fontSize: { xs: 18, sm: 20, md: 22 } }} />
          ) : (
            <MicOffIcon sx={{ fontSize: { xs: 18, sm: 20, md: 22 } }} />
          )}
        </Fab>

        {/* Video */}
        {!isAudio && (
          <Fab
            size={isXSmall ? 'small' : 'medium'}
            onClick={onToggleVideo}
            aria-label={hasVideo ? 'Turn off video' : 'Turn on video'}
            sx={{
              backgroundColor: hasAudio ? '#F1E9FF' : '#8142E9',
              color: '#120248',
              width: { xs: 30, sm: 40, md: 40 },
              height: { xs: 30, sm: 40, md: 40 },
              minHeight: 'auto',
              '&:hover': { backgroundColor: hasVideo ? 'warning.dark' : 'error.dark' },
            }}
          >
            {hasVideo ? (
              <VideocamIcon sx={{ fontSize: { xs: 18, sm: 20, md: 22 } }} />
            ) : (
              <VideocamOffIcon sx={{ fontSize: { xs: 18, sm: 20, md: 22 } }} />
            )}
          </Fab>
        )}

        {/* Camera Switcher (Front/Back Camera on Mobile) */}
        {!isAudio && hasVideo && onSwitchCamera && (
          <Fab
            size={isXSmall ? 'small' : 'medium'}
            onClick={onSwitchCamera}
            aria-label='Switch camera'
            sx={{
              backgroundColor: '#F1E9FF',
              color: '#120248',
              width: { xs: 30, sm: 40, md: 40 },
              height: { xs: 30, sm: 40, md: 40 },
              minHeight: 'auto',
              '&:hover': { backgroundColor: 'primary.dark' },
            }}
          >
            <CameraswitchIcon sx={{ fontSize: { xs: 18, sm: 20, md: 22 } }} />
          </Fab>
        )}

        {/* Chat with unread badge */}
        <Box sx={{ position: 'relative', display: 'inline-flex', overflow: 'visible' }}>
          <Badge
            badgeContent={unreadChatCount}
            color='error'
            max={99}
            overlap='circular'
            invisible={unreadChatCount <= 0}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{
              badge: {
                sx: {
                  position: 'absolute',
                  zIndex: 5,
                  right: -6,
                  top: -6,
                  transform: 'none',
                  fontSize: { xs: '0.65rem', sm: '0.7rem' },
                  minWidth: { xs: 16, sm: 18 },
                  height: { xs: 16, sm: 18 },
                  lineHeight: 1,
                  pointerEvents: 'none',
                },
              },
            }}
            sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          />
          <Fab
            size={isXSmall ? 'small' : 'medium'}
            onClick={toggleChat}
            aria-label='Toggle chat'
            sx={{
              backgroundColor: '#F1E9FF',
              color: '#120248',
              width: { xs: 30, sm: 40, md: 40 },
              height: { xs: 30, sm: 40, md: 40 },
              minHeight: 'auto',
              position: 'relative',
              overflow: 'visible',
              '&:hover': { backgroundColor: 'info.dark' },
              zIndex: 1,
            }}
          >
            <ChatIcon sx={{ fontSize: { xs: 18, sm: 20, md: 22 } }} />
          </Fab>
        </Box>

        {/* Disconnect */}
        <Fab
          size={isXSmall ? 'small' : 'medium'}
          onClick={onDisconnect}
          aria-label='Disconnect'
          sx={{
            backgroundColor: 'error.main',
            color: '#120248',
            width: { xs: 30, sm: 40, md: 40 },
            height: { xs: 30, sm: 40, md: 40 },
            minHeight: 'auto',
            '&:hover': { backgroundColor: 'error.dark' },
          }}
        >
          <PhoneIcon
            sx={{
              fontSize: { xs: 18, sm: 20, md: 22 },
              transform: 'rotate(135deg)',
            }}
          />
        </Fab>
      </Box>
    </Box>
  );
};
