import React, { useState, useEffect } from 'react';

function Relax() {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState('idle'); // idle, inhale, hold, exhale
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    let interval = null;

    if (isActive) {
      interval = setInterval(() => {
        setSeconds((prevSeconds) => {
          // Логіка перемикання фаз техніки 4-7-8
          if (phase === 'inhale' && prevSeconds >= 4) {
            setPhase('hold');
            return 1;
          }
          if (phase === 'hold' && prevSeconds >= 7) {
            setPhase('exhale');
            return 1;
          }
          if (phase === 'exhale' && prevSeconds >= 8) {
            setPhase('inhale');
            return 1;
          }
          return prevSeconds + 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
      setPhase('idle');
      setSeconds(0);
    }

    return () => clearInterval(interval);
  }, [isActive, phase]);

  const startBreathing = () => {
    setIsActive(true);
    setPhase('inhale');
    setSeconds(1);
  };

  const stopBreathing = () => {
    setIsActive(false);
  };

  // Визначення тексту інструкції
  const getInstruction = () => {
    if (phase === 'inhale') return `Вдих через ніс... ${seconds}`;
    if (phase === 'hold') return `Затримай дихання... ${seconds}`;
    if (phase === 'exhale') return `Повільний видих... ${seconds}`;
    return 'Готовий розпочати?';
  };

  return (
    <div className="container">
      <h2>Релаксація та Самодопомога</h2>
      <p style={{ textAlign: 'center', color: '#64748b' }}>
        Антистрес-практика дихання за методом 4-7-8 для заспокоєння нервової системи.
      </p>

      <div className="breathing-box">
        <div className={`breathing-circle ${phase}`}>
          {phase === 'idle' ? '🧘' : `${seconds}с`}
        </div>
        <div className="instruction-text">{getInstruction()}</div>
      </div>

      {!isActive ? (
        <button onClick={startBreathing} style={{ backgroundColor: '#10b981' }}>Ввімкнути тренажер</button>
      ) : (
        <button onClick={stopBreathing} style={{ backgroundColor: '#ef4444' }}>Зупинити</button>
      )}

      <div style={{ marginTop: '30px', borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
        <h3>Швидкі поради в моменті:</h3>
        <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', fontSize: '14px', marginBottom: '10px' }}>
          💡 <strong>Відчуваєш тривогу?</strong> Спробуй техніку "Заземлення 5-4-3-2-1": знайди очима 5 синіх предметів, торкнися 4 текстур, почуй 3 звуки, відчуй 2 запахи та спробуй 1 смак.
        </div>
        <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', fontSize: '14px' }}>
          🔋 <strong>Бракує енергії?</strong> Випий склянку чистої води, відкрий вікно для свіжого повітря та зроби легку розминку шиї та плечей протягом 2 хвилин.
        </div>
      </div>
    </div>
  );
}

export default Relax;