import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import contractService from './contractService';

const initialState = {
    contracts: [],
    isLoading: false,
    isError: false,
    isSuccess: false,
    message: '',
};

export const fetchFreelancerContracts = createAsyncThunk('contracts/fetchFreelancer', async (_, thunkAPI) => {
    try {
        return await contractService.getFreelancerContracts();
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const fetchClientContracts = createAsyncThunk('contracts/fetchClient', async (_, thunkAPI) => {
    try {
        return await contractService.getClientContracts();
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const updateContractStatus = createAsyncThunk('contracts/updateStatus', async ({ id, status }, thunkAPI) => {
    try {
        return await contractService.updateContractStatus(id, status);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const createDirectContract = createAsyncThunk('contracts/createDirect', async (contractData, thunkAPI) => {
    try {
        return await contractService.createDirectContract(contractData);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const addSituationUpdate = createAsyncThunk('contracts/addSituationUpdate', async ({ id, status, message }, thunkAPI) => {
    try {
        return await contractService.addSituationUpdate(id, status, message);
    } catch (error) {
        const message = (error.response?.data?.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const contractSlice = createSlice({
    name: 'contracts',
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
            .addCase(fetchFreelancerContracts.pending, (state) => { state.isLoading = true; })
            .addCase(fetchFreelancerContracts.fulfilled, (state, action) => {
                state.isLoading = false;
                state.contracts = action.payload;
            })
            .addCase(fetchFreelancerContracts.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(fetchClientContracts.pending, (state) => { state.isLoading = true; })
            .addCase(fetchClientContracts.fulfilled, (state, action) => {
                state.isLoading = false;
                state.contracts = action.payload;
            })
            .addCase(fetchClientContracts.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(updateContractStatus.pending, (state) => { state.isLoading = true; })
            .addCase(updateContractStatus.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.contracts = state.contracts.map(c => c.id === action.payload.id ? action.payload : c);
            })
            .addCase(updateContractStatus.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(createDirectContract.pending, (state) => { state.isLoading = true; })
            .addCase(createDirectContract.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.contracts.unshift(action.payload);
            })
            .addCase(createDirectContract.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(addSituationUpdate.pending, (state) => { state.isLoading = true; })
            .addCase(addSituationUpdate.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.contracts = state.contracts.map(c => c.id === action.payload.id ? action.payload : c);
            })
            .addCase(addSituationUpdate.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { reset } = contractSlice.actions;
export default contractSlice.reducer;
