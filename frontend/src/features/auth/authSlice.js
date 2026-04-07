import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authService from './authService';

const user = JSON.parse(localStorage.getItem('user'));

const initialState = {
    user: user ? user : null,
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

export const login = createAsyncThunk('auth/login', async (user, thunkAPI) => {
    try {
        return await authService.login(user);
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const register = createAsyncThunk('auth/register', async (user, thunkAPI) => {
    try {
        return await authService.register(user);
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const verifyEmail = createAsyncThunk('auth/verifyEmail', async ({ username, code }, thunkAPI) => {
    try {
        return await authService.verifyEmail({ username, code });
    } catch (error) {
        const message = (error.response && error.response.data && (error.response.data.error || error.response.data.message)) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const resendCode = createAsyncThunk('auth/resendCode', async (username, thunkAPI) => {
    try {
        return await authService.resendEmailCode(username);
    } catch (error) {
        const message = (error.response && error.response.data && (error.response.data.error || error.response.data.message)) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});


export const verifyLoginOtp = createAsyncThunk('auth/verifyLoginOtp', async ({ username, code }, thunkAPI) => {
    try {
        return await authService.verifyLoginOtp({ username, code });
    } catch (error) {
        const message = (error.response && error.response.data && (error.response.data.error || error.response.data.message)) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const updateRole = createAsyncThunk('auth/updateRole', async ({ username, role }, thunkAPI) => {
    try {
        return await authService.updateRole({ username, role });
    } catch (error) {
        const message = (error.response && error.response.data && (error.response.data.error || error.response.data.message)) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const logout = createAsyncThunk('auth/logout', async () => {
    await authService.logout();
});

export const updateProfile = createAsyncThunk('auth/updateProfile', async ({ type, data }, thunkAPI) => {
    try {
        let response;
        if (type === 'email') response = await authService.updateEmail(data);
        else if (type === 'username') response = await authService.updateUsername(data);
        else if (type === 'notifications') response = await authService.updateNotifications(data);
        else if (type === 'password') response = await authService.updatePassword(data);
        else if (type === 'avatar') response = await authService.updateAvatar(data);
        return response;
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const switchRoleAction = createAsyncThunk('auth/switchRole', async (_, thunkAPI) => {
    try {
        return await authService.switchRole();
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const deleteAccountAction = createAsyncThunk('auth/deleteAccount', async (_, thunkAPI) => {
    try {
        return await authService.deleteAccount();
    } catch (error) {
        const message = (error.response && error.response.data && error.response.data.error) || error.message || error.toString();
        return thunkAPI.rejectWithValue(message);
    }
});

export const authSlice = createSlice({
    name: 'auth',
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
            .addCase(login.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.user = action.payload;
            })
            .addCase(login.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.user = null;
            })
            .addCase(register.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(register.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.user = action.payload;
            })
            .addCase(register.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
                state.user = null;
            })
            .addCase(verifyEmail.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(verifyEmail.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.user = action.payload;
            })
            .addCase(verifyEmail.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(resendCode.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(resendCode.fulfilled, (state) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.message = 'Verification code resent!';
            })
            .addCase(resendCode.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(verifyLoginOtp.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(verifyLoginOtp.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.user = action.payload;
            })
            .addCase(verifyLoginOtp.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(updateRole.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(updateRole.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.user = action.payload;
            })
            .addCase(updateRole.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(switchRoleAction.pending, (state) => { state.isLoading = true; })
            .addCase(switchRoleAction.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.user = action.payload;
            })
            .addCase(switchRoleAction.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(updateProfile.pending, (state) => { state.isLoading = true; })
            .addCase(updateProfile.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.user = { ...state.user, ...action.payload };
                localStorage.setItem('user', JSON.stringify(state.user));
            })
            .addCase(updateProfile.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(deleteAccountAction.fulfilled, (state) => {
                state.user = null;
                state.isSuccess = true;
            })
            .addCase(logout.fulfilled, (state) => {
                state.user = null;
            });

    },
});

export const { reset } = authSlice.actions;
export default authSlice.reducer;
