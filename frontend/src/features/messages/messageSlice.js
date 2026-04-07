import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import messageService from './messageService';

const initialState = {
    messages: [],
    unreadCounts: {}, // { contractId: count }
    isLoading: false,
    isError: false,
    isSuccess: false,
    message: '',
};

export const sendMessage = createAsyncThunk('messages/send', async (messageData, thunkAPI) => {
    try {
        return await messageService.sendMessage(messageData);
    } catch (error) {
        console.error("Send message error:", error);
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const fetchChatHistory = createAsyncThunk('messages/fetchHistory', async (contractId, thunkAPI) => {
    try {
        return await messageService.getChatHistory(contractId);
    } catch (error) {
        console.error("Fetch history error:", error);
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const deleteMessage = createAsyncThunk('messages/delete', async ({ messageId, mode }, thunkAPI) => {
    try {
        await messageService.deleteMessage(messageId, mode);
        return messageId;
    } catch (error) {
        console.error("Delete message error:", error);
        const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const getUnreadCount = createAsyncThunk('messages/unreadCount', async (contractId, thunkAPI) => {
    try {
        const count = await messageService.getUnreadCount(contractId);
        return { contractId, count };
    } catch (error) {
        return thunkAPI.rejectWithValue(error.message);
    }
});

export const markAsRead = createAsyncThunk('messages/markAsRead', async (contractId, thunkAPI) => {
    try {
        await messageService.markAsRead(contractId);
        return contractId;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.message);
    }
});

export const messageSlice = createSlice({
    name: 'messages',
    initialState,
    reducers: {
        reset: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
        },
        addMessageLocal: (state, action) => {
            state.messages.push(action.payload);
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(sendMessage.fulfilled, (state, action) => {
                state.messages.push(action.payload);
            })
            .addCase(fetchChatHistory.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(fetchChatHistory.fulfilled, (state, action) => {
                state.isLoading = false;
                state.messages = action.payload;
            })
            .addCase(fetchChatHistory.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(deleteMessage.fulfilled, (state, action) => {
                state.messages = state.messages.filter(m => m.id !== action.payload);
            })
            .addCase(getUnreadCount.fulfilled, (state, action) => {
                state.unreadCounts[action.payload.contractId] = action.payload.count;
            })
            .addCase(markAsRead.fulfilled, (state, action) => {
                state.unreadCounts[action.payload] = 0;
            });
    },
});

export const { reset, addMessageLocal } = messageSlice.actions;
export default messageSlice.reducer;
