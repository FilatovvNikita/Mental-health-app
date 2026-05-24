import React, { useState } from 'react';
import axios from 'axios';

function Auth({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    
    const endpoint = isLogin ? 'login' : 'register';
    const payload = isLogin ? { email, password } : { username, email, password };

    try {
      const response = await axios.post(`http://localhost:5000/api/${endpoint}`, payload);
      
      if (isLogin) {

        onLoginSuccess(response.data.user);
      } else {
        setMessage('Реєстрація успішна! Тепер увійдіть.');
        setIsLogin(true);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Сталася помилка');
    }
  };

  return (
    <div className="container">
      <h2>{isLogin ? 'Вхід у додаток' : 'Реєстрація'}</h2>
      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <div className="form-group">
            <label>Ім'я користувача</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>
        )}
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Пароль</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button type="submit">{isLogin ? 'Увійти' : 'Зареєструватися'}</button>
      </form>
      
      <p className="toggle-link" onClick={() => setIsLogin(!isLogin)}>
        {isLogin ? 'Немає акаунту? Зареєструйся' : 'Вже є акаунт? Увійди'}
      </p>
      
      {message && <p style={{ textAlign: 'center', color: 'red', marginTop: '10px' }}>{message}</p>}
    </div>
  );
}

export default Auth;