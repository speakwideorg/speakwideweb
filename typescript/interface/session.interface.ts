import { BaseApiResponse } from './common.interface';

export interface IInterpreterSession {
  _id: string;
  vonage_session_id: string;
  location: string;
  start_date_time: string;
  end_date_time: string;
  link_to_join: string;
  client: string;
  language_one: string;
  language_two: string;
  type: string;
  format: string;
  session_ref_number?: string;
  client_profile_image: string;
}

export interface ISessionMeta {
  totalDocs: number;
  skip: number;
  page: number;
  totalPages: number;
  limit: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
}

export interface InterpreterSessionResponse extends BaseApiResponse {
  data: {
    meta: ISessionMeta;
    docs: IInterpreterSession[];
  };
}

export interface ISessionDetailInterpreter {
  _id: string;
  language_one: {
    _id: string;
    language_display_name: string;
  };
  language_two: {
    _id: string;
    language_display_name: string;
  };
  type: {
    _id: string;
    expertise_display_name: string;
  };
  format: {
    _id: string;
    title: string;
  };
  location: string | null;
  start_date_time: string; // ISO date string
  end_date_time: string; // ISO date string
  link_to_join: string;
  session_ref_number: string;
  details: string;
  document: File[]; // You can replace `any` with a proper file/document type if known
  approvedBy: null | {
    _id: string;
    full_name: string;
    // Item 1: the interpreter's email is no longer sent to clients.
    profile_image: string;
    average_rating?: number;
    total_reviews?: number;
  };
  isOnSite?: boolean;
  session_status?: string;
  isReviewed?: boolean;
  preferred_gender: string;
  client: {
    _id: string;
    full_name: string;
    phone: string;
    email: string;
    profile_image: string;
  };
  sessionDetailInterpreterApi?: number;
  is_update_requested?: boolean;
  update_request_count?: number;
}

export interface ISessionDetailInterpreterRes extends BaseApiResponse {
  data: ISessionDetailInterpreter;
}

export interface ISessionDetails {
  language_one: string;
  language_two: string;
  start_date_time: string;
  end_date_time: string;
  interpreter_type: string;
  type: string;
  format: string;
  location: string | null;
  details: string;
  price: number;
}

export interface IRequestSessionRes extends BaseApiResponse {
  data: {
    paymentBypassed?: boolean;
    clientSecret?: string;
    paymentIntentId?: string;
    amount?: number;
    before_price?: number;
    platform_fee_amount?: number | string;
    sessionDetails?: ISessionDetails;
  };
}

export interface IEditSessionRes extends BaseApiResponse {
  data: {
    clientSecret?: string;
    paymentIntentId?: string;
    duration_comparision?: {
      existingStart: string; // ISO string
      existingEnd: string; // ISO string
      requestedStart: string; // ISO string
      requestedEnd: string; // ISO string
      finalStart: string; // ISO string
      finalEnd: string; // ISO string
      existingDurationInMinutes: number;
      newDurationInMinutes: number;
      extraAmount: number;
      before_price: number;
      platform_fee_amount: number;
    };
  };
}

export interface IClientSession {
  _id: string;
  vonage_session_id?: string;
  location?: string;
  start_date_time: string;
  end_date_time: string;
  link_to_join?: string;
  language_one: string;
  language_two: string;
  type: string;
  format: string;
  isFavorite?: boolean;
  isOnSite?: boolean;
  isReviewed?: boolean;
  hasPendingAdjustment?: boolean;
  session_ref_number: string;
  interpreter_details?: {
    _id: string;
    full_name: string;
    email: string;
    profile_image: string;
  };
  transaction_details?: {
    invoiceId: string;
  }[];
}

export interface ISessionClientRes extends BaseApiResponse {
  data: {
    meta: {
      totalDocs: number;
      skip: number;
      page: number;
      totalPages: number;
      limit: number;
      hasPrevPage: boolean;
      hasNextPage: boolean;
      prevPage: number | null;
      nextPage: number | null;
    };
    docs: IClientSession[];
  };
}

export interface ISessionFeedback {
  session_id: string;
  rating: number;
  details: string;
  ease_of_use: number;
  voice_clarity: number;
  // audio_clarity: number;
  interpreter_performance: number;
  video_clarity: number;
}

export interface IInterpreterPublicReview {
  _id: string;
  rating: number;
  details: string;
  createdAt: string;
}

/** GET /api/user/interpreter-profile/:id — public, PII-free interpreter profile. */
export interface IInterpreterPublicProfile {
  _id: string;
  full_name: string;
  profile_image: string;
  isCertified: boolean;
  /** Item 1: always present on the new backend; derive from isCertified otherwise. */
  qualification?: 'Certified' | 'Qualified';
  city?: string;
  state?: string;
  /** "City, State" */
  location_label?: string;
  objectives: string;
  languages: { _id: string; language_display_name: string }[];
  areas_of_expertise: { _id: string; expertise_display_name: string }[];
  average_rating: number;
  total_reviews: number;
  completedSessionsCount: number;
  recent_reviews: IInterpreterPublicReview[];
}

export interface IInterpreterPublicProfileRes extends BaseApiResponse {
  data: IInterpreterPublicProfile;
}
