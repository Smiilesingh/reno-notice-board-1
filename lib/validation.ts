import { z } from 'zod';

export const NoticeSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title cannot exceed 120 characters'),
  body: z
    .string()
    .min(10, 'Body content must be at least 10 characters')
    .max(5000, 'Body content cannot exceed 5000 characters'),
  category: z.enum(['Exam', 'Event', 'General']),
  priority: z.enum(['Normal', 'Urgent']),
  publishDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Publish date must be a valid ISO-8601 date',
  }),
  image: z
    .string()
    .url('Image must be a valid URL')
    .nullable()
    .or(z.literal(''))
    .optional(),
});

export type NoticeInput = z.infer<typeof NoticeSchema>;
