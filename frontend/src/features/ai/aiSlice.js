import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import aiService from './aiService';

const initialState = {
    recommendations: [],
    successPrediction: null,
    budgetPrediction: null,
    isLoading: false,
    isError: false,
    message: '',
};

export const getRecommendations = createAsyncThunk(
    'ai/getRecommendations',
    async (jobId, thunkAPI) => {
        try {
            return await aiService.getRecommendations(jobId);
        } catch (error) {
            const message = error.response?.data?.error || error.response?.data?.message || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const predictSuccess = createAsyncThunk(
    'ai/predictSuccess',
    async (contractId, thunkAPI) => {
        try {
            return await aiService.predictSuccess(contractId);
        } catch (error) {
            const message = error.response?.data?.error || error.response?.data?.message || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const predictBudget = createAsyncThunk(
    'ai/predictBudget',
    async (jobId, thunkAPI) => {
        try {
            return await aiService.predictBudget(jobId);
        } catch (error) {
            const message = error.response?.data?.error || error.response?.data?.message || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getJobInsights = createAsyncThunk(
    'ai/getJobInsights',
    async (jobId, thunkAPI) => {
        try {
            return await aiService.getJobInsights(jobId);
        } catch (error) {
            const message = error.response?.data?.error || error.response?.data?.message || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getFeaturedFreelancers = createAsyncThunk(
    'ai/getFeaturedFreelancers',
    async (_, thunkAPI) => {
        try {
            return await aiService.getFeaturedFreelancers();
        } catch (error) {
            const message = error.response?.data?.error || error.response?.data?.message || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const predictProposal = createAsyncThunk(
    'ai/predictProposal',
    async (proposalId, thunkAPI) => {
        try {
            return await aiService.predictProposal(proposalId);
        } catch (error) {
            const message = error.response?.data?.error || error.response?.data?.message || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const aiSlice = createSlice({
    name: 'ai',
    initialState: {
        ...initialState,
        jobInsights: null,
        isLoadingInsights: false,
    },
    reducers: {
        reset: (state) => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(getRecommendations.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getRecommendations.fulfilled, (state, action) => {
                state.isLoading = false;
                state.recommendations = action.payload.recommendations || [];
            })
            .addCase(getRecommendations.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(predictSuccess.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(predictSuccess.fulfilled, (state, action) => {
                state.isLoading = false;
                state.successPrediction = action.payload;
            })
            .addCase(predictSuccess.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(predictBudget.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(predictBudget.fulfilled, (state, action) => {
                state.isLoading = false;
                state.budgetPrediction = action.payload;
            })
            .addCase(predictBudget.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getJobInsights.pending, (state) => {
                // We keep isLoading false or minimal to not block the whole page
                state.isLoadingInsights = true;
            })
            .addCase(getJobInsights.fulfilled, (state, action) => {
                state.isLoadingInsights = false;
                state.jobInsights = action.payload;
            })
            .addCase(getJobInsights.rejected, (state, action) => {
                state.isLoadingInsights = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getFeaturedFreelancers.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getFeaturedFreelancers.fulfilled, (state, action) => {
                state.isLoading = false;
                state.recommendations = action.payload.recommendations || [];
            })
            .addCase(getFeaturedFreelancers.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(predictProposal.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(predictProposal.fulfilled, (state, action) => {
                state.isLoading = false;
                state.successPrediction = action.payload;
            })
            .addCase(predictProposal.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { reset } = aiSlice.actions;
export default aiSlice.reducer;
