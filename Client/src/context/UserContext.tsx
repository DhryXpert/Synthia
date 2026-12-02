import { createContext, useState, useEffect, type ReactNode } from 'react';
import axiosInstance from '../utils/axiosInstance';
import { API_PATHS } from '../utils/apiPaths';

export interface UserData {
  id: string;
  fullName: string;
  email: string;
  profileImageUrl: string;
  theme: 'light' | 'dark';
  botName: string;
  role: 'user' | 'admin';
}

interface UserContextType {
  user: UserData | null;
  updateUser: (userData: UserData) => void;
  clearUser: () => void;
}

export const UserContext = createContext<UserContextType>({
  user: null,
  updateUser: () => {},
  clearUser: () => {},
});

const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || user) return;

    axiosInstance
      .get(API_PATHS.AUTH.ME)
      .then((res) => {
        if (res.data?.user) {
          setUser(res.data.user);
        }
      })
      .catch(() => {
        localStorage.removeItem('token');
        setUser(null);
      });
  }, [user]);

  const updateUser = (userData: UserData) => {
    setUser(userData);
  };

  const clearUser = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, updateUser, clearUser }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
