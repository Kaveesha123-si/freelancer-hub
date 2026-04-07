import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import jobReducer from '../features/jobs/jobSlice';
import proposalReducer from '../features/proposals/proposalSlice';
import notificationReducer from '../features/notifications/notificationSlice';
import contractReducer from '../features/contracts/contractSlice';
import aiReducer from '../features/ai/aiSlice';
import reviewReducer from '../features/reviews/reviewSlice';
import adminReducer from '../features/admin/adminSlice';
import uiReducer from '../features/ui/uiSlice';
import recommendationReducer from '../features/recommendations/recommendationSlice';

import messageReducer from '../features/messages/messageSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        jobs: jobReducer,
        proposals: proposalReducer,
        notifications: notificationReducer,
        contracts: contractReducer,
        ai: aiReducer,
        reviews: reviewReducer,
        admin: adminReducer,
        ui: uiReducer,
        recommendations: recommendationReducer,
        messages: messageReducer,
    },
});
