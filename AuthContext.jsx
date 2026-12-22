import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

// Mock User Data for Offline Demo
const MOCK_MEMBER = {
  _id: "mock-member-101",
  name: "Rohan Sharma",
  email: "member@rep2watt.com",
  role: "user",
  membershipId: "R2W-1001",
  weight: 78,
  height: 180,
  age: 24,
  membershipPlan: "Gold",
  joinDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  currentGymFees: 1820,
  discountEarned: 180,
  totalElectricityGenerated: 9000, // Wh
  caloriesBurned: 1240,
  workoutStreak: 4,
  ecoPoints: 180,
  badgeLevel: "Watt Warrior",
  walletCredits: 180,
  bmi: 24.1,
  profileImage: ""
};

const MOCK_ADMIN = {
  _id: "mock-admin-001",
  name: "Dr. Sarah Vance",
  email: "admin@rep2watt.com",
  role: "admin",
  membershipId: "R2W-0001",
  weight: 65,
  height: 168,
  age: 34,
  membershipPlan: "Platinum",
  joinDate: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(),
  currentGymFees: 0,
  discountEarned: 1250,
  totalElectricityGenerated: 62500, // Wh
  caloriesBurned: 8900,
  workoutStreak: 12,
  ecoPoints: 1250,
  badgeLevel: "Megawatt Master",
  walletCredits: 1250,
  bmi: 23.0,
  profileImage: ""
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.get('/auth/me');
        if (res.data.success) {
          setUser(res.data.user);
          setIsOfflineMode(false);
        }
      } catch (err) {
        console.warn('API error, attempting mock login validation with local token...');
        // Fallback to mock session if token exists and server is down
        const mockRole = localStorage.getItem('mock_role') || 'user';
        setUser(mockRole === 'admin' ? MOCK_ADMIN : MOCK_MEMBER);
        setIsOfflineMode(true);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        setIsOfflineMode(false);
        return { success: true, role: res.data.user.role };
      }
    } catch (err) {
      console.warn('Authentication server down, running credentials check against local mock records...');
      
      // Offline fallback authentication
      if (email === 'admin@rep2watt.com' && password === 'admin123') {
        localStorage.setItem('token', 'mock-jwt-token-admin');
        localStorage.setItem('mock_role', 'admin');
        setUser(MOCK_ADMIN);
        setIsOfflineMode(true);
        setLoading(false);
        return { success: true, role: 'admin' };
      } else if (email === 'member@rep2watt.com' && password === 'member123') {
        localStorage.setItem('token', 'mock-jwt-token-member');
        localStorage.setItem('mock_role', 'user');
        setUser(MOCK_MEMBER);
        setIsOfflineMode(true);
        setLoading(false);
        return { success: true, role: 'user' };
      } else {
        const msg = err.response?.data?.message || 'Invalid credentials or connection lost';
        setError(msg);
        setLoading(false);
        return { success: false, message: msg };
      }
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/register', userData);
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        setIsOfflineMode(false);
        return { success: true };
      }
    } catch (err) {
      console.warn('Register server down, completing registration offline...');
      // Offline registration simulation
      const newMockUser = {
        ...MOCK_MEMBER,
        name: userData.name,
        email: userData.email,
        weight: Number(userData.weight) || 70,
        height: Number(userData.height) || 175,
        age: Number(userData.age) || 25,
        membershipPlan: userData.membershipPlan || 'Gold',
        membershipId: `R2W-${Math.floor(1000 + Math.random() * 9000)}`,
        joinDate: new Date().toISOString()
      };
      localStorage.setItem('token', 'mock-jwt-token-new');
      localStorage.setItem('mock_role', 'user');
      setUser(newMockUser);
      setIsOfflineMode(true);
      setLoading(false);
      return { success: true };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('mock_role');
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    try {
      if (isOfflineMode) {
        setUser(prev => ({
          ...prev,
          ...profileData,
          bmi: profileData.height && profileData.weight 
            ? parseFloat((Number(profileData.weight) / Math.pow(Number(profileData.height)/100, 2)).toFixed(1))
            : prev.bmi
        }));
        return { success: true };
      }

      const res = await api.put('/auth/profile', profileData);
      if (res.data.success) {
        setUser(res.data.user);
        return { success: true };
      }
    } catch (err) {
      console.error('Failed to update profile:', err.message);
      return { success: false, message: 'Server error updating profile' };
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, error, isOfflineMode, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export { MOCK_MEMBER, MOCK_ADMIN };
