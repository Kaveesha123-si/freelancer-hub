import React from 'react';

const SentimentDonutChart = ({ stats }) => {
    if (!stats) return null;
    const distribution = stats.sentimentDistribution || stats.sentimentPercentages || {};
    const { POSITIVE, NEUTRAL, NEGATIVE } = distribution;
    const total = (POSITIVE || 0) + (NEUTRAL || 0) + (NEGATIVE || 0);

    if (total === 0) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-textMuted text-xs font-bold italic">No data yet</div>
            </div>
        );
    }

    const posPerc = (POSITIVE / total) * 100;
    const neuPerc = (NEUTRAL / total) * 100;
    const negPerc = (NEGATIVE / total) * 100;

    // SVG Donut Logic
    const size = 120;
    const center = size / 2;
    const radius = 45;
    const circumference = 2 * Math.PI * radius;

    const posOffset = circumference * (1 - posPerc / 100);
    const neuOffset = circumference * (1 - (posPerc + neuPerc) / 100);
    // Neg is the remainder

    return (
        <div className="flex flex-col items-center">
            <div className="relative" style={{ width: size, height: size }}>
                <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
                    {/* Background */}
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="transparent"
                        stroke="#f3f4f6"
                        strokeWidth="12"
                    />

                    {/* Negative (Bottom Layer) */}
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="transparent"
                        stroke="#ef4444"
                        strokeWidth="12"
                        strokeDasharray={circumference}
                        strokeDashoffset={0}
                    />

                    {/* Neutral */}
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="transparent"
                        stroke="#f59e0b"
                        strokeWidth="12"
                        strokeDasharray={circumference}
                        strokeDashoffset={neuOffset}
                    />

                    {/* Positive (Top Layer) */}
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="transparent"
                        stroke="#10b981"
                        strokeWidth="12"
                        strokeDasharray={circumference}
                        strokeDashoffset={posOffset}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-black text-textDark leading-none">{Math.round(posPerc)}%</span>
                    <span className="text-[10px] text-textMuted font-bold uppercase tracking-tighter">Positive</span>
                </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 w-full max-w-[200px]">
                <div className="text-center">
                    <div className="w-2 h-2 rounded-full bg-green-500 mx-auto mb-1"></div>
                    <p className="text-[9px] font-black uppercase text-textMuted">Pos</p>
                    <p className="text-xs font-bold">{Math.round(posPerc)}%</p>
                </div>
                <div className="text-center">
                    <div className="w-2 h-2 rounded-full bg-yellow-500 mx-auto mb-1"></div>
                    <p className="text-[9px] font-black uppercase text-textMuted">Neu</p>
                    <p className="text-xs font-bold">{Math.round(neuPerc)}%</p>
                </div>
                <div className="text-center">
                    <div className="w-2 h-2 rounded-full bg-red-500 mx-auto mb-1"></div>
                    <p className="text-[9px] font-black uppercase text-textMuted">Neg</p>
                    <p className="text-xs font-bold">{Math.round(negPerc)}%</p>
                </div>
            </div>
        </div>
    );
};

export default SentimentDonutChart;
