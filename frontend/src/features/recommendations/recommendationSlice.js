import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import recommendationService from './recommendationService';

const initialState = {
    recommendations: [],
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

export const createRecommendation = createAsyncThunk(
    'recommendations/create',
    async (recommendationData, thunkAPI) => {
        try {
            return await recommendationService.createRecommendation(recommendationData);
        } catch (error) {
            const message = (error.response && error.response.data && (error.response.data.error || error.response.data.message)) || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getRecommendations = createAsyncThunk(
    'recommendations/getAll',
    async (_, thunkAPI) => {
        try {
            return await recommendationService.getRecommendations();
        } catch (error) {
            const message = (error.response && error.response.data && (error.response.data.error || error.response.data.message)) || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const updateRecommendation = createAsyncThunk(
    'recommendations/update',
    async ({ id, recommendationData }, thunkAPI) => {
        try {
            return await recommendationService.updateRecommendation(id, recommendationData);
        } catch (error) {
            const message = (error.response && error.response.data && (error.response.data.error || error.response.data.message)) || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const deleteRecommendation = createAsyncThunk(
    'recommendations/delete',
    async (id, thunkAPI) => {
        try {
            return await recommendationService.deleteRecommendation(id);
        } catch (error) {
            const message = (error.response && error.response.data && (error.response.data.error || error.response.data.message)) || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const recommendationSlice = createSlice({
    name: 'recommendations',
    initialState,
    reducers: {
        reset: (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(createRecommendation.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createRecommendation.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.recommendations.push(action.payload);
            })
            .addCase(createRecommendation.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getRecommendations.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getRecommendations.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.recommendations = action.payload;
            })
            .addCase(getRecommendations.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(updateRecommendation.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(updateRecommendation.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.recommendations = state.recommendations.map((rec) =>
                    rec.id === action.payload.id ? action.payload : rec
                );
            })
            .addCase(updateRecommendation.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(deleteRecommendation.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(deleteRecommendation.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.recommendations = state.recommendations.filter(
                    (rec) => rec.id !== action.meta.arg
                );
            })
            .addCase(deleteRecommendation.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { reset } = recommendationSlice.actions;
export default recommendationSlice.reducer;
