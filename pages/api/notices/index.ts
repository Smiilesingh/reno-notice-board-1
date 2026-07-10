import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/prisma';
import { NoticeSchema } from '../../../lib/validation';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;

  if (method === 'GET') {
    try {
      const notices = await prisma.notice.findMany({
        orderBy: [
          { priority: 'asc' }, // Because Priority enum is defined as [Urgent, Normal], asc sorts Urgent (1) first
          { publishDate: 'desc' },
        ],
      });
      return res.status(200).json({
        success: true,
        message: 'Notices retrieved successfully',
        data: notices,
      });
    } catch (error: any) {
      console.error('Error fetching notices:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while fetching notices',
        errors: { server: error.message || 'Unknown error' },
      });
    }
  }

  if (method === 'POST') {
    try {
      const parsedBody = NoticeSchema.safeParse(req.body);
      if (!parsedBody.success) {
        const fieldErrors: Record<string, string> = {};
        parsedBody.error.issues.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as string] = err.message;
          }
        });
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: fieldErrors,
        });
      }

      const { title, body, category, priority, publishDate, image } = parsedBody.data;

      console.log('[POST /api/notices] Received publishDate string from client:', publishDate);
      const prismaDateObj = new Date(publishDate);
      console.log('[POST /api/notices] Date object passed to Prisma:', prismaDateObj.toISOString(), prismaDateObj);

      const newNotice = await prisma.notice.create({
        data: {
          title,
          body,
          category,
          priority,
          publishDate: prismaDateObj,
          image: image || null,
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Notice created successfully',
        data: newNotice,
      });
    } catch (error: any) {
      console.error('Error creating notice:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while creating notice',
        errors: { server: error.message || 'Unknown error' },
      });
    }
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).json({
    success: false,
    message: `Method ${method} Not Allowed`,
  });
}
