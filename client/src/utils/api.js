import axios from 'axios';
import { message } from 'antd';
import { mockAdapter } from './mockApi';

// 创建axios实例
// 生产构建（GitHub Pages 演示版）没有后端，使用内置演示数据；
// 本地开发（npm start）仍通过 proxy 连接真实后端。
const IS_DEMO = process.env.NODE_ENV === 'production' && !process.env.REACT_APP_API_URL;

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  adapter: IS_DEMO ? mockAdapter : undefined,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 从localStorage获取token
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // 显示请求日志（仅开发环境）
    if (process.env.NODE_ENV === 'development') {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`, config.data);
    }
    
    return config;
  },
  (error) => {
    console.error('请求拦截器错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    // 显示响应日志（仅开发环境）
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data);
    }
    
    return response;
  },
  (error) => {
    console.error('API请求失败:', error);
    
    // 处理网络错误
    if (!error.response) {
      message.error('网络连接失败，请检查网络设置');
      return Promise.reject(error);
    }
    
    const { status, data } = error.response;
    
    // 处理不同的HTTP状态码
    switch (status) {
      case 401:
        // 未认证，清除token并跳转到登录页
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete api.defaults.headers.common['Authorization'];
        message.error('登录已过期，请重新登录');
        // 如果不在登录页面，跳转到登录页
        if (!window.location.hash.startsWith('#/login')) {
          window.location.hash = '#/login';
        }
        break;
        
      case 403:
        message.error('权限不足，无法访问该资源');
        break;
        
      case 404:
        message.error('请求的资源不存在');
        break;
        
      case 422:
        // 表单验证错误
        if (data && data.errors) {
          const errorMessages = Object.values(data.errors).flat();
          message.error(errorMessages.join(', '));
        } else {
          message.error(data?.message || '请求参数有误');
        }
        break;
        
      case 429:
        message.error('请求过于频繁，请稍后再试');
        break;
        
      case 500:
        message.error('服务器内部错误，请稍后再试');
        break;
        
      default:
        message.error(data?.message || `请求失败 (${status})`);
    }
    
    return Promise.reject(error);
  }
);

// API方法封装
export const apiMethods = {
  // GET请求
  get: (url, params = {}) => {
    return api.get(url, { params });
  },
  
  // POST请求
  post: (url, data = {}) => {
    return api.post(url, data);
  },
  
  // PUT请求
  put: (url, data = {}) => {
    return api.put(url, data);
  },
  
  // DELETE请求
  delete: (url) => {
    return api.delete(url);
  },
  
  // PATCH请求
  patch: (url, data = {}) => {
    return api.patch(url, data);
  },
  
  // 文件上传
  upload: (url, file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    
    return api.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: onProgress,
    });
  },
  
  // 批量上传
  uploadMultiple: (url, files, onProgress) => {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append(`files[${index}]`, file);
    });
    
    return api.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: onProgress,
    });
  },
  
  // 下载文件
  download: (url, filename) => {
    return api.get(url, {
      responseType: 'blob',
    }).then(response => {
      const blob = new Blob([response.data]);
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    });
  },
};

// 具体业务API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const categoryAPI = {
  getList: (params = {}) => api.get('/categories', { params }),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

export const foodAPI = {
  getList: (params) => api.get('/food', { params }),
  getById: (id) => api.get(`/food/${id}`),
  create: (data) => api.post('/food', data),
  update: (id, data) => api.put(`/food/${id}`, data),
  delete: (id) => api.delete(`/food/${id}`),
  batchImport: (data) => api.post('/food/batch', data),
};

export const aliasAPI = {
  getList: (params) => api.get('/aliases', { params }),
  getByFoodId: (foodId) => api.get(`/aliases/food/${foodId}`),
  getById: (id) => api.get(`/aliases/${id}`),
  create: (data) => api.post('/aliases', data),
  update: (id, data) => api.put(`/aliases/${id}`, data),
  delete: (id) => api.delete(`/aliases/${id}`),
  batchCreate: (data) => api.post('/aliases/batch', data),
};

export const mappingAPI = {
  getList: (params) => api.get('/mappings', { params }),
  getById: (id) => api.get(`/mappings/${id}`),
  getByAncientId: (ancientId) => api.get(`/mappings/ancient/${ancientId}`),
  getByModernId: (modernId) => api.get(`/mappings/modern/${modernId}`),
  create: (data) => api.post('/mappings', data),
  update: (id, data) => api.put(`/mappings/${id}`, data),
  delete: (id) => api.delete(`/mappings/${id}`),
  verify: (id, data) => api.put(`/mappings/${id}/verify`, data),
  smartMatch: (data) => api.post('/mappings/smart-match', data),
};

export const nutritionAPI = {
  getList: (params) => api.get('/nutrition', { params }),
  getByFoodId: (foodId) => api.get(`/nutrition/food/${foodId}`),
  getById: (id) => api.get(`/nutrition/${id}`),
  create: (data) => api.post('/nutrition', data),
  update: (id, data) => api.put(`/nutrition/${id}`, data),
  delete: (id) => api.delete(`/nutrition/${id}`),
  compare: (data) => api.post('/nutrition/compare', data),
  batchImport: (data) => api.post('/nutrition/batch', data),
};

export const medicineAPI = {
  getList: (params) => api.get('/medicine', { params }),
  getByFoodId: (foodId) => api.get(`/medicine/food/${foodId}`),
  getById: (id) => api.get(`/medicine/${id}`),
  create: (data) => api.post('/medicine', data),
  update: (id, data) => api.put(`/medicine/${id}`, data),
  delete: (id) => api.delete(`/medicine/${id}`),
  getStatistics: () => api.get('/medicine/analysis/statistics'),
  batchImport: (data) => api.post('/medicine/batch', data),
};

export const referencesAPI = {
  getList: (params) => api.get('/references', { params }),
  getByFoodId: (foodId) => api.get(`/references/food/${foodId}`),
  getById: (id) => api.get(`/references/${id}`),
  create: (data) => api.post('/references', data),
  update: (id, data) => api.put(`/references/${id}`, data),
  delete: (id) => api.delete(`/references/${id}`),
  getStatistics: () => api.get('/references/analysis/statistics'),
  batchImport: (data) => api.post('/references/batch', data),
};

export const recipesAPI = {
  getList: (params) => api.get('/recipes', { params }),
  getById: (id) => api.get(`/recipes/${id}`),
  create: (data) => api.post('/recipes', data),
  update: (id, data) => api.put(`/recipes/${id}`, data),
  delete: (id) => api.delete(`/recipes/${id}`),
  getStatistics: () => api.get('/recipes/analysis/statistics'),
  batchImport: (data) => api.post('/recipes/batch', data),
};

export const recipeFoodsAPI = {
  getList: (params) => api.get('/recipefoods', { params }),
  getByRecipeId: (recipeId) => api.get(`/recipefoods/recipe/${recipeId}`),
  getById: (id) => api.get(`/recipefoods/${id}`),
  create: (data) => api.post('/recipefoods', data),
  update: (id, data) => api.put(`/recipefoods/${id}`, data),
  delete: (id) => api.delete(`/recipefoods/${id}`),
  getStatistics: () => api.get('/recipefoods/analysis/statistics'),
  batchImport: (data) => api.post('/recipefoods/batch', data),
};

export const statsAPI = {
  getOverview: () => api.get('/stats/overview'),
  getFoodStats: () => api.get('/stats/food'),
  getMappingStats: () => api.get('/stats/mapping'),
  getUserStats: () => api.get('/stats/user'),
  getGrowthStats: (params) => api.get('/stats/growth', { params }),
  getPopularData: () => api.get('/stats/popular')
};

// 情绪识别相关 API
export const emotionAPI = {
  getList: (params) => api.get('/emotions', { params }),
  getById: (id) => api.get(`/emotions/${id}`),
  create: (data) => api.post('/emotions', data),
  update: (id, data) => api.put(`/emotions/${id}`, data),
  delete: (id) => api.delete(`/emotions/${id}`),
  getStats: (params) => api.get('/emotions/stats/summary', { params }),
};

export const mediaAPI = {
  getList: (params) => api.get('/media', { params }),
  getById: (id) => api.get(`/media/${id}`),
  create: (data) => api.post('/media', data),
  update: (id, data) => api.put(`/media/${id}`, data),
  delete: (id) => api.delete(`/media/${id}`),
  upload: (formData) => api.post('/media/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const emotionTagAPI = {
  getList: (params) => api.get('/emotion-tags', { params }),
  getById: (id) => api.get(`/emotion-tags/${id}`),
  create: (data) => api.post('/emotion-tags', data),
  update: (id, data) => api.put(`/emotion-tags/${id}`, data),
  delete: (id) => api.delete(`/emotion-tags/${id}`),
  getStats: (params) => api.get('/emotion-tags/stats/summary', { params }),
};

export const userTagAPI = {
  getList: (params) => api.get('/user-tags', { params }),
  getById: (id) => api.get(`/user-tags/${id}`),
  create: (data) => api.post('/user-tags', data),
  update: (id, data) => api.put(`/user-tags/${id}`, data),
  delete: (id) => api.delete(`/user-tags/${id}`),
  getUserProfile: (userId) => api.get(`/user-tags/profile/${userId}`),
};

export const trendAPI = {
  getList: (params) => api.get('/trends', { params }),
  getById: (id) => api.get(`/trends/${id}`),
  create: (data) => api.post('/trends', data),
  update: (id, data) => api.put(`/trends/${id}`, data),
  delete: (id) => api.delete(`/trends/${id}`),
};

// 虚拟陪伴模块 API
export const roleAPI = {
  getList: (params) => api.get('/roles', { params }),
  getById: (id) => api.get(`/roles/${id}`),
  create: (data) => api.post('/roles', data),
  update: (id, data) => api.put(`/roles/${id}`, data),
  delete: (id) => api.delete(`/roles/${id}`),
};

export const sessionAPI = {
  getList: (params) => api.get('/sessions', { params }),
  getById: (id) => api.get(`/sessions/${id}`),
  create: (data) => api.post('/sessions', data),
  update: (id, data) => api.put(`/sessions/${id}`, data),
  delete: (id) => api.delete(`/sessions/${id}`),
};

export const messageAPI = {
  getList: (params) => api.get('/messages', { params }),
  getById: (id) => api.get(`/messages/${id}`),
  create: (data) => api.post('/messages', data),
  update: (id, data) => api.put(`/messages/${id}`, data),
  delete: (id) => api.delete(`/messages/${id}`),
};

// 心理健康模块 API
export const assessmentAPI = {
  getList: (params) => api.get('/assessments', { params }),
  getById: (id) => api.get(`/assessments/${id}`),
  create: (data) => api.post('/assessments', data),
  update: (id, data) => api.put(`/assessments/${id}`, data),
  delete: (id) => api.delete(`/assessments/${id}`),
};

export const reminderAPI = {
  getList: (params) => api.get('/reminders', { params }),
  getById: (id) => api.get(`/reminders/${id}`),
  create: (data) => api.post('/reminders', data),
  update: (id, data) => api.put(`/reminders/${id}`, data),
  delete: (id) => api.delete(`/reminders/${id}`),
};

export const diaryAPI = {
  getList: (params) => api.get('/diaries', { params }),
  getById: (id) => api.get(`/diaries/${id}`),
  create: (data) => api.post('/diaries', data),
  update: (id, data) => api.put(`/diaries/${id}`, data),
  delete: (id) => api.delete(`/diaries/${id}`),
};

// 资源板块 API
export const resourceAPI = {
  getList: (params) => api.get('/resources', { params }),
  getById: (id) => api.get(`/resources/${id}`),
  create: (data) => api.post('/resources', data),
  update: (id, data) => api.put(`/resources/${id}`, data),
  delete: (id) => api.delete(`/resources/${id}`),
};

export const collectionAPI = {
  getList: (params) => api.get('/collections', { params }),
  getById: (id) => api.get(`/collections/${id}`),
  create: (data) => api.post('/collections', data),
  update: (id, data) => api.put(`/collections/${id}`, data),
  delete: (id) => api.delete(`/collections/${id}`),
};

// 系统管理 - 模型配置 API
export const modelAPI = {
  getList: (params) => api.get('/models', { params }),
};

// 首页大屏 API
export const dashboardAPI = {
  getOverview: () => api.get('/dashboard/overview'),
  getEmotionDistribution: () => api.get('/dashboard/emotion-distribution'),
  getEmotionTrend: () => api.get('/dashboard/emotion-trend'),
  getMediaStats: () => api.get('/dashboard/media-stats'),
  getTopTags: () => api.get('/dashboard/top-tags'),
  getRecentActivities: () => api.get('/dashboard/recent-activities'),
};

export default api;
