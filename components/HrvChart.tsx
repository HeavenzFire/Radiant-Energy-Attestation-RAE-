
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { HrvDataPoint } from '../types';

interface HrvChartProps {
  data: HrvDataPoint[];
}

const HrvChart: React.FC<HrvChartProps> = ({ data }) => {
  return (
    <div className="bg-gray-800/50 backdrop-blur-md rounded-lg shadow-2xl p-4 md:p-6 border border-gray-700/50">
      <h3 className="text-lg font-semibold text-gray-300 mb-4 text-center">Simulated Heart Rate Variability (RR Intervals)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={data}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
          <XAxis 
            dataKey="time" 
            stroke="#A0AEC0" 
            label={{ value: 'Time (seconds)', position: 'insideBottom', offset: -5, fill: '#A0AEC0' }}
          />
          <YAxis 
            stroke="#A0AEC0" 
            domain={['dataMin - 0.05', 'dataMax + 0.05']}
            label={{ value: 'RR Interval (s)', angle: -90, position: 'insideLeft', fill: '#A0AEC0' }}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#2D3748', border: '1px solid #4A5568' }} 
            labelStyle={{ color: '#E2E8F0' }}
          />
          <Legend wrapperStyle={{ color: '#E2E8F0' }} />
          <Line type="monotone" dataKey="rr" name="RR Interval" stroke="#2DD4BF" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default HrvChart;
