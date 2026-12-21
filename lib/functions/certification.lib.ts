/**
 * Item 14: "Certified" is decided by the SpeakWide team. Uploading a
 * certificate only sends it for review, and a resume never certifies.
 */

interface ICertificationState {
  isCertified?: boolean;
  certification_review_pending?: boolean;
}

export const certificationStatusText = (data?: ICertificationState | null): string => {
  const base = data?.isCertified ? 'Certified' : 'Qualified';
  return data?.certification_review_pending ? `${base} · Pending Admin Review` : base;
};

export const certificationReviewNote =
  'Uploading, editing or removing a certificate does not change your status right away: the SpeakWide team reviews it first. A resume or CV never counts as a certification.';

export const certificateUploadHint =
  'Official interpreter certifications only (for example court or medical). Please upload your resume or CV in the Resume / CV section instead.';

export const resumeAccept =
  'application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export const resumeSupportedText = 'PDF or Word file, 2MB max';
