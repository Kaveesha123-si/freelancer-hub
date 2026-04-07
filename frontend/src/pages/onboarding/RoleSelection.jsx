import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateRole } from '../../features/auth/authSlice';
import { CheckCircle2, ChevronRight, User, Briefcase } from 'lucide-react';
import './RoleSelection.css';

const RoleSelection = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user, isLoading } = useSelector((state) => state.auth);
    const [selectedRole, setSelectedRole] = useState(user?.role || '');

    const handleRoleSelect = (role) => {
        setSelectedRole(role);
    };

    const handleNext = async () => {
        if (!selectedRole) return;

        if (user?.username) {
            await dispatch(updateRole({ username: user.username, role: selectedRole }));
            navigate('/onboarding/team-size');
        }
    };

    return (
        <div className="role-selection-page">
            <div className="role-selection-container">
                <div className="role-selection-header">
                    <h1>Join as a client or freelancer</h1>
                    <p>We'll tailor your experience based on your choice.</p>
                </div>

                <div className="role-cards-grid">
                    <div
                        className={`role-selection-card ${selectedRole === 'ROLE_CLIENT' ? 'selected' : ''}`}
                        onClick={() => handleRoleSelect('ROLE_CLIENT')}
                    >
                        <div className="card-icon-wrapper">
                            <User size={32} />
                        </div>
                        <div className="card-content">
                            <h3>I'm a client, hiring for a project</h3>
                            <p>Discover top talent and get your work done faster with AI-powered matching.</p>
                        </div>
                        <div className="selection-indicator">
                            {selectedRole === 'ROLE_CLIENT' && <CheckCircle2 size={24} className="text-primary" />}
                        </div>
                    </div>

                    <div
                        className={`role-selection-card ${selectedRole === 'ROLE_FREELANCER' ? 'selected' : ''}`}
                        onClick={() => handleRoleSelect('ROLE_FREELANCER')}
                    >
                        <div className="card-icon-wrapper">
                            <Briefcase size={32} />
                        </div>
                        <div className="card-content">
                            <h3>I'm a freelancer, looking for work</h3>
                            <p>Find projects that match your skills and grow your business with our community.</p>
                        </div>
                        <div className="selection-indicator">
                            {selectedRole === 'ROLE_FREELANCER' && <CheckCircle2 size={24} className="text-primary" />}
                        </div>
                    </div>
                </div>

                <div className="role-selection-footer">
                    <button
                        className={`next-button ${!selectedRole || isLoading ? 'disabled' : ''}`}
                        onClick={handleNext}
                        disabled={!selectedRole || isLoading}
                    >
                        {isLoading ? 'Processing...' : 'Create Account'}
                        <ChevronRight size={20} />
                    </button>
                    <p className="login-link-text">
                        Already have an account? <span onClick={() => navigate('/login')}>Log In</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RoleSelection;
