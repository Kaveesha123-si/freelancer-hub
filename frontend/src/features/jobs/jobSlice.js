import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import jobService from './jobService';

const initialState = {
    jobs: [],
    currentJob: null,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

export const fetchPublicJobs = createAsyncThunk('jobs/fetchPublic', async (_, thunkAPI) => {
    try {
        return await jobService.getPublicJobs();
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const fetchJobById = createAsyncThunk('jobs/fetchById', async (id, thunkAPI) => {
    try {
        return await jobService.getJobById(id);
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const createJob = createAsyncThunk('jobs/create', async (jobData, thunkAPI) => {
    try {
        return await jobService.createJob(jobData);
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const fetchClientJobs = createAsyncThunk('jobs/fetchClient', async (_, thunkAPI) => {
    try {
        return await jobService.getClientJobs();
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const updateJob = createAsyncThunk('jobs/update', async ({ id, jobData }, thunkAPI) => {
    try {
        return await jobService.updateJob(id, jobData);
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const deleteJob = createAsyncThunk('jobs/delete', async (id, thunkAPI) => {
    try {
        await jobService.deleteJob(id);
        return id;
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const jobSlice = createSlice({
    name: 'jobs',
    initialState,
    reducers: {
        reset: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchPublicJobs.pending, (state) => { state.isLoading = true; })
            .addCase(fetchPublicJobs.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.jobs = action.payload;
            })
            .addCase(fetchPublicJobs.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(fetchJobById.pending, (state) => { state.isLoading = true; })
            .addCase(fetchJobById.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.currentJob = action.payload;
            })
            .addCase(fetchJobById.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(createJob.pending, (state) => { state.isLoading = true; })
            .addCase(createJob.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.jobs.push(action.payload);
            })
            .addCase(createJob.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(fetchClientJobs.pending, (state) => { state.isLoading = true; })
            .addCase(fetchClientJobs.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.jobs = action.payload;
            })
            .addCase(fetchClientJobs.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(updateJob.pending, (state) => { state.isLoading = true; })
            .addCase(updateJob.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.jobs = state.jobs.map(j => j.id === action.payload.id ? action.payload : j);
            })
            .addCase(updateJob.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(deleteJob.pending, (state) => { state.isLoading = true; })
            .addCase(deleteJob.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.jobs = state.jobs.filter(j => j.id !== action.payload);
            })
            .addCase(deleteJob.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { reset } = jobSlice.actions;
export default jobSlice.reducer;
