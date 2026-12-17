// hooks/usePublisher.ts
import { useCallback, useEffect, useRef } from 'react';

export const usePublisher = (
  OT: any,
  session: any,
  sessionConnected: boolean,
  publisherRef: React.RefObject<HTMLDivElement | null>, // FIXED: Allow null
  onPublisherChange: (publisher: any) => void,
  onError: (error: string) => void,
  initAudio: boolean,
  initVideo: boolean
) => {
  const initializationRef = useRef(false);
  const publisherInstanceRef = useRef<any>(null);

  const initializePublisher = useCallback(() => {
    if (
      !sessionConnected ||
      !publisherRef.current ||
      !session ||
      !OT ||
      initializationRef.current ||
      publisherInstanceRef.current
    ) {
      return;
    }

    initializationRef.current = true;

    try {
      const publisherOptions = {
        insertMode: 'append',
        width: '100%',
        height: '100%',
        name: 'Publisher',
        publishAudio: initAudio,
        publishVideo: initVideo,
        fitMode: 'contain',
        resolution: '640x480',
        frameRate: 15,
        style: {
          nameDisplayMode: 'off',
          buttonDisplayMode: 'off',
        },
      };

      if (publisherRef.current) {
        publisherRef.current.innerHTML = '';
      }

      const pub = OT.initPublisher(publisherRef.current, publisherOptions);
      publisherInstanceRef.current = pub;

      pub.on('videoElementCreated', (event: any) => {
        if (event.element) {
          event.element.style.width = '100%';
          event.element.style.height = '100%';
          event.element.style.objectFit = 'contain';
          event.element.setAttribute('playsinline', 'true');
          event.element.setAttribute('webkit-playsinline', 'true');
        }
      });

      let isPublishing = false;
      let hasRetried = false;

      const doPublish = () => {
        if (isPublishing || !session) return;
        isPublishing = true;

        session.publish(pub, (err: any) => {
          if (err) {
            console.warn('Publish callback error:', err);

            // Handle OT_TIMEOUT gracefully on mobile networks / iOS Safari
            if (err.name === 'OT_TIMEOUT' || err.code === 1500 || /timeout/i.test(err?.message)) {
              if (!hasRetried) {
                hasRetried = true;
                isPublishing = false;
                console.warn('Publish timed out on iOS Safari, retrying in 500ms...');
                setTimeout(doPublish, 500);
                return;
              }

              console.warn('Video publish timed out after retry. Falling back to audio-only...');
              if (pub && typeof pub.publishVideo === 'function') {
                try {
                  pub.publishVideo(false);
                } catch (err) {
                  console.warn('publishVideo fallback error:', err);
                }
              }
              onPublisherChange(pub);
              return;
            }

            onError(`Publishing error: ${err?.message || 'Could not publish video stream'}`);
            initializationRef.current = false;
            publisherInstanceRef.current = null;
          } else {
            onPublisherChange(pub);
          }
        });
      };

      pub.on('accessAllowed', () => {
        doPublish();
      });

      pub.on('streamCreated', () => {
        doPublish();
      });

      pub.on('accessDenied', () => {
        console.warn('Camera/Mic access denied by user');
        onError('Camera/Microphone access was denied');
        initializationRef.current = false;
        publisherInstanceRef.current = null;
      });

      pub.on('error', (err: any) => {
        console.warn('Publisher init error event:', err);
        initializationRef.current = false;
        publisherInstanceRef.current = null;
      });

      pub.on('destroyed', () => {
        onPublisherChange(null);
        initializationRef.current = false;
        publisherInstanceRef.current = null;
      });

      // If stream is already initialized or wait up to 3s for Safari WebKit
      if (pub.stream) {
        doPublish();
      } else {
        setTimeout(() => {
          doPublish();
        }, 3000);
      }
    } catch (err: any) {
      console.error('Error initializing publisher:', err);
      onError(`Publisher initialization error: ${err?.message || 'Unknown error'}`);
      initializationRef.current = false;
      publisherInstanceRef.current = null;
    }
  }, [
    sessionConnected,
    session,
    OT,
    publisherRef,
    onPublisherChange,
    onError,
    initAudio,
    initVideo,
  ]);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout | null = null;
    let attempts = 0;

    if (sessionConnected && session && OT) {
      const checkAndInit = () => {
        if (publisherRef.current) {
          initializePublisher();
        } else if (attempts < 20) {
          attempts++;
          timeoutId = setTimeout(checkAndInit, 100);
        }
      };
      checkAndInit();
    } else if (!sessionConnected) {
      if (publisherInstanceRef.current) {
        try {
          publisherInstanceRef.current.destroy();
        } catch (err) {
          console.warn('Publisher destroy error:', err);
        }
        publisherInstanceRef.current = null;
      }
      initializationRef.current = false;
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [sessionConnected, session, OT, publisherRef, initializePublisher]);

  const toggleAudio = useCallback((publisher: any) => {
    if (publisher?.stream) {
      publisher.publishAudio(!publisher.stream.hasAudio);
    }
  }, []);

  const toggleVideo = useCallback((publisher: any) => {
    if (publisher?.stream) {
      publisher.publishVideo(!publisher.stream.hasVideo);
    }
  }, []);

  const currentCameraFacingRef = useRef<'user' | 'environment'>('user');

  const cycleCamera = useCallback(async (publisher: any) => {
    if (!publisher) return;

    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(d => d.kind === 'videoinput');

        if (videoDevices.length >= 2) {
          const frontCamera =
            videoDevices.find(d => /front|user|facing|selfie/i.test(d.label)) || videoDevices[0];
          const backCamera =
            videoDevices.find(d => /back|rear|environment/i.test(d.label)) ||
            videoDevices[videoDevices.length - 1];

          const targetFacing = currentCameraFacingRef.current === 'user' ? 'environment' : 'user';
          const targetDevice = targetFacing === 'environment' ? backCamera : frontCamera;

          if (targetDevice?.deviceId && typeof publisher.setVideoSource === 'function') {
            await publisher.setVideoSource(targetDevice.deviceId);
            currentCameraFacingRef.current = targetFacing;
            return;
          }
        }
      }

      if (typeof publisher.cycleVideo === 'function') {
        await publisher.cycleVideo();
      }
    } catch (err) {
      console.warn('Camera switch error:', err);
      if (typeof publisher?.cycleVideo === 'function') {
        publisher.cycleVideo().catch((e: any) => console.warn(e));
      }
    }
  }, []);

  return { toggleAudio, toggleVideo, cycleCamera };
};
