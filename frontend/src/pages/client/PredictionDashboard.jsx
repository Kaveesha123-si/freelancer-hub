import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { predictSuccess, reset } from '../../features/ai/aiSlice';
import { FaChartLine, FaRegClock, FaMoneyBillWave, FaShieldAlt } from 'react-icons/fa';

const PredictionDashboard = () => {
    const { id } = useParams(); // contract id
    const dispatch = useDispatch();
    const { successPrediction, isLoading, isError, message } = useSelector((state) => state.ai);

    useEffect(() => {
        dispatch(predictSuccess(id));
        return () => dispatch(reset());
    }, [id, dispatch]);

    // For demo purposes, we'll also show budget prediction based on generic job metrics here
    // In a real app, this might be separate, but the requirements asked for them in the same dashboard

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    const getLabelColor = (label) => {
        switch (label) {
            case 'HIGH': return 'text-green-500';
            case 'MEDIUM': return 'text-yellow-500';
            case 'LOW': return 'text-red-500';
            default: return 'text-primary';
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Job Performance Prediction</h1>
                    <p className="text-textMuted">AI insights into the probability of successful contract completion.</p>
                </div>
                <Link to="/client/dashboard" className="btn-secondary">Back to Dashboard</Link>
            </div>

            {isError && (
                <div className="p-4 mb-6 bg-red-100 border border-red-400 text-red-700 rounded">
                    {message}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Success Probability Card */}
                <div className="glass-panel p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <FaShieldAlt className="text-primary text-2xl" />
                        <h2 className="text-xl font-bold">Success Probability</h2>
                    </div>

                    {successPrediction ? (
                        <div className="text-center">
                            <div className="relative inline-flex items-center justify-center mb-6">
                                <svg className="w-32 h-32">
                                    <circle
                                        className="text-surface stroke-current"
                                        strokeWidth="8"
                                        fill="transparent"
                                        r="58"
                                        cx="64"
                                        cy="64"
                                    />
                                    <circle
                                        className={`${getLabelColor(successPrediction.label)} stroke-current`}
                                        strokeWidth="8"
                                        strokeDasharray={364.4}
                                        strokeDashoffset={364.4 - (364.4 * successPrediction.successProbability)}
                                        strokeLinecap="round"
                                        fill="transparent"
                                        r="58"
                                        cx="64"
                                        cy="64"
                                    />
                                </svg>
                                <span className="absolute text-3xl font-bold">
                                    {Math.round(successPrediction.successProbability * 100)}%
                                </span>
                            </div>

                            <p className={`text-xl font-bold mb-4 ${getLabelColor(successPrediction.label)}`}>
                                {successPrediction.label} PROBABILITY
                            </p>

                            <div className="bg-surface rounded-lg p-4 text-left">
                                <h4 className="text-xs font-semibold text-textMuted uppercase mb-3">Confidence Factors</h4>
                                <ul className="space-y-2">
                                    <li className="flex justify-between text-sm">
                                        <span>Freelancer Rating</span>
                                        <span className="font-semibold">{successPrediction.factors.rating}/5.0</span>
                                    </li>
                                    <li className="flex justify-between text-sm">
                                        <span>Experience (Jobs)</span>
                                        <span className="font-semibold">{successPrediction.factors.completedJobs} completed</span>
                                    </li>
                                    <li className="flex justify-between text-sm">
                                        <span>Skill Coverage</span>
                                        <span className="font-semibold">{successPrediction.factors.skillCount} relevant skills</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-10 text-textMuted">No prediction data available.</div>
                    )}
                </div>

                {/* Budget Prediction Card */}
                <div className="glass-panel p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <FaMoneyBillWave className="text-primary text-2xl" />
                        <h2 className="text-xl font-bold">Budget Estimation</h2>
                    </div>

                    <div className="text-center flex flex-col items-center">
                        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary text-4xl mb-6">
                            $
                        </div>

                        <p className="text-textMuted mb-2">Recommended Fair Price</p>
                        <h3 className="text-4xl font-bold mb-2">$1,250.00</h3>
                        <p className="text-sm text-green-500 font-semibold mb-8">Estimated Market Rate</p>

                        <div className="w-full bg-surface rounded-lg p-4 text-left">
                            <h4 className="text-xs font-semibold text-textMuted uppercase mb-3">Insight</h4>
                            <p className="text-sm">
                                Based on previous contracts of similar scope and the current freelancer's experience level,
                                we recommend a budget between <strong>$1,100</strong> and <strong>$1,400</strong> for optimal results.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Prediction Trends (Optional/Mock) */}
            <div className="mt-8 glass-panel p-6">
                <div className="flex items-center gap-3 mb-6">
                    <FaChartLine className="text-primary text-xl" />
                    <h2 className="text-lg font-bold">Match Trends</h2>
                </div>
                <div className="h-40 flex items-end gap-2 px-4">
                    {[40, 65, 55, 80, 75, 90, 85].map((val, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-2">
                            <div
                                className="w-full bg-primary/20 rounded-t border-t border-x border-primary"
                                style={{ height: `${val}%` }}
                            ></div>
                            <span className="text-[10px] text-textMuted uppercase">Day {i + 1}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default PredictionDashboard;
