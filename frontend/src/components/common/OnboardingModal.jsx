import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X, CheckCircle2, ArrowLeft, Check } from 'lucide-react';
import { closeOnboardingModal, setOnboardingStep } from '../../features/ui/uiSlice';
import { updateRole } from '../../features/auth/authSlice';
import authHero from '../../assets/auth-hero.png';
import onboardingWelcomeImg from '../../assets/onboarding-welcome.png';
import './OnboardingModal.css';
import { useNavigate } from 'react-router-dom';

const OnboardingModal = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isOpen, step } = useSelector((state) => state.ui.onboardingModal);
    const { user } = useSelector((state) => state.auth);
    const [selectedRole, setSelectedRole] = useState(user?.role || 'ROLE_CLIENT');

    if (!isOpen) return null;

    const handleNext = () => {
        if (step < 4) {
            dispatch(setOnboardingStep(step + 1));
        } else {
            handleComplete();
        }
    };

    const handleBack = () => {
        if (step > 1) {
            dispatch(setOnboardingStep(step - 1));
        }
    };

    const handleRoleSelect = (role) => {
        setSelectedRole(role);
        if (user?.username) {
            dispatch(updateRole({ username: user.username, role }));
        }
        handleNext();
    };

    const handleComplete = () => {
        dispatch(closeOnboardingModal());
        if (selectedRole === 'ROLE_CLIENT') {
            navigate('/client/dashboard');
        } else if (selectedRole === 'ROLE_FREELANCER') {
            navigate('/freelancer/dashboard');
        } else {
            // Fallback to home if something goes wrong
            navigate('/');
        }
    };

    const handleClose = () => {
        dispatch(closeOnboardingModal());
        navigate('/');
    };

    const RoleSelectionStep = () => {
        return (
            <div className="onboarding-step-content">
                <h1>{user?.username || 'User'}, what brings you to Workbridge?</h1>
                <p>We'll tailor your experience to fit your needs.</p>
                <div className="role-options-grid" style={{ gridTemplateColumns: '1fr', gap: '1rem' }}>
                    <div
                        className={`role-card ${selectedRole === 'ROLE_CLIENT' ? 'selected' : ''}`}
                        style={{ minHeight: 'auto', padding: '1.25rem' }}
                        onClick={() => handleRoleSelect('ROLE_CLIENT')}
                    >
                        <h3>I am a client</h3>
                        <p>I want to order freelance services.</p>
                    </div>
                    <div
                        className={`role-card ${selectedRole === 'ROLE_FREELANCER' ? 'selected' : ''}`}
                        style={{ minHeight: 'auto', padding: '1.25rem' }}
                        onClick={() => handleRoleSelect('ROLE_FREELANCER')}
                    >
                        <h3>I'm a freelancer</h3>
                        <p>I'm looking to offer my services.</p>
                    </div>
                </div>
            </div>
        );
    };

    const TeamSizeStep = () => (
        <div className="onboarding-step-content">
            <h1>How many people work in your team?</h1>
            <p>This helps us recommend the right tools.</p>
            <div className="teamsize-options-grid" style={{ gridTemplateColumns: '1fr', gap: '0.75rem', maxHeight: '300px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                {['Just me', '2 - 10', '11 - 50', '51 - 500', '500+'].map((size) => (
                    <div key={size} className="teamsize-card" style={{ padding: '1rem' }} onClick={() => handleNext()}>
                        <span>{size}</span>
                    </div>
                ))}
            </div>
            <div className="flex justify-between mt-4">
                <button className="back-link" onClick={handleBack}><ArrowLeft size={18} /> Back</button>
                <button className="skip-button active" onClick={handleNext}>Skip</button>
            </div>
        </div>
    );

    const LookingForStep = () => (
        <div className="onboarding-step-content">
            <h1>What are you looking for today?</h1>
            <p>Tell us your primary goal.</p>
            <div className="looking-options-grid" style={{ gridTemplateColumns: '1fr', gap: '0.75rem' }}>
                {['To start a project', 'A specific service', 'Just exploring'].map((opt) => (
                    <div key={opt} className="looking-card" style={{ minHeight: 'auto', padding: '1.25rem' }} onClick={() => handleNext()}>
                        <span>{opt}</span>
                    </div>
                ))}
            </div>
            <div className="flex justify-between mt-4">
                <button className="back-link" onClick={handleBack}><ArrowLeft size={18} /> Back</button>
                <button className="skip-button active" onClick={handleNext}>Skip</button>
            </div>
        </div>
    );

    const WelcomeStep = () => (
        <div className="onboarding-step-content text-center">
            <div style={{ width: '100%', maxWidth: '300px', margin: '0 auto 1.5rem' }}>
                <img src={onboardingWelcomeImg} alt="Welcome" className="w-full h-auto rounded-xl" />
            </div>
            <h1>The beginning of your journey!</h1>
            <p>Welcome to Workbridge, {user?.username}.</p>
            <button className="start-exploring-button w-full" onClick={handleComplete}>Start exploring</button>
        </div>
    );

    return (
        <div className="onboarding-modal-overlay" onClick={handleClose}>
            <div className="onboarding-modal-container" onClick={(e) => e.stopPropagation()}>
                <div className="onboarding-modal-left" style={{ backgroundImage: `linear-gradient(rgba(43, 57, 69, 0.8), rgba(43, 57, 69, 0.8)), url(${authHero})` }}>
                    <h2>Success starts here</h2>
                    <ul>
                        <li><CheckCircle2 className="text-white mt-1" size={20} /> Over 700 categories</li>
                        <li><CheckCircle2 className="text-white mt-1" size={20} /> Quality work done faster</li>
                        <li><CheckCircle2 className="text-white mt-1" size={20} /> Access to talent and businesses across the globe</li>
                    </ul>
                </div>
                <div className="onboarding-modal-right">
                    <button className="onboarding-close-btn" onClick={handleClose}><X size={24} /></button>
                    <div className="onboarding-options-container">
                        {step === 1 && <RoleSelectionStep />}
                        {step === 2 && <TeamSizeStep />}
                        {step === 3 && <LookingForStep />}
                        {step === 4 && <WelcomeStep />}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OnboardingModal;
