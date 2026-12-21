// hooks/vonage/useCallExtension.ts
// Item 8 Stage 2 (Flow A): live in-call extension.
//
// While the Vonage call is connected this hook sends a heartbeat every 30 s
// (10 s around the prompt and near a deadline) with capable:true, keeps the
// server's view of the extension, counts down on the server's clock, shows the
// 2-minute and 1-minute closing warnings, and tells the call screen when the
// call has to close. A backend without this feature (or with the flag off)
// answers enabled:false or 404 and the call keeps its old behaviour.
import {
  extensionAskApi,
  extensionConsentApi,
  extensionEndApi,
  extensionHeartbeatApi,
  extensionReconfirmApi,
} from '@/api/functions/extension.api';
import { IExtensionView } from '@/typescript/interface/extension.interface';
import { showWarnToast } from '@/ui/Toast/ToastUtils';
import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';

const signalType = 'extension';
const retryMs = 30_000;

interface IUseCallExtensionOptions {
  /** The SpeakWide session id (not the Vonage session id). */
  sessionId?: string;
  /** True while this device is connected to the Vonage call. */
  connected: boolean;
  /** The Vonage session, used to nudge the other side to refresh. */
  vonageSession: any;
  /** Called once when the call has to close. */
  onCallShouldEnd: (message: string) => void;
}

const errorInfo = (err: any): { status?: number; code?: string; message: string } => ({
  status: err?.response?.status,
  code: err?.response?.data?.code || undefined,
  message: err?.response?.data?.message || 'Something went wrong. Please try again.',
});

const ms = (iso?: string | null) => (iso ? new Date(iso).getTime() : null);

export const useCallExtension = ({
  sessionId,
  connected,
  vonageSession,
  onCallShouldEnd,
}: IUseCallExtensionOptions) => {
  const [view, setView] = useState<IExtensionView | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);

  const offsetRef = useRef(0); // server clock - device clock
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unsupportedRef = useRef(false);
  const endedRef = useRef(false);
  const warnedRef = useRef<{ key: string | null; two: boolean; one: boolean }>({
    key: null,
    two: false,
    one: false,
  });
  const onEndRef = useRef(onCallShouldEnd);
  useEffect(() => {
    onEndRef.current = onCallShouldEnd;
  }, [onCallShouldEnd]);

  const accept = useCallback((next: IExtensionView) => {
    offsetRef.current = new Date(next.serverTime).getTime() - Date.now();
    setView(next);
    return next;
  }, []);

  const controlled = Boolean(
    view &&
    view.eligible &&
    (view.enabled || view.status === 'active' || view.status === 'finalizing')
  );

  // ---- heartbeat loop ------------------------------------------------------
  const beat = useCallback(async (): Promise<IExtensionView | null> => {
    if (!sessionId || unsupportedRef.current) return null;
    if (timerRef.current) clearTimeout(timerRef.current);
    try {
      const next = accept(await extensionHeartbeatApi(sessionId));
      if (
        !next.eligible ||
        (!next.enabled && next.status !== 'active' && next.status !== 'finalizing')
      ) {
        // Feature off on the server: keep the old call behaviour, poll rarely
        // in case an extension is running from another device.
        timerRef.current = setTimeout(() => void beat(), 5 * retryMs);
        return next;
      }
      timerRef.current = setTimeout(() => void beat(), (next.nextHeartbeatSeconds || 30) * 1000);
      return next;
    } catch (err) {
      const { status } = errorInfo(err);
      if (status === 404 || status === 403 || status === 400) {
        // Older backend, or not a scheduled online session: no extension here.
        unsupportedRef.current = true;
        return null;
      }
      timerRef.current = setTimeout(() => void beat(), retryMs);
      return null;
    }
  }, [sessionId, accept]);

  useEffect(() => {
    if (!connected || !sessionId) return undefined;
    void beat();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [connected, sessionId, beat]);

  // The other side changed something: refresh now.
  useEffect(() => {
    if (!vonageSession) return undefined;
    const onSignal = () => void beat();
    vonageSession.on(`signal:${signalType}`, onSignal);
    return () => vonageSession.off?.(`signal:${signalType}`, onSignal);
  }, [vonageSession, beat]);

  const nudgeOtherSide = useCallback(() => {
    try {
      vonageSession?.signal?.({ type: signalType, data: 'refresh' }, () => undefined);
    } catch {
      // The other side also refreshes on its next heartbeat.
    }
  }, [vonageSession]);

  // ---- clock, warnings, auto close ----------------------------------------
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now() + offsetRef.current), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!controlled || !view || !connected) return;
    const closesAt = ms(view.closesAt);
    if (!closesAt) return;

    const w = warnedRef.current;
    if (w.key !== view.closesAt) warnedRef.current = { key: view.closesAt, two: false, one: false };
    const two = ms(view.warnings.twoMinutesAt);
    const one = ms(view.warnings.oneMinuteAt);
    if (now < closesAt) {
      if (one && now >= one && !warnedRef.current.one) {
        warnedRef.current.one = true;
        warnedRef.current.two = true;
        showWarnToast('The call will end in 1 minute.');
      } else if (two && now >= two && !warnedRef.current.two) {
        warnedRef.current.two = true;
        showWarnToast('The call will end in 2 minutes.');
      }
    }

    if ((view.shouldEnd || now >= closesAt) && !endedRef.current) {
      endedRef.current = true;
      // Ask the server first: the deadline may have moved (a re-confirmation
      // or a reconnect), and for a running extension this heartbeat lets the
      // server end and bill it straight away.
      void (async () => {
        const fresh = await beat();
        const freshClose = ms(fresh?.closesAt);
        const stillOpen =
          fresh && !fresh.shouldEnd && freshClose && Date.now() + offsetRef.current < freshClose;
        if (stillOpen) {
          endedRef.current = false;
          return;
        }
        onEndRef.current(
          fresh?.role === 'client' &&
            fresh.status === 'finalized' &&
            (fresh.chargeableMinutes || 0) > 0
            ? 'The session has ended. A receipt for the extra time is on its way.'
            : 'The session has ended.'
        );
      })();
    }
  }, [now, view, controlled, connected, beat]);

  // ---- actions -------------------------------------------------------------
  const run = useCallback(
    async (fn: () => Promise<IExtensionView>, okMessage?: string) => {
      if (!sessionId) return null;
      setBusy(true);
      try {
        const next = accept(await fn());
        nudgeOtherSide();
        if (okMessage) toast.success(okMessage);
        return next;
      } catch (err) {
        const { code, message } = errorInfo(err);
        if (code === 'CARD_REQUIRED') setCardError(message);
        else toast.error(message);
        void beat();
        return null;
      } finally {
        setBusy(false);
      }
    },
    [sessionId, accept, nudgeOtherSide, beat]
  );

  const ask = useCallback(
    () => run(() => extensionAskApi(sessionId as string), 'Your request to continue was sent.'),
    [run, sessionId]
  );
  const acceptExtension = useCallback(async () => {
    const next = await run(() => extensionConsentApi(sessionId as string, 'yes'));
    if (next?.status === 'active') {
      setCardError(null);
      toast.success('The session will continue.');
    }
    return next;
  }, [run, sessionId]);
  const decline = useCallback(
    () =>
      run(() => extensionConsentApi(sessionId as string, 'no'), 'The session will end on time.'),
    [run, sessionId]
  );
  const reconfirm = useCallback(
    () => run(() => extensionReconfirmApi(sessionId as string), 'Thanks. The session continues.'),
    [run, sessionId]
  );

  /** End a running extension (the hang-up button). Never blocks leaving for long. */
  const endExtension = useCallback(async () => {
    if (!sessionId || view?.status !== 'active') return;
    try {
      await Promise.race([
        extensionEndApi(sessionId).then(next => {
          accept(next);
          nudgeOtherSide();
        }),
        new Promise(resolve => setTimeout(resolve, 4000)),
      ]);
    } catch {
      // The server also ends it after the reconnect grace.
    }
  }, [sessionId, view?.status, accept, nudgeOtherSide]);

  return {
    view,
    now,
    controlled,
    busy,
    cardError,
    clearCardError: () => setCardError(null),
    ask,
    accept: acceptExtension,
    decline,
    reconfirm,
    endExtension,
  };
};
