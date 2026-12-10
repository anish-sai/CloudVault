import api from '../../lib/api.js';

export const foldersApi = {
    async getFolders() {
        const { data } = await api.get('/folders');
        return data;
    },

    async createFolder(name) {
        const { data } = await api.post('/folders', { name });
        return data;
    },

    async renameFolder(folderId, name) {
        const { data } = await api.patch(`/folders/${folderId}`, { name });
        return data;
    },

    async deleteFolder(folderId) {
        const { data } = await api.delete(`/folders/${folderId}`);
        return data;
    },
};
