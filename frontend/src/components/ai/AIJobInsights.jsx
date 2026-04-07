import React from 'react';
import { TrendingUp, AlertTriangle, CheckCircle, Info, DollarSign, Lightbulb } from 'lucide-react';

const AIJobInsights = ({ insights, isLoading }) => {
    if (isLoading) {
        return (
            <div className="bg-white/50 backdrop-blur-md border border-border rounded-xl p-8 mb-8 animate-pulse">
                <div className="h-6 w-48 bg-gray-200 rounded mb-6"></div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="h-32 bg-gray-100 rounded"></div>
                    <div className="h-32 bg-gray-100 rounded"></div>
                    <div className="h-32 bg-gray-100 rounded"></div>
                </div>
            </div>
        );
    }

    if (!insights) return null;

    // Defensive decomposition with defaults to prevent runtime crashes (White Screen)
    const {
        successChance = 0,
        riskLevel = 'Medium',
        predictedMinBudget = 0,
        predictedMaxBudget = 0,
        currentBudget = 0,
        budgetGap = 0,
        improvementTips = []
    } = insights || {};

    const getStatusColor = (level) => {
        if (level === 'Low') return 'text-green-600 bg-green-50 border-green-200';
        if (level === 'Medium') return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        return 'text-red-600 bg-red-50 border-red-200';
    };

    const getProgressColor = (chance) => {
        const score = Number(chance) || 0;
        if (score >= 80) return 'bg-green-500';
        if (score >= 60) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    return (
        <div className="bg-white border border-border rounded-xl mb-10 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-600 p-2 rounded-lg text-white">
                        <TrendingUp size={20} />
                    </div>
                    <h3 className="font-bold text-textDark text-lg">AI Strategic Job Insights</h3>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${getStatusColor(riskLevel)}`}>
                    {riskLevel} Risk Level
                </span>
            </div>

            <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* 1. Success Chance */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-end">
                            <span className="text-sm font-bold text-textMuted uppercase tracking-wider">Success Chance</span>
                            <span className="text-3xl font-black text-textDark">{successChance}%</span>
                        </div>
                        <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all duration-1000 ease-out ${getProgressColor(successChance)}`}
                                style={{ width: `${Math.min(100, Math.max(0, Number(successChance) || 0))}%` }}
                            ></div>
                        </div>
                        <p className="text-xs text-textMuted leading-relaxed">
                            Based on your requirements and budget, we predict this job has a <b>{successChance}%</b> chance of attracting top-tier proposals within 48 hours.
                        </p>
                    </div>

                    {/* 2. Budget Analysis */}
                    <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                        <div className="flex items-center gap-2 mb-3 text-blue-700">
                            <DollarSign size={18} />
                            <span className="text-sm font-bold uppercase tracking-wider">Fair Budget Analysis</span>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-xs text-textMuted">Market Suggested Range:</span>
                            <span className="font-bold text-textDark">
                                ${(Number(predictedMinBudget) || 0).toLocaleString()} - ${(Number(predictedMaxBudget) || 0).toLocaleString()}
                            </span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-t border-gray-200 mt-2">
                            <span className="text-xs text-textMuted">Your Current Budget:</span>
                            <span className="font-bold text-textDark">${(Number(currentBudget) || 0).toLocaleString()}</span>
                        </div>
                        {budgetGap > 0 ? (
                            <div className="mt-2 text-[11px] font-bold text-red-600 flex items-center gap-1">
                                <AlertTriangle size={12} />
                                Gap: Your budget is ${(Number(budgetGap) || 0).toLocaleString()} below recommended minimum.
                            </div>
                        ) : (
                            <div className="mt-2 text-[11px] font-bold text-green-600 flex items-center gap-1">
                                <CheckCircle size={12} />
                                Your budget is within or above the recommended market range.
                            </div>
                        )}
                    </div>

                    {/* 3. Improvement Tips */}
                    <div>
                        <div className="flex items-center gap-2 mb-4 text-orange-600">
                            <Lightbulb size={18} />
                            <span className="text-sm font-bold uppercase tracking-wider">Optimization Tips</span>
                        </div>
                        <ul className="space-y-3">
                            {(Array.isArray(improvementTips) ? improvementTips : []).map((tip, index) => (
                                <li key={index} className="flex gap-2 text-xs text-textDark leading-snug">
                                    <div className="min-w-[4px] h-[4px] bg-orange-400 rounded-full mt-1.5 shadow-sm"></div>
                                    {tip}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            <div className="bg-gray-50 p-3 flex justify-center border-t border-border">
                <p className="text-[10px] text-textMuted flex items-center gap-1 italic">
                    <Info size={10} /> Insights are generated by analyzing real-time market data and similar project histories.
                </p>
            </div>
        </div>
    );
};

export default AIJobInsights;
