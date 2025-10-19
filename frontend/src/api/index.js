import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Sunucu API'leri
export const serverApi = {
  getAll: () => axios.get(`${API_URL}/servers`),
  getOne: (id) => axios.get(`${API_URL}/servers/${id}`),
  create: (name) => axios.post(`${API_URL}/servers`, { name }),
  delete: (id) => axios.delete(`${API_URL}/servers/${id}`),
  join: (inviteCode) => axios.post(`${API_URL}/servers/join/${inviteCode}`),
  removeMember: (serverId, userId) => axios.delete(`${API_URL}/servers/${serverId}/members/${userId}`)
};

// Kanal API'leri
export const channelApi = {
  getByServer: (serverId) => axios.get(`${API_URL}/channels/server/${serverId}`),
  create: (name, serverId) => axios.post(`${API_URL}/channels`, { name, serverId }),
  delete: (id) => axios.delete(`${API_URL}/channels/${id}`)
};

// Mesaj API'leri
export const messageApi = {
  getByChannel: (channelId) => axios.get(`${API_URL}/messages/channel/${channelId}`),
  send: (formData) => axios.post(`${API_URL}/messages`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }),
  delete: (id) => axios.delete(`${API_URL}/messages/${id}`)
};
