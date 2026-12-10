import api from '../../lib/api.js';

export const storageApi = {
    async getProfile() {
        const { data } = await api.get('/user/profile');
        return data;
    },

    async getStorageUsage() {
        const { data } = await api.get('/user/storage');
        return data;
    },

    async reconcileStorage() {
        const { data } = await api.post('/user/storage/reconcile');
        return data;
    },
};
