export type AdminTabType =
  | 'dashboard'
  | 'messages'
  | 'audioVideo'
  | 'literature'
  | 'outreach'
  | 'gallery'
  | 'news'
  | 'devotionals'
  | 'testimonials'
  | 'leadership'
  | 'events'
  | 'faqs'
  | 'members'
  | 'conference'
  | 'virtualLinks'
  | 'donations'
  | 'admins';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

export interface ConfirmAction {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void> | void;
}
