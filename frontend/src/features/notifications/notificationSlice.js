import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import notificationService from './notificationService';

const initialState = {
    notifications: [],
    unreadCount: 0,
    isLoading: false,
    isError: false,
    message: '',
};

export const fetchNotifications = createAsyncThunk('notifications/fetchAll', async (_, thunkAPI) => {
    try {
        const role = thunkAPI.getState().auth.user?.role;
        return await notificationService.getNotifications(role);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const fetchUnreadNotifications = createAsyncThunk('notifications/fetchUnread', async (_, thunkAPI) => {
    try {
        const role = thunkAPI.getState().auth.user?.role;
        return await notificationService.getUnreadNotifications(role);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const markNotificationRead = createAsyncThunk('notifications/markRead', async (id, thunkAPI) => {
    try {
        const role = thunkAPI.getState().auth.user?.role;
        return await notificationService.markAsRead(id, role);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const markAllNotificationsRead = createAsyncThunk('notifications/markAllRead', async (_, thunkAPI) => {
    try {
        const role = thunkAPI.getState().auth.user?.role;
        await notificationService.markAllAsRead(role);
        return true;
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const notificationSlice = createSlice({
    name: 'notifications',
    initialState,
    reducers: {
        reset: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchNotifications.pending, (state) => { state.isLoading = true; })
            .addCase(fetchNotifications.fulfilled, (state, action) => {
                state.isLoading = false;
                state.notifications = action.payload;
                state.unreadCount = action.payload.filter(n => !n.read).length;
            })
            .addCase(fetchNotifications.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(fetchUnreadNotifications.fulfilled, (state, action) => {
                state.unreadCount = action.payload.length;
            })
            .addCase(markNotificationRead.fulfilled, (state, action) => {
                state.notifications = state.notifications.map(n =>
                    n.id === action.payload.id ? { ...n, read: true } : n
                );
                state.unreadCount = Math.max(0, state.unreadCount - 1);
            })
            .addCase(markAllNotificationsRead.fulfilled, (state) => {
                state.notifications = state.notifications.map(n => ({ ...n, read: true }));
                state.unreadCount = 0;
            });
    },
});

export const { reset } = notificationSlice.actions;
export default notificationSlice.reducer;
