import type { Model } from 'sequelize';

export type RequestRecord = Model & {
  id: string;
  title: string;
  amount: number | string;
  category: string;
  priority: string;
  description: string | null;
  status: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  approvalRoute: string;
  approvalNotes: string | null;
  requestDate: Date;
  createdAt: Date;
  updatedAt: Date;
};

export function serializeRequest(item: RequestRecord) {
  const requestDate = item.requestDate ?? item.createdAt;
  return {
    id: item.id,
    title: item.title,
    amount: Number(item.amount),
    category: item.category,
    priority: item.priority,
    description: item.description ?? null,
    status: item.status,
    userId: item.userId,
    requesterId: item.userId,
    applicantName: item.applicantName,
    applicantEmail: item.applicantEmail,
    approvalRoute: item.approvalRoute,
    approvalNotes: item.approvalNotes ?? null,
    reviewNote: item.approvalNotes ?? null,
    requestDate: requestDate.toISOString(),
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}
