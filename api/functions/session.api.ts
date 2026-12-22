import {
  IApproveAdjustmentRes,
  ICorrectAdjustmentRes,
  IDisputeAdjustmentRes,
  IEscalateAdjustmentRes,
  IPendingAdjustmentsRes,
  ISessionAdjustmentRes,
} from '@/typescript/interface/adjustment.interface';
import {
  IEditSessionRes,
  IInterpreterPublicProfileRes,
  InterpreterSessionResponse,
  IRequestSessionRes,
  ISessionClientRes,
  ISessionDetailInterpreterRes,
  ISessionFeedback,
} from '@/typescript/interface/session.interface';
import axiosInstance, { uploadRequestConfig } from '../axiosInstance';
import { endpoints } from '../endpoints';

interface IClientListBody {
  list_type: 'request' | 'schedule' | 'completed';
  search?: string;
  sortField?: string;
  sortOrder?: 'desc' | 'asc';
  page: number;
  length: number;
}

export const getClientSessions = async (body: IClientListBody) => {
  const res = await axiosInstance.post<ISessionClientRes>(endpoints.session.user.list, body);
  return res.data;
};

export const getInterpreterSessions = async (body: IClientListBody) => {
  const res = await axiosInstance.post<InterpreterSessionResponse>(
    endpoints.session.interpreter.list,
    body
  );
  return res.data;
};

export const requestSessionApi = async (body: FormData) => {
  const res = await axiosInstance.post<IRequestSessionRes>(
    endpoints.session.user.requestSession,
    body,
    uploadRequestConfig
  );
  return res.data;
};

export const requestSsoSessionApi = async (body: FormData) => {
  const res = await axiosInstance.post<IRequestSessionRes>(
    endpoints.session.user.ssoRequestSession,
    body,
    uploadRequestConfig
  );
  return res.data;
};

export const sessionDetailInterpreterApi = async (id: string) => {
  const res = await axiosInstance.get<ISessionDetailInterpreterRes>(
    `${endpoints.session.interpreter.detail}/${id}`
  );
  return res.data;
};

export const approveSessionApi = async (id: string) => {
  const res = await axiosInstance.get(`${endpoints.session.interpreter.approve}/${id}`);
  return res.data;
};

export const rejectSessionApi = async (id: string) => {
  const res = await axiosInstance.get(`${endpoints.session.interpreter.reject}/${id}`);
  return res.data;
};

export const cancelSessionApi = async (id: string) => {
  const res = await axiosInstance(`${endpoints.session.user.cancel}/${id}`);
  return res.data;
};

export const submitReview = async (body: ISessionFeedback) => {
  // Errors are toasted by the caller so a duplicate review (409) gets a friendly message.
  const res = await axiosInstance.post(endpoints.session.user.dispute, body, {
    headers: { 'x-suppress-toast': 'true' },
  });
  return res.data;
};

export const getInterpreterPublicProfileApi = async (id: string) => {
  const res = await axiosInstance.get<IInterpreterPublicProfileRes>(
    endpoints.session.user.interpreterProfile(id)
  );
  return res.data;
};

export const editSessionApi = async (body: FormData) => {
  const res = await axiosInstance.post<IEditSessionRes>(
    endpoints.session.user.edit,
    body,
    uploadRequestConfig
  );
  return res.data;
};

export const editSsoSessionApi = async (body: FormData) => {
  const res = await axiosInstance.post<IEditSessionRes>(
    endpoints.session.user.ssoEditSession,
    body,
    uploadRequestConfig
  );
  return res.data;
};

export const updatedSessionAproveRejectApi = async (body: {
  status: 'approve' | 'reject';
  id: string;
}) => {
  const { status, id } = body;
  const res = await axiosInstance.get(
    `${endpoints.session.interpreter.updatedApproveReject}/${status}/${id}`
  );

  return res.data;
};

export const clientCalenderApi = async (body: { start_date: string; end_date: string }) => {
  const res = await axiosInstance.post<ISessionClientRes>(endpoints.session.user.list, {
    ...body,
    length: 9000000,
  });
  return res.data;
};

/* -------------------------------------------------------------------------- */
/*                       Session time adjustments (Item 8)                    */
/* -------------------------------------------------------------------------- */

// Read calls suppress the global error toast: a backend without this feature
// answers 404/403, and the UI simply hides the adjustment section.
export const getSessionAdjustmentApi = async (sessionId: string) => {
  const res = await axiosInstance.get<ISessionAdjustmentRes>(
    endpoints.session.user.adjustment(sessionId),
    { headers: { 'x-suppress-toast': 'true' } }
  );
  return res.data;
};

export const getPendingAdjustmentsApi = async () => {
  const res = await axiosInstance.get<IPendingAdjustmentsRes>(
    endpoints.session.user.pendingAdjustments,
    { headers: { 'x-suppress-toast': 'true' } }
  );
  return res.data;
};

export const approveAdjustmentApi = async (body: {
  sessionId: string;
  paymentMethodId?: string;
}) => {
  const { sessionId, paymentMethodId } = body;
  const res = await axiosInstance.post<IApproveAdjustmentRes>(
    endpoints.session.user.approveAdjustment(sessionId),
    paymentMethodId ? { paymentMethodId } : {}
  );
  return res.data;
};

/** Item 8 Stage 1: the client's one correction of the end time. */
export const correctAdjustmentApi = async (body: {
  sessionId: string;
  endTime: string;
  reason: string;
}) => {
  const { sessionId, endTime, reason } = body;
  const res = await axiosInstance.post<ICorrectAdjustmentRes>(
    endpoints.session.user.correctAdjustment(sessionId),
    { endTime, reason }
  );
  return res.data;
};

/** Item 8 Stage 1: ask SpeakWide to decide (after the interpreter declined). */
export const escalateAdjustmentApi = async (body: { sessionId: string; note?: string }) => {
  const { sessionId, note } = body;
  const res = await axiosInstance.post<IEscalateAdjustmentRes>(
    endpoints.session.user.escalateAdjustment(sessionId),
    note ? { note } : {}
  );
  return res.data;
};

export const disputeAdjustmentApi = async (body: {
  sessionId: string;
  reason: string;
  category?: string;
}) => {
  const { sessionId, reason, category } = body;
  const res = await axiosInstance.post<IDisputeAdjustmentRes>(
    endpoints.session.user.disputeAdjustment(sessionId),
    { reason, ...(category ? { category } : {}) }
  );
  return res.data;
};
