import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

function Analytics({ user }) {
  const [chartData, setChartData] = useState(null);
  const [insights, setInsights] = useState({ good_factors: [], bad_factors: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Робимо паралельно два запити: для графіка та для тригерів
    const fetchAnalyticsData = async () => {
      try {
        const [chartRes, triggersRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/analytics/${user.id}`),
          axios.get(`http://localhost:5000/api/triggers/${user.id}`)
        ]);

        const rawData = chartRes.data.data;
        
        if (rawData.length > 0) {
          setChartData({
            labels: rawData.map(item => item.date),
            datasets: [
              {
                label: 'Рівень настрою',
                data: rawData.map(item => item.mood),
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 3,
                tension: 0.3,
                pointRadius: 5,
                pointBackgroundColor: '#3b82f6',
              }
            ]
          });
        }

        setInsights(triggersRes.data);
        setLoading(false);
      } catch (err) {
        console.error("Помилка завантаження даних аналітики:", err);
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, [user.id]);

  const options = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      y: { min: 1, max: 5, ticks: { stepSize: 1, font: { size: 12 } } },
      x: { ticks: { font: { size: 11 } } }
    }
  };

  if (loading) return <p style={{ textAlign: 'center' }}>Завантаження аналітики...</p>;

  return (
    <div className="container">
      <h2>Твоя емоційна динаміка</h2>
      <p style={{ textAlign: 'center', color: '#64748b' }}>Аналіз останніх записів настрою</p>

      {!chartData ? (
        <p style={{ textAlign: 'center', marginTop: '30px', color: '#94a3b8' }}>
          Тут поки порожньо. Зроби свій перший запис у трекері!
        </p>
      ) : (
        <div>
          {/* Графік */}
          <div className="chart-container" style={{ padding: '10px' }}>
            <Line data={chartData} options={options} />
          </div>

          {/* Блок персоналізованих інсайтів */}
          <div className="insights-section">
            <h3>Твої тригери та бустери настрою</h3>
            <div className="insights-grid">
              
              {/* Картка позитивних факторів */}
              <div className="insight-card positive">
                <h4>Покращують настрій:</h4>
                {insights.good_factors.length === 0 ? (
                  <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Потрібно більше записів з хорошим настроєм</p>
                ) : (
                  <ul className="insight-list">
                    {insights.good_factors.map((item, index) => (
                      <li key={index}><strong>{item.name}</strong> (зафіксовано {item.count} разів)</li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Картка негативних факторів */}
              <div className="insight-card negative">
                <h4>Пригнічують настрій:</h4>
                {insights.bad_factors.length === 0 ? (
                  <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Потрібно більше записів з важким настроєм</p>
                ) : (
                  <ul className="insight-list">
                    {insights.bad_factors.map((item, index) => (
                      <li key={index}><strong>{item.name}</strong> (зафіксовано {item.count} разів)</li>
                    ))}
                  </ul>
                )}
              </div>

            </div>
          </div>

        </div>
      )}
    </div>
  );
}

export default Analytics;