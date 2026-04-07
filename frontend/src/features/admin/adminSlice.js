import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import adminService from './adminService'

const initialState = {
    users: [],
    freelancers: [],
    clients: [],
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
}

// Get all users
export const getAllUsers = createAsyncThunk(
    'admin/getAllUsers',
    async (_, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user.token
            return await adminService.getAllUsers(token)
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString()
            return thunkAPI.rejectWithValue(message)
        }
    }
)

// Get all freelancers
export const getAllFreelancers = createAsyncThunk(
    'admin/getAllFreelancers',
    async (_, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user.token
            return await adminService.getAllFreelancers(token)
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString()
            return thunkAPI.rejectWithValue(message)
        }
    }
)

// Get all clients
export const getAllClients = createAsyncThunk(
    'admin/getAllClients',
    async (_, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user.token
            return await adminService.getAllClients(token)
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString()
            return thunkAPI.rejectWithValue(message)
        }
    }
)

// Delete user
export const deleteUser = createAsyncThunk(
    'admin/deleteUser',
    async (id, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user.token
            return await adminService.deleteUser(id, token)
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString()
            return thunkAPI.rejectWithValue(message)
        }
    }
)

export const adminSlice = createSlice({
    name: 'admin',
    initialState,
    reducers: {
        reset: (state) => {
            state.isLoading = false
            state.isSuccess = false
            state.isError = false
            state.message = ''
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getAllUsers.pending, (state) => {
                state.isLoading = true
            })
            .addCase(getAllUsers.fulfilled, (state, action) => {
                state.isLoading = false
                state.isSuccess = true
                state.users = action.payload
            })
            .addCase(getAllUsers.rejected, (state, action) => {
                state.isLoading = false
                state.isError = true
                state.message = action.payload
            })
            .addCase(getAllFreelancers.pending, (state) => {
                state.isLoading = true
            })
            .addCase(getAllFreelancers.fulfilled, (state, action) => {
                state.isLoading = false
                state.isSuccess = true
                state.freelancers = action.payload
            })
            .addCase(getAllFreelancers.rejected, (state, action) => {
                state.isLoading = false
                state.isError = true
                state.message = action.payload
            })
            .addCase(getAllClients.pending, (state) => {
                state.isLoading = true
            })
            .addCase(getAllClients.fulfilled, (state, action) => {
                state.isLoading = false
                state.isSuccess = true
                state.clients = action.payload
            })
            .addCase(getAllClients.rejected, (state, action) => {
                state.isLoading = false
                state.isError = true
                state.message = action.payload
            })
            .addCase(deleteUser.pending, (state) => {
                state.isLoading = true
            })
            .addCase(deleteUser.fulfilled, (state, action) => {
                state.isLoading = false
                state.isSuccess = true
                state.users = state.users.filter((user) => user.id !== action.payload.id)
                state.freelancers = state.freelancers.filter((f) => f.id !== action.payload.id)
                state.clients = state.clients.filter((c) => c.id !== action.payload.id)
            })
            .addCase(deleteUser.rejected, (state, action) => {
                state.isLoading = false
                state.isError = true
                state.message = action.payload
            })
    },
})

export const { reset } = adminSlice.actions
export default adminSlice.reducer
