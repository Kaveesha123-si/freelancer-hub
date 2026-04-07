import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Users } from 'lucide-react';
import './TeamSizeSelection.css';

const TeamSizeSelection = () => {
    const navigate = useNavigate();
    const [selectedSize, setSelectedSize] = useState('');

    const teamSizes = [
        { label: 'Just me', value: '1' },
        { label: '2 - 10 employees', value: '2-10' },
        { label: '11 - 50 employees', value: '11-50' },
        { label: '51 - 200 employees', value: '51-200' },
        { label: '201 - 500 employees', value: '201-500' },
        { label: '501+ employees', value: '501+' }
    ];

    const handleSelect = (value) => {
        setSelectedSize(value);
    };

    const handleNext = () => {
        navigate('/onboarding/looking-for');
    };

    return (
        <div className="onboarding-page">
            <div className="onboarding-container">
                <button className="back-button" onClick={() => navigate(-1)}>
                    <ArrowLeft size={20} /> Back
                </button>

                <div className="onboarding-header">
                    <div className="icon-circle">
                        <Users size={32} className="text-primary" />
                    </div>
                    <h1>How many people work at your company?</h1>
                    <p>This helps us understand your needs and provide the right support.</p>
                </div>

                <div className="options-grid">
                    {teamSizes.map((size) => (
                        <div
                            key={size.value}
                            className={`option-card ${selectedSize === size.value ? 'selected' : ''}`}
                            onClick={() => handleSelect(size.value)}
                        >
                            <span>{size.label}</span>
                        </div>
                    ))}
                </div>

                <div className="onboarding-footer">
                    <button className="skip-link" onClick={handleNext}>Skip for now</button>
                    <button
                        className={`continue-button ${!selectedSize ? 'disabled' : ''}`}
                        onClick={handleNext}
                        disabled={!selectedSize}
                    >
                        Continue
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TeamSizeSelection;
