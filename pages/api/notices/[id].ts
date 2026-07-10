import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../lib/prisma';
import { NoticeSchema } from '../../../lib/validation';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Notice ID is required and must be a string',
    });
  }

  try {
    const existing = await prisma.notice.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found',
      });
    }

    if (method === 'PUT') {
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

      console.log('[PUT /api/notices/[id]] Received publishDate string from client:', publishDate);
      const prismaDateObj = new Date(publishDate);
      console.log('[PUT /api/notices/[id]] Date object passed to Prisma:', prismaDateObj.toISOString(), prismaDateObj);

      const updatedNotice = await prisma.notice.update({
        where: { id },
        data: {
          title,
          body,
          category,
          priority,
          publishDate: prismaDateObj,
          image: image || null,
        },
      });

      return res.status(200).json({
        success: true,
        message: 'Notice updated successfully',
        data: updatedNotice,
      });
    }

    if (method === 'DELETE') {
      await prisma.notice.delete({
        where: { id },
      });

      return res.status(200).json({
        success: true,
        message: 'Notice deleted successfully',
      });
    }

    res.setHeader('Allow', ['PUT', 'DELETE']);
    return res.status(405).json({
      success: false,
      message: `Method ${method} Not Allowed`,
    });

  } catch (error: any) {
    console.error(`Error processing notice ID ${id}:`, error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error processing notice',
      errors: { server: error.message || 'Unknown error' },
    });
  }
}
