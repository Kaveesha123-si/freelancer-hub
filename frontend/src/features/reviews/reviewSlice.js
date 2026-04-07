import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import reviewService from './reviewService';

const initialState = {
    reviews: [],
    stats: null,
    isLoading: false,
    isSuccess: false,
    isError: false,
    message: '',
};

export const submitReview = createAsyncThunk(
    'reviews/submit',
    async (reviewData, thunkAPI) => {
        try {
            return await reviewService.submitReview(reviewData);
        } catch (error) {
            const message = error.response?.data?.error || error.response?.data?.message || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getUserReviews = createAsyncThunk(
    'reviews/getUserReviews',
    async ({ revieweeId, sentiment, sort }, thunkAPI) => {
        try {
            return await reviewService.getUserReviews(revieweeId, sentiment, sort);
        } catch (error) {
            const message = error.response?.data?.error || error.response?.data?.message || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const deleteReview = createAsyncThunk(
    'reviews/delete',
    async (id, thunkAPI) => {
        try {
            return await reviewService.deleteReview(id);
        } catch (error) {
            const message = error.response?.data?.error || error.response?.data?.message || error.message || error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const reviewSlice = createSlice({
    name: 'reviews',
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
            .addCase(submitReview.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(submitReview.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.reviews.unshift(action.payload);
            })
            .addCase(submitReview.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getUserReviews.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getUserReviews.fulfilled, (state, action) => {
                state.isLoading = false;
                state.reviews = action.payload.reviews;
                state.stats = action.payload.stats;
            })
            .addCase(getUserReviews.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(deleteReview.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(deleteReview.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                // action.meta.arg is the ID passed to the thunk
                state.reviews = state.reviews.filter(r => (r.id || r._id) !== action.meta.arg);
            })
            .addCase(deleteReview.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { reset } = reviewSlice.actions;
export default reviewSlice.reducer;
