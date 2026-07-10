export interface Notice {
  id: string;
  title: string;
  body: string;
  category: 'Exam' | 'Event' | 'General';
  priority: 'Normal' | 'Urgent';
  publishDate: string; // ISO string
  image?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type CreateNoticeInput = Omit<Notice, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateNoticeInput = Partial<CreateNoticeInput>;
