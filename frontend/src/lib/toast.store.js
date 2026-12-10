import { create } from 'zustand';

let nextId = 1;

export const useToastStore = create((set) => ({
    toasts: [],

    addToast({ type = 'info', title, message, duration = 4000 }) {
        const id = nextId++;
        set((state) => ({
            toasts: [...state.toasts, { id, type, title, message }],
        }));

        if (duration > 0) {
            setTimeout(() => {
                set((state) => ({
                    toasts: state.toasts.filter((t) => t.id !== id),
                }));
            }, duration);
        }

        return id;
    },

    removeToast(id) {
        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
        }));
    },
}));

export const toast = {
    success(message, title = 'Success') {
        return useToastStore.getState().addToast({ type: 'success', title, message });
    },
    error(message, title = 'Error') {
        return useToastStore.getState().addToast({ type: 'error', title, message, duration: 5500 });
    },
    info(message, title = 'Info') {
        return useToastStore.getState().addToast({ type: 'info', title, message });
    },
};
