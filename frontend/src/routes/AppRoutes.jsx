import { Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';
import RoleRoute from '../components/common/RoleRoute';

import Home from '../pages/public/Home';
import Login from '../pages/public/Login';
import Register from '../pages/public/Register';
import ClientDashboard from '../pages/client/ClientDashboard';
import FreelancerList from '../pages/client/FreelancerList';
import JobProposals from '../pages/client/JobProposals';
import ClientViewProposal from '../pages/client/ClientViewProposal';
import FreelancerDashboard from '../pages/freelancer/FreelancerDashboard';
import SubmitProposal from '../pages/freelancer/SubmitProposal';
import FreelancerProposals from '../pages/freelancer/FreelancerProposals';
import ViewProposal from '../pages/freelancer/ViewProposal';
import AdminDashboard from '../pages/admin/AdminDashboard';

import PostJob from '../pages/client/PostJob';
import BrowseJobs from '../pages/public/BrowseJobs';
import JobRecommendations from '../pages/client/JobRecommendations';
import PredictionDashboard from '../pages/client/PredictionDashboard';
import ReviewPage from '../pages/shared/ReviewPage';
import AccountSettings from '../pages/shared/AccountSettings';
import ServiceDetail from '../pages/public/ServiceDetail';
import WorkBridgePro from '../pages/public/WorkBridgePro';
import RoleSelection from '../pages/onboarding/RoleSelection';
import TeamSizeSelection from '../pages/onboarding/TeamSizeSelection';
import LookingForSelection from '../pages/onboarding/LookingForSelection';
import WelcomeOnboarding from '../pages/onboarding/WelcomeOnboarding';

import FreelancerContracts from '../pages/freelancer/FreelancerContracts';
import ManageContract from '../pages/shared/ManageContract';

// Temporary placeholder pages for remaining routes
const NotFound = () => <div className="text-center mt-20"><h2 className="text-2xl text-danger">404 - Not Found</h2></div>;

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<MainLayout />}>
                {/* Public Routes */}
                <Route index element={<Home />} />
                <Route path="login" element={<Login />} />
                <Route path="register" element={<Register />} />
                <Route path="jobs" element={<BrowseJobs />} />
                <Route path="freelancers" element={<FreelancerList />} />
                <Route path="reviews/user/:revieweeId" element={<ReviewPage />} />
                <Route path="categories/:serviceId" element={<ServiceDetail />} />
                <Route path="workbridge-pro" element={<WorkBridgePro />} />

                <Route path="role-selection" element={<RoleSelection />} />
                <Route path="onboarding/team-size" element={<TeamSizeSelection />} />
                <Route path="onboarding/looking-for" element={<LookingForSelection />} />
                <Route path="onboarding/welcome" element={<WelcomeOnboarding />} />

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>

                    {/* Client Routes */}
                    <Route element={<RoleRoute allowedRoles={['ROLE_CLIENT']} />}>
                        <Route path="client/dashboard" element={<ClientDashboard />} />
                        <Route path="client/post-job" element={<PostJob />} />
                        <Route path="client/job/:id/proposals" element={<JobProposals />} />
                        <Route path="client/proposal/:id" element={<ClientViewProposal />} />
                        <Route path="client/job/:id/recommendations" element={<JobRecommendations />} />
                        <Route path="client/contract/:id/predictions" element={<PredictionDashboard />} />
                        <Route path="client/contracts" element={<FreelancerContracts />} /> {/* Shared view for now */}
                        <Route path="client/contract/:id" element={<ManageContract />} />
                    </Route>

                    {/* Freelancer Routes */}
                    <Route element={<RoleRoute allowedRoles={['ROLE_FREELANCER']} />}>
                        <Route path="freelancer/dashboard" element={<FreelancerDashboard />} />
                        <Route path="freelancer/proposals" element={<FreelancerProposals />} />
                        <Route path="freelancer/contracts" element={<FreelancerContracts />} />
                        <Route path="freelancer/contract/:id" element={<ManageContract />} />
                        <Route path="freelancer/proposal/:id" element={<ViewProposal />} />
                        <Route path="freelancer/job/:id/apply" element={<SubmitProposal />} />
                    </Route>

                    {/* Admin Routes */}
                    <Route element={<RoleRoute allowedRoles={['ROLE_ADMIN']} />}>
                        <Route path="admin/dashboard" element={<AdminDashboard />} />
                    </Route>

                    {/* Shared Protected Routes */}
                    <Route path="contract/:id" element={<ManageContract />} />
                    <Route path="account/settings" element={<AccountSettings />} />

                </Route>

                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    );
};

export default AppRoutes;
