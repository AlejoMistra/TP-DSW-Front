import { apiClient } from '@/shared/api/apiClient';
import {
  type BatchExpirationNoticeResponse,
  type Membership,
  type MembershipStatus,
  type SendExpirationNoticeResponse,
} from '../models/Membership';

export const membershipService = {
  async getMyMembership(): Promise<Membership> {
    const response = await apiClient.get<Membership>('/api/memberships/me');
    return response.data;
  },

  async getMembershipByMemberId(memberId: number): Promise<Membership> {
    const response = await apiClient.get<Membership>(`/api/memberships/member/${memberId}`);
    return response.data;
  },

  async create(data: {
    memberId: number;
    membershipPlanId: number;
    payment?: {
      amount: number;
      method: string;
    };
  }): Promise<Membership> {
    const response = await apiClient.post<Membership>('/api/memberships', data);
    return response.data;
  },

  async update(
    membershipId: number,
    data: {
      membershipPlanId?: number;
      status?: MembershipStatus;
    },
  ): Promise<Membership> {
    const response = await apiClient.patch<Membership>(`/api/memberships/${membershipId}`, data);
    return response.data;
  },

  async sendExpirationNotice(membershipId: number): Promise<SendExpirationNoticeResponse> {
    const response = await apiClient.post<SendExpirationNoticeResponse>(
      `/api/memberships/${membershipId}/send-expiration-notice`,
    );
    return response.data;
  },

  async sendBatchExpirationNotices(payload?: {
    daysAhead?: number;
    memberIds?: number[];
  }): Promise<BatchExpirationNoticeResponse> {
    const response = await apiClient.post<BatchExpirationNoticeResponse>(
      '/api/memberships/send-batch-expiration-notices',
      payload ?? {},
    );
    return response.data;
  },
};
