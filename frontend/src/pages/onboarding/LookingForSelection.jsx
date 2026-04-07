import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Target, Sparkles, Search, Rocket } from 'lucide-react';
import './LookingForSelection.css';

const LookingForSelection = () => {
    const navigate = useNavigate();
    const [selectedGoal, setSelectedGoal] = useState('');

    const goals = [
        { id: 'project', label: 'To start a new project', icon: <Rocket size={24} />, description: 'I have a clear idea and need talent to build it.' },
        { id: 'service', label: 'A specific service', icon: <Search size={24} />, description: 'I need a one-time service like a logo or article.' },
        { id: 'exploring', label: 'Just exploring', icon: <Sparkles size={24} />, description: 'I want to see what freelancers can do for me.' }
    ];

    const handleSelect = (id) => {
        setSelectedGoal(id);
    };

    const handleNext = () => {
        navigate('/onboarding/welcome');
    };

    return (
        <div className="onboarding-page">
            <div className="onboarding-container">
                <button className="back-button" onClick={() => navigate(-1)}>
                    <ArrowLeft size={20} /> Back
                </button>

                <div className="onboarding-header">
                    <div className="icon-circle">
                        <Target size={32} className="text-primary" />
                    </div>
                    <h1>What are you looking for today?</h1>
                    <p>Help us personalize your dashboard with the most relevant content.</p>
                </div>

                <div className="goals-grid">
                    {goals.map((goal) => (
                        <div
                            key={goal.id}
                            className={`goal-card ${selectedGoal === goal.id ? 'selected' : ''}`}
                            onClick={() => handleSelect(goal.id)}
                        >
                            <div className="goal-icon">
                                {goal.icon}
                            </div>
                            <div className="goal-info">
                                <h3>{goal.label}</h3>
                                <p>{goal.description}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="onboarding-footer">
                    <button className="skip-link" onClick={handleNext}>Skip</button>
                    <button
                        className={`continue-button ${!selectedGoal ? 'disabled' : ''}`}
                        onClick={handleNext}
                        disabled={!selectedGoal}
                    >
                        Continue
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LookingForSelection;
