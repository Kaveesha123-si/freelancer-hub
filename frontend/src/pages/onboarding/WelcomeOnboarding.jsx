import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate as useNav } from 'react-router-dom';
import onboardingWelcomeImg from '../../assets/onboarding-welcome-premium.png';
import './WelcomeOnboarding.css';

const WelcomeOnboarding = () => {
    const navigate = useNav();
    const { user } = useSelector((state) => state.auth);

    const handleStart = () => {
        if (user?.role === 'ROLE_CLIENT') {
            navigate('/client/dashboard');
        } else {
            navigate('/freelancer/dashboard');
        }
    };

    return (
        <div className="welcome-onboarding-page">
            <div className="welcome-onboarding-container">
                <div className="welcome-image-wrapper">
                    <img src={onboardingWelcomeImg} alt="Welcome to Workbridge" />
                </div>

                <div className="welcome-content">
                    <h1>The beginning of your journey!</h1>
                    <p>Welcome to Workbridge, <span className="user-name">{user?.firstName || user?.username}</span>. We've set up everything for you to start exploring talent and projects.</p>

                    <div className="welcome-features">
                        <div className="feature-item">
                            <div className="feature-dot"></div>
                            <span>Access to 700+ categories</span>
                        </div>
                        <div className="feature-item">
                            <div className="feature-dot"></div>
                            <span>AI-powered talent matching</span>
                        </div>
                        <div className="feature-item">
                            <div className="feature-dot"></div>
                            <span>Secure payments and contracts</span>
                        </div>
                    </div>

                    <button className="start-button" onClick={handleStart}>
                        Start exploring
                    </button>

                    <p className="footer-note">You can always update your preferences in your profile settings later.</p>
                </div>
            </div>
        </div>
    );
};

export default WelcomeOnboarding;
