import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import proposalService from './proposalService';

const initialState = {
    proposals: [],
    currentProposal: null,
    uploadedFile: null,
    isError: false,
    isSuccess: false,
    isLoading: false,
    isUploading: false,
    message: '',
};

export const submitProposal = createAsyncThunk('proposals/submit', async (proposalData, thunkAPI) => {
    try {
        return await proposalService.submitProposal(proposalData);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const fetchMyProposalForJob = createAsyncThunk('proposals/fetchSpecific', async (jobId, thunkAPI) => {
    try {
        return await proposalService.getMyProposalForJob(jobId);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const fetchJobProposals = createAsyncThunk('proposals/fetchForJob', async (jobId, thunkAPI) => {
    try {
        return await proposalService.getProposalsForJob(jobId);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const fetchMyProposals = createAsyncThunk('proposals/fetchMy', async (_, thunkAPI) => {
    try {
        return await proposalService.getMyProposals();
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const acceptProposal = createAsyncThunk('proposals/accept', async (id, thunkAPI) => {
    try {
        return await proposalService.acceptProposal(id);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const rejectProposal = createAsyncThunk('proposals/reject', async (id, thunkAPI) => {
    try {
        return await proposalService.rejectProposal(id);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const directHire = createAsyncThunk('proposals/directHire', async (hireData, thunkAPI) => {
    try {
        return await proposalService.directHire(hireData);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const cancelHire = createAsyncThunk('proposals/cancelHire', async (cancelData, thunkAPI) => {
    try {
        return await proposalService.cancelHire(cancelData);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const uploadFile = createAsyncThunk('proposals/uploadFile', async (file, thunkAPI) => {
    try {
        return await proposalService.uploadFile(file);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const deleteUploadedFile = createAsyncThunk('proposals/deleteFile', async (fileUrl, thunkAPI) => {
    try {
        await proposalService.deleteFile(fileUrl);
        return null;
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const deleteProposal = createAsyncThunk('proposals/delete', async (id, thunkAPI) => {
    try {
        await proposalService.deleteProposal(id);
        return id;
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const withdrawProposal = createAsyncThunk('proposals/withdraw', async (id, thunkAPI) => {
    try {
        return await proposalService.withdrawProposal(id);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const proposalSlice = createSlice({
    name: 'proposals',
    initialState,
    reducers: {
        reset: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.isUploading = false;
            state.uploadedFile = null;
            state.currentProposal = null;
            state.message = '';
        },
        clearUploadedFile: (state) => {
            state.uploadedFile = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(submitProposal.pending, (state) => { state.isLoading = true; })
            .addCase(submitProposal.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                const index = state.proposals.findIndex(p => p.id === action.payload.id);
                if (index !== -1) {
                    state.proposals[index] = action.payload;
                } else {
                    state.proposals.push(action.payload);
                }
            })
            .addCase(submitProposal.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(fetchJobProposals.pending, (state) => { state.isLoading = true; })
            .addCase(fetchJobProposals.fulfilled, (state, action) => {
                state.isLoading = false;
                state.proposals = action.payload;
            })
            .addCase(fetchJobProposals.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(fetchMyProposals.pending, (state) => { state.isLoading = true; })
            .addCase(fetchMyProposals.fulfilled, (state, action) => {
                state.isLoading = false;
                state.proposals = action.payload;
            })
            .addCase(fetchMyProposals.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(acceptProposal.fulfilled, (state, action) => {
                state.proposals = state.proposals.map(p =>
                    p.id === action.payload.id ? action.payload : p
                );
            })
            .addCase(rejectProposal.fulfilled, (state, action) => {
                state.proposals = state.proposals.map(p =>
                    p.id === action.payload.id ? action.payload : p
                );
            })
            .addCase(directHire.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(directHire.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                const index = state.proposals.findIndex(p => p.id === action.payload.id);
                if (index !== -1) {
                    state.proposals[index] = action.payload;
                } else {
                    state.proposals.push(action.payload);
                }
            })
            .addCase(directHire.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(cancelHire.pending, (state) => {
                state.isLoading = true;
                state.isSuccess = false;
                state.isError = false;
            })
            .addCase(cancelHire.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                const index = state.proposals.findIndex(p => p.id === action.payload.id);
                if (index !== -1) {
                    state.proposals[index] = action.payload;
                } else {
                    state.proposals.push(action.payload);
                }
            })
            .addCase(cancelHire.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(uploadFile.pending, (state) => { state.isUploading = true; })
            .addCase(uploadFile.fulfilled, (state, action) => {
                state.isUploading = false;
                state.uploadedFile = action.payload;
            })
            .addCase(uploadFile.rejected, (state, action) => {
                state.isUploading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(deleteUploadedFile.fulfilled, (state) => {
                state.uploadedFile = null;
            })
            .addCase(withdrawProposal.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(withdrawProposal.fulfilled, (state, action) => {
                state.isLoading = false;
                state.proposals = state.proposals.map(p =>
                    p.id === action.payload.id ? action.payload : p
                );
            })
            .addCase(withdrawProposal.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(deleteProposal.fulfilled, (state, action) => {
                state.proposals = state.proposals.filter(p => p.id !== action.payload);
            })
            .addCase(fetchMyProposalForJob.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(fetchMyProposalForJob.fulfilled, (state, action) => {
                state.isLoading = false;
                state.currentProposal = action.payload;
            })
            .addCase(fetchMyProposalForJob.rejected, (state, action) => {
                state.isLoading = false;
                // We don't set isError: true here because not having a proposal for a job is a normal state
            });
    },
});

export const { reset, clearUploadedFile } = proposalSlice.actions;
export default proposalSlice.reducer;
