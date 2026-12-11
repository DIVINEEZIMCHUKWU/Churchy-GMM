export type AdminTabType =
  | 'dashboard'
  | 'messages'
  | 'audioVideo'
  | 'literature'
  | 'gallery'
  | 'devotionals'
  | 'testimonials'
  | 'leadership'
  | 'faqs'
  | 'members'
  | 'conference'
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
