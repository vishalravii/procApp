export interface ApiUser {
  id: string;
  email: string;
  name: string;
  initials: string;
  department: string;
  role: 'employee' | 'admin';
  token?: string;
}

export interface ApiItem {
  id: string;
  title: string;
  amount: number | string;
  category: string;
  priority: string;
  description?: string | null;
  status: 'pending' | 'approved' | 'rejected';
  userId?: string;
  requesterId: string;
  applicantName?: string;
  applicantEmail?: string;
  approvalRoute: string;
  approvalNotes?: string | null;
  requestDate: string;
  createdAt: string;
  updatedAt: string;
}

export const api: import('axios').AxiosInstance;

export const authApi: {
  login: (email: string, password: string) => import('axios').AxiosPromise<ApiUser>;
  me: () => import('axios').AxiosPromise<ApiUser>;
  users: () => import('axios').AxiosPromise<ApiUser[]>;
};

export const itemsApi: {
  list: () => import('axios').AxiosPromise<ApiItem[]>;
  get: (id: string) => import('axios').AxiosPromise<ApiItem>;
  create: (data: {
    title: string;
    amount: number;
    category?: string;
    priority?: string;
    purpose?: string;
  }) => import('axios').AxiosPromise<ApiItem>;
  approve: (id: string, reviewNote?: string) => import('axios').AxiosPromise<ApiItem>;
  reject: (id: string, reviewNote?: string) => import('axios').AxiosPromise<ApiItem>;
};
