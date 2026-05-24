import React, { useState, useEffect } from 'react';
import axios from 'axios';

const emojis = [
  { score: 1, char: '😢' },
  { score: 2, char: '😕' },
  { score: 3, char: '😐' },
  { score: 4, char: '🙂' },
  { score: 5, char: '😁' }
];

function MoodTracker({ user, onLogout }) {
  const [selectedMood, setSelectedMood] = useState(null);
  const [activities, setActivities] = useState([]);
  const [selectedActivities, setSelectedActivities] = useState([]);
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');

  // Завантажуємо список активностей з бекенду
  useEffect(() => {
    axios.get('http://localhost:5000/api/activities')
      .then(res => setActivities(res.data.data))
      .catch(err => console.error('Помилка завантаження активностей:', err));
  }, []);

  const handleActivityToggle = (id) => {
    if (selectedActivities.includes(id)) {
      setSelectedActivities(selectedActivities.filter(item => item !== id));
    } else {
      setSelectedActivities([...selectedActivities, id]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMood) {
      setMessage('Будь ласка, оберіть свій настрій!');
      return;
    }

    const payload = {
      user_id: user.id,
      mood_score: selectedMood,
      notes: notes,
      activity_ids: selectedActivities
    };

    try {
      await axios.post('http://localhost:5000/api/mood-logs', payload);
      setMessage('Твій настрій успішно зафіксовано! Дякую, що дбаєш про себе. ✨');
      // Очищення форми
      setSelectedMood(null);
      setSelectedActivities([]);
      setNotes('');
    } catch (error) {
      setMessage('Помилка при збереженні запису.');
    }
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Привіт, <strong>{user.username}</strong>!</span>
        <button onClick={onLogout} style={{ width: 'auto', padding: '5px 10px', background: '#ef4444' }}>Вийти</button>
      </div>
      
      <h2>Як твій настрій сьогодні?</h2>
      
      <div className="emoji-row">
        {emojis.map(e => (
          <button 
            key={e.score} 
            type="button"
            className={`emoji-btn ${selectedMood === e.score ? 'selected' : ''}`}
            onClick={() => setSelectedMood(e.score)}
          >
            {e.char}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <h3>Що вплинуло на твій стан?</h3>
        <div className="activities-grid">
          {activities.map(act => (
            <div key={act.id} className="activity-item" onClick={() => handleActivityToggle(act.id)}>
              <input 
                type="checkbox" 
                checked={selectedActivities.includes(act.id)}
                onChange={() => {}} // Обробляється кліком на весь блок
              />
              <span>{act.name}</span>
            </div>
          ))}
        </div>

        <div className="form-group">
          <label>Нотатки / Думки вголос</label>
          <textarea 
            rows="4" 
            placeholder="Опиши детальніше свої почуття..." 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <button type="submit">Зберегти день</button>
      </form>

      {message && <p style={{ textAlign: 'center', marginTop: '15px', fontWeight: 'bold', color: '#059669' }}>{message}</p>}
    </div>
  );
}

export default MoodTracker;