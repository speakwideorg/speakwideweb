// hooks/useSubscribers.ts
import { ISubscriber } from '@/typescript/interface/vonage.interface';
import { useCallback, useEffect, useRef } from 'react';

export const useSubscribers = (
  connected: boolean,
  subscribersRef: React.RefObject<HTMLDivElement | null>, // FIXED: Allow null
  subscribers: ISubscriber[],
  onSubscribersChange: (updateFn: (prev: ISubscriber[]) => ISubscriber[]) => void,
  onError: (error: string) => void,
  isAudio: boolean = false
) => {
  const pendingStreamsRef = useRef<any[]>([]);

  const subscribeToStreamNow = useCallback(
    (stream: any, session: any, currentSubscribers: ISubscriber[]) => {
      if (!subscribersRef.current) {
        return;
      }

      const existingSubscriber = currentSubscribers.find(
        (sub: ISubscriber) => sub.streamId === stream.streamId
      );
      if (existingSubscriber) {
        return;
      }

      const subscriberContainer = document.createElement('div');
      const subscriberId = `subscriber-${stream.streamId}`;
      subscriberContainer.id = subscriberId;
      subscriberContainer.style.cssText = `
        width: 100%;
        height: 100%;
        position: absolute;
        top: 0;
        left: 0;
        background-color: #000;
        border: none;
        border-radius: 8px;
        overflow: hidden;
        display: block;
      `;

      subscribersRef.current.appendChild(subscriberContainer);

      const subscriber = session.subscribe(
        stream,
        subscriberContainer,
        {
          insertMode: 'append',
          width: '100%',
          height: '100%',
          fitMode: 'contain',
          subscribeToAudio: true,
          subscribeToVideo: !isAudio,
          preferredResolution: { width: 640, height: 480 },
          preferredFrameRate: 15,
        },
        (err: any) => {
          if (err) {
            console.warn('Subscription callback error:', err);

            // Handle subscription OT_TIMEOUT gracefully on iOS Safari/mobile
            if (err.name === 'OT_TIMEOUT' || err.code === 1500 || /timeout/i.test(err?.message)) {
              console.warn(
                'Subscription timed out. Requesting low resolution stream for iOS Safari...'
              );
              try {
                if (subscriber && typeof subscriber.setPreferredResolution === 'function') {
                  subscriber.setPreferredResolution({ width: 320, height: 240 });
                  subscriber.setPreferredFrameRate(15);
                  subscriber.subscribeToVideo(true);
                }
              } catch (err) {
                console.warn('setPreferredResolution fallback error:', err);
              }

              onSubscribersChange((prev: ISubscriber[]) => {
                const alreadyExists = prev.some(
                  (sub: ISubscriber) => sub.streamId === stream.streamId
                );
                if (alreadyExists) return prev;
                return [
                  ...prev,
                  { subscriber, container: subscriberContainer, streamId: stream.streamId },
                ];
              });
              return;
            }

            onError(`Subscription error: ${err?.message || 'Unknown error'}`);
            if (subscriberContainer.parentNode) {
              subscriberContainer.parentNode.removeChild(subscriberContainer);
            }
          } else {
            onSubscribersChange((prev: ISubscriber[]) => {
              const alreadyExists = prev.some(
                (sub: ISubscriber) => sub.streamId === stream.streamId
              );
              if (alreadyExists) {
                if (subscriberContainer.parentNode) {
                  subscriberContainer.parentNode.removeChild(subscriberContainer);
                }
                return prev;
              }

              return [
                ...prev,
                {
                  subscriber,
                  container: subscriberContainer,
                  streamId: stream.streamId,
                },
              ];
            });
          }
        }
      );

      subscriber.on('error', (err: any) => {
        console.warn('Subscriber error event:', err);
        if (err?.name === 'OT_TIMEOUT' || /timeout/i.test(err?.message)) {
          try {
            if (subscriber && typeof subscriber.subscribeToVideo === 'function') {
              subscriber.subscribeToVideo(false);
            }
          } catch (err) {
            console.warn('Subscriber error video fallback error:', err);
          }
        }
      });

      subscriber.on('videoElementCreated', (event: any) => {
        if (event.element) {
          event.element.style.width = '100%';
          event.element.style.height = '100%';
          event.element.style.objectFit = 'contain';
          event.element.setAttribute('playsinline', 'true');
          event.element.setAttribute('webkit-playsinline', 'true');
        }
      });
    },
    [subscribersRef, onSubscribersChange, onError]
  );

  const subscribeToStream = useCallback(
    (stream: any, session: any) => {
      // console.log('=== SUBSCRIBING TO STREAM ===');
      // console.log('Stream ID:', stream.streamId);

      if (!subscribersRef.current) {
        // console.log('subscribersRef not ready, adding to pending streams');
        pendingStreamsRef.current.push({ stream, session });
        return;
      }

      subscribeToStreamNow(stream, session, subscribers);
    },
    [subscribersRef, subscribeToStreamNow, subscribers]
  );

  // Process pending streams when DOM is ready
  useEffect(() => {
    if (connected && subscribersRef.current && pendingStreamsRef.current.length > 0) {
      // console.log('Processing pending streams:', pendingStreamsRef.current.length);

      const pendingStreams = [...pendingStreamsRef.current];
      pendingStreamsRef.current = [];

      pendingStreams.forEach(({ stream, session }) => {
        // console.log('Processing pending stream:', stream.streamId);
        subscribeToStreamNow(stream, session, subscribers);
      });
    }
  }, [connected, subscribeToStreamNow, subscribers, subscribersRef]);

  const handleStreamDestroyed = useCallback(
    (event: any) => {
      // console.log('=== STREAM DESTROYED ===');
      // console.log('Stream destroyed:', event.stream.streamId);

      onSubscribersChange((prevSubscribers: ISubscriber[]) => {
        return prevSubscribers.filter((sub: ISubscriber) => {
          if (sub.streamId === event.stream.streamId) {
            setTimeout(() => {
              try {
                if (
                  sub.container &&
                  sub.container.parentNode &&
                  sub.container.parentNode.contains(sub.container)
                ) {
                  sub.container.parentNode.removeChild(sub.container);
                  // console.log('Removed container for destroyed stream:', event.stream.streamId);
                }
              } catch {
                return;
              }
            }, 0);
            return false;
          }
          return true;
        });
      });
    },
    [onSubscribersChange]
  );

  const clearPendingStreams = useCallback(() => {
    pendingStreamsRef.current = [];
  }, []);

  return {
    subscribeToStream,
    handleStreamDestroyed,
    clearPendingStreams,
    pendingStreamsRef,
  };
};
