import React, { useState } from 'react';
import './App.css';
import Auth from './Auth';
import MoodTracker from './MoodTracker';
import Analytics from './Analytics';
import Relax from './Relax'; // Імпортуємо новий компонент

function App() {
  const [user, setUser] = useState(null); 
  const [activeTab, setActiveTab] = useState('tracker'); // 'tracker', 'analytics', 'relax'

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab('tracker');
  };

  return (
    <div>
      {!user ? (
        <Auth onLoginSuccess={handleLoginSuccess} />
      ) : (
        <div>
          {/* Навігаційна панель з трьома вкладками */}
          <div className="container" style={{ marginBottom: '-30px', padding: '15px 30px', maxWidth: '550px' }}>
            <div className="nav-tabs" style={{ gap: '10px' }}>
              <button 
                className={`nav-btn ${activeTab === 'tracker' ? 'active' : ''}`} 
                onClick={() => setActiveTab('tracker')}
              >
                📝 Трекер
              </button>
              <button 
                className={`nav-btn ${activeTab === 'analytics' ? 'active' : ''}`} 
                onClick={() => setActiveTab('analytics')}
              >
                📊 Аналітика
              </button>
              <button 
                className={`nav-btn ${activeTab === 'relax' ? 'active' : ''}`} 
                onClick={() => setActiveTab('relax')}
              >
                🌿 Релакс
              </button>
            </div>
          </div>

          {/* Контент залежно від вкладки */}
          {activeTab === 'tracker' && <MoodTracker user={user} onLogout={handleLogout} />}
          {activeTab === 'analytics' && <Analytics user={user} />}
          {activeTab === 'relax' && <Relax />}
        </div>
      )}
    </div>
  );
}

export default App;