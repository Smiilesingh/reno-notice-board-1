import { Notice, CreateNoticeInput } from '../types/notice';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string>;
}

export const noticeService = {
  async getNotices(): Promise<ApiResponse<Notice[]>> {
    try {
      const response = await fetch('/api/notices');
      const data = await response.json();
      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Failed to fetch notices',
          errors: data.errors,
        };
      }
      return data;
    } catch (err: any) {
      return {
        success: false,
        message: 'Network error or server is offline',
        errors: { network: err.message || 'Unknown error' },
      };
    }
  },

  async createNotice(input: CreateNoticeInput): Promise<ApiResponse<Notice>> {
    try {
      const response = await fetch('/api/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await response.json();
      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Failed to create notice',
          errors: data.errors,
        };
      }
      return data;
    } catch (err: any) {
      return {
        success: false,
        message: 'Network error while creating notice',
        errors: { network: err.message || 'Unknown error' },
      };
    }
  },

  async updateNotice(id: string, input: CreateNoticeInput): Promise<ApiResponse<Notice>> {
    try {
      const response = await fetch(`/api/notices/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await response.json();
      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Failed to update notice',
          errors: data.errors,
        };
      }
      return data;
    } catch (err: any) {
      return {
        success: false,
        message: 'Network error while updating notice',
        errors: { network: err.message || 'Unknown error' },
      };
    }
  },

  async deleteNotice(id: string): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`/api/notices/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Failed to delete notice',
          errors: data.errors,
        };
      }
      return data;
    } catch (err: any) {
      return {
        success: false,
        message: 'Network error while deleting notice',
        errors: { network: err.message || 'Unknown error' },
      };
    }
  },
};
