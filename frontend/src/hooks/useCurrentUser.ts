import { useState, useEffect } from 'react';
import { User } from '../types/index';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/api.js';
import { mapApiUserToUser } from '../services/mappers';

export const useCurrentUser = () => {
  const { user: authUser, isAdmin } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authUser) {
      setUsers([]);
      return;
    }

    if (isAdmin) {
      setLoading(true);
      authApi
        .users()
        .then(({ data }) => setUsers(data.map(mapApiUserToUser)))
        .catch(() => setUsers(authUser ? [mapApiUserFromAuth(authUser)] : []))
        .finally(() => setLoading(false));
    } else {
      setUsers(authUser ? [mapApiUserFromAuth(authUser)] : []);
    }
  }, [authUser, isAdmin]);

  const currentUser: User | null = authUser
    ? {
        id: authUser.id,
        name: authUser.name,
        initials: authUser.initials,
        role: authUser.role,
        department: authUser.department,
      }
    : null;

  return {
    users,
    currentUser,
    currentUserId: currentUser?.id ?? null,
    loading,
  };
};

function mapApiUserFromAuth(authUser: {
  id: string;
  name: string;
  initials: string;
  role: 'employee' | 'admin';
  department: string;
}): User {
  return {
    id: authUser.id,
    name: authUser.name,
    initials: authUser.initials,
    role: authUser.role,
    department: authUser.department,
  };
}
