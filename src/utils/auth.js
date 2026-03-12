// frontend/src/utils/auth.js
// Create this file to handle authentication and token refresh

export const refreshAccessToken = async () => {
  try {
    const refreshToken = localStorage.getItem('refreshToken');
    
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000','https://learnifyadmin.degreewisdom.com'}/api/auth/token/refresh/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        refresh: refreshToken
      })
    });

    if (!response.ok) {
      throw new Error('Token refresh failed');
    }

    const data = await response.json();
    
    // Store new access token
    localStorage.setItem('token', data.access);
    
    return data.access;
  } catch (error) {
    // If refresh fails, clear tokens and redirect to login
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
    throw error;
  }
};

export const fetchWithAuth = async (url, options = {}) => {
  try {
    let token = localStorage.getItem('token');

    // Make the request with current token
    let response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    // If unauthorized, try refreshing token
    if (response.status === 401) {
      console.log('Token expired, refreshing...');
      token = await refreshAccessToken();
      
      // Retry request with new token
      response = await fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
    }

    return response;
  } catch (error) {
    console.error('Fetch with auth error:', error);
    throw error;
  }
};

export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  window.location.href = '/login';
};

// Usage example:
/*
import { fetchWithAuth } from '@/utils/auth';

// Instead of fetch, use fetchWithAuth
const response = await fetchWithAuth('http://localhost:8000/api/questions/comprehensive/start/', {
  method: 'POST'
});

const data = await response.json();
*/