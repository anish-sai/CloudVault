import api from '../../lib/api.js';

export const mediaApi = {
    async uploadMedia({ file, folderId, onProgress, signal }) {
        const formData = new FormData();
        formData.append('file', file);

        if (folderId && folderId !== 'all') {
            formData.append('folderId', folderId);
        }

        const { data } = await api.post('/media/upload', formData, {
            timeout: 0,
            signal,
            onUploadProgress: (event) => {
                if (!event.total || !onProgress) return;
                const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
                onProgress(pct);
            },
        });

        return data;
    },

    async getMedia({ page = 1, limit = 12, search = '', type = 'all', sort = 'newest', folderId } = {}) {
        const params = { page, limit, type, sort };

        if (search && search.trim()) {
            params.search = search.trim();
        }

        if (folderId && folderId !== 'all') {
            params.folderId = folderId;
        }

        const { data } = await api.get('/media', { params });
        return data;
    },

    async getMediaById(mediaId) {
        const { data } = await api.get(`/media/${mediaId}`);
        return data;
    },

    async moveMedia(mediaId, folderId) {
        const { data } = await api.patch(`/media/${mediaId}/folder`, {
            folderId: folderId || null,
        });
        return data;
    },

    async deleteMedia(mediaId) {
        const { data } = await api.delete(`/media/${mediaId}`);
        return data;
    },
};
