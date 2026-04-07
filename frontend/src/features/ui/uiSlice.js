import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    authModal: {
        isOpen: false,
        mode: 'login', // 'login' or 'register'
    },
    onboardingModal: {
        isOpen: false,
        step: 1, // 1: Role, 2: Team, 3: Looking, 4: Welcome
    },
};

export const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        openAuthModal: (state, action) => {
            state.authModal.isOpen = true;
            state.authModal.mode = action.payload || 'login';
        },
        closeAuthModal: (state) => {
            state.authModal.isOpen = false;
        },
        setAuthModalMode: (state, action) => {
            state.authModal.mode = action.payload;
        },
        openOnboardingModal: (state) => {
            state.onboardingModal.isOpen = true;
            state.onboardingModal.step = 1;
        },
        closeOnboardingModal: (state) => {
            state.onboardingModal.isOpen = false;
        },
        setOnboardingStep: (state, action) => {
            state.onboardingModal.step = action.payload;
        },
    },
});

export const { openAuthModal, closeAuthModal, setAuthModalMode, openOnboardingModal, closeOnboardingModal, setOnboardingStep } = uiSlice.actions;
export default uiSlice.reducer;
