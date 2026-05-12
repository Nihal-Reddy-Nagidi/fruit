import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import './index.css';

const API_BASE = 'https://fruit-opui.vercel.app';

const quotes = [
  "Knowledge is knowing a tomato is a fruit; wisdom is not putting it in a fruit salad.",
  "Life is like a bowl of cherries. Some are sweet and others are pits.",
  "An apple a day keeps the doctor away.",
  "You're the apple of my eye!",
  "Keep your face to the sunshine and you cannot see a shadow. It's what the sunflowers do.",
  "Be a pineapple: Stand tall, wear a crown, and be sweet on the inside.",
  "Mango is the king of fruits, and you are the king of your health!"
];

const FRUIT_ESSAYS = {
  general: {
    title: "The Vitality of Nature's Candy",
    content: "Fruits are nature's most potent medicine. Packed with vitamins and minerals, they play a crucial role in maintaining a healthy lifestyle. From immunity-boosting citrus to heart-healthy bananas, every fruit brings a unique superpower to our table.",
    images: [
      "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=300&q=80",
      "https://images.unsplash.com/photo-1519996529931-28324d5a630e?auto=format&fit=crop&w=300&q=80"
    ]
  },
  banana: {
    title: "The Potassium Powerhouse 🍌",
    content: "Bananas are the ultimate quick-energy snack. Rich in potassium and vitamin B6, they help regulate heart function and maintain blood pressure. They also contain pectin, which supports digestive health and acts as a prebiotic.",
    images: [
      "https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&w=300&q=80",
      "https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=300&q=80"
    ]
  },
  apple: {
    title: "Crisp Health in Every Bite 🍎",
    content: "Apples are incredibly rich in important antioxidants, flavanoids, and dietary fiber. The phytonutrients and antioxidants in apples may help reduce the risk of developing cancer, hypertension, diabetes, and heart disease.",
    images: [
      "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=300&q=80",
      "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=300&q=80"
    ]
  },
  kiwi: {
    title: "The Emerald Immune Booster 🥝",
    content: "Kiwi fruits contain more Vitamin C than oranges! They are also a great source of fiber, vitamin K, and potassium. Their unique enzymes like actinidin help break down proteins and significantly aid in digestion.",
    images: [
      "https://images.unsplash.com/photo-1585059895324-582fc181d830?auto=format&fit=crop&w=300&q=80",
      "https://images.unsplash.com/photo-1618897996318-5a901fa6ca71?auto=format&fit=crop&w=300&q=80"
    ]
  },
  orange: {
    title: "Liquid Sunshine for Immunity 🍊",
    content: "Oranges are legendary for their Vitamin C content, but they also offer fiber and folate. They help protect cells from damage, produce collagen for smooth skin, and make it easier to absorb iron to fight anemia.",
    images: [
      "https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=300&q=80",
      "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=300&q=80"
    ]
  },
  mango: {
    title: "The Golden King of Fruits 🥭",
    content: "Mangoes are a nutritional powerhouse, rich in vitamins A and C. Vitamin A is essential for eye health and a strong immune system. Mangoes also contain over a dozen different types of polyphenols, which act as antioxidants.",
    images: [
      "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=300&q=80",
      "https://images.unsplash.com/photo-1591073113125-e46713c829ed?auto=format&fit=crop&w=300&q=80"
    ]
  }
};

// Nature themed stickers
const STICKER_IMAGES = [
  '🍃', '🌿', '🌱', '🌵', '🌴', '🍀', '🌳', '🌲', '🪴', '🎋', '🍃', '🌿', '🍃'
];

function FloatingSticker({ asset }) {
  const style = useMemo(() => ({
    '--duration': `${25 + Math.random() * 35}s`,
    '--move-x': `${(Math.random() - 0.5) * 800}px`,
    '--move-y': `${(Math.random() - 0.5) * 800}px`,
    '--rotate': `${Math.random() * 720}deg`,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    fontSize: `${3 + Math.random() * 5}rem`,
    opacity: 0.1 + Math.random() * 0.3
  }), []);

  return <span className="floating-sticker" style={style}>{asset}</span>;
}

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast toast-${type}`}>
      {message}
    </div>
  );
}

function App() {
  const [fruits, setFruits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentQuote, setCurrentQuote] = useState(quotes[0]);
  const [newFruit, setNewFruit] = useState({ id: '', name: '', price: '', available: true });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', price: '' });
  const [notification, setNotification] = useState(null);
  const [fallingLeaves, setFallingLeaves] = useState([]);
  const [activeEffects, setActiveEffects] = useState([]);
  const [activeEssay, setActiveEssay] = useState(FRUIT_ESSAYS.general);
  const [userDetails, setUserDetails] = useState({ name: '', email: '', phone: '' });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { role: 'assistant', text: 'Hello! I am the Fruit Sage. Ask me anything about fruits or veggies! 🌿' }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  // Simple routing logic
  const isAdmin = window.location.pathname !== '/viewer';

  useEffect(() => {
    fetchFruits();
    const interval = setInterval(() => {
      setCurrentQuote(quotes[Math.floor(Math.random() * quotes.length)]);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const triggerEffect = (fruitName, x, y) => {
    const name = fruitName.toLowerCase();
    let effects = [];

    // Extract emoji from name or fallback
    const extractEmoji = (str) => {
      const match = str.match(/(\p{Emoji_Presentation}|\p{Emoji}\uFE0F)/u);
      return match ? match[0] : '🍎';
    };
    const rainEmoji = extractEmoji(fruitName);

    // Update dynamic essay for viewers
    if (!isAdmin) {
      if (name.includes('banana')) setActiveEssay(FRUIT_ESSAYS.banana);
      else if (name.includes('apple')) setActiveEssay(FRUIT_ESSAYS.apple);
      else if (name.includes('kiwi')) setActiveEssay(FRUIT_ESSAYS.kiwi);
      else if (name.includes('orange')) setActiveEssay(FRUIT_ESSAYS.orange);
      else if (name.includes('mango')) setActiveEssay(FRUIT_ESSAYS.mango);
      else setActiveEssay(FRUIT_ESSAYS.general);
    }

    // Spawn 40 falling fruits to "fill" the screen
    const rainEffects = Array.from({ length: 45 }).map((_, i) => ({
      id: `rain-${Date.now()}-${i}`,
      type: 'fruit-rain',
      emoji: rainEmoji,
      x: Math.random() * 100, // percentage
      y: -20,
      delay: Math.random() * 1.5,
      duration: 2 + Math.random() * 1
    }));

    // Add Special Effects
    if (name.includes('banana')) {
      effects = [
        ...rainEffects,
        ...[1, 2, 3, 4, 5, 6].map((_, i) => ({
          id: `monkey-${Date.now()}-${i}`,
          type: 'monkey-swarm',
          emoji: '🐒',
          startX: Math.random() > 0.5 ? -100 : window.innerWidth + 100,
          startY: Math.random() * window.innerHeight,
          targetX: x,
          targetY: y,
          delay: i * 0.1
        }))
      ];
    } else if (name.includes('apple')) {
      const edgeTargets = Array.from({ length: 5 }).map(() => ({
        tx: (Math.random() - 0.5) * 2000,
        ty: (Math.random() - 0.5) * 2000
      }));
      effects = [
        ...rainEffects,
        { id: `popup-${Date.now()}`, type: 'doctor-popup', text: 'AN APPLE A DAY THROWS THE DOCTOR AWAY', x, y },
        ...edgeTargets.map((target, i) => ({
          id: `doctor-${Date.now()}-${i}`,
          type: 'doctor-charge',
          emoji: '👨‍⚕️',
          x, y,
          tx: target.tx,
          ty: target.ty
        }))
      ];
    } else if (name.includes('kiwi')) {
      effects = [
        ...rainEffects,
        ...Array.from({ length: 10 }).map((_, i) => {
          const angle = (i / 10) * Math.PI * 2;
          return {
            id: `kiwi-${Date.now()}-${i}`,
            type: 'kiwi-charge',
            emoji: '🥝',
            x, y,
            tx: Math.cos(angle) * 1000,
            ty: Math.sin(angle) * 1000
          };
        })
      ];
    } else if (name.includes('orange')) {
      effects = rainEffects;
    } else if (name.includes('mango')) {
      effects = [
        ...rainEffects,
        { id: `mango-${Date.now()}`, type: 'mango-pour', x, y }
      ];
    } else {
      effects = rainEffects;
    }

    if (effects.length > 0) {
      setActiveEffects(prev => [...prev, ...effects]);
      setTimeout(() => {
        const ids = effects.map(e => e.id);
        setActiveEffects(prev => prev.filter(e => !ids.includes(e.id)));
        
        if (name.includes('banana')) {
          const smoke = { id: `smoke-${Date.now()}`, type: 'smoke', x, y };
          setActiveEffects(prev => [...prev, smoke]);
          setTimeout(() => setActiveEffects(prev => prev.filter(e => e.id !== smoke.id)), 1000);
        }
      }, 5000);
    }
  };

  const handlePageClick = (e) => {
    // Only trigger if not clicking a button, input, or card content
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return;

    const newLeaf = {
      id: Date.now(),
      x: e.clientX,
      y: e.clientY,
      emoji: ['🍃', '🌿', '🍂'][Math.floor(Math.random() * 3)]
    };

    setFallingLeaves(prev => [...prev, newLeaf]);

    // Cleanup after animation
    setTimeout(() => {
      setFallingLeaves(prev => prev.filter(leaf => leaf.id !== newLeaf.id));
    }, 3000);
  };

  const notify = (message, type = 'success') => {
    setNotification({ message, type });
  };

  const fetchFruits = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/fruits`);
      setFruits(response.data);
      setError(null);
    } catch (err) {
      setError('Could not connect to the backend server. Make sure it is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFruit = async (e) => {
    e.preventDefault();
    if (!newFruit.id || !newFruit.name || !newFruit.price) return;

    try {
      const response = await axios.post(`${API_BASE}/fruits`, {
        ...newFruit,
        id: parseInt(newFruit.id),
        price: parseFloat(newFruit.price)
      });
      setFruits([...fruits, response.data]);
      setNewFruit({ id: '', name: '', price: '', available: true });
      notify(`✨ ${newFruit.name} added to the market!`);
    } catch (err) {
      notify(err.response?.data?.detail || 'Error adding fruit', 'error');
    }
  };

  const startEditing = (fruit) => {
    setEditingId(fruit.id);
    setEditForm({ name: fruit.name, price: fruit.price });
  };

  const handleUpdate = async (id) => {
    try {
      const response = await axios.put(`${API_BASE}/fruits/${id}`, {
        id: id,
        name: editForm.name,
        price: parseFloat(editForm.price),
        available: true
      });
      setFruits(fruits.map(f => f.id === id ? response.data : f));
      setEditingId(null);
      notify('🍎 Details updated successfully!');
    } catch (err) {
      notify('Error updating fruit', 'error');
    }
  };

  const handleDeleteFruit = async (id) => {
    if (!window.confirm('Are you sure you want to remove this fruit? 🥺')) return;

    try {
      await axios.delete(`${API_BASE}/fruits/${id}`);
      const deletedFruit = fruits.find(f => f.id === id);
      setFruits(fruits.filter(f => f.id !== id));
      notify(`🗑 ${deletedFruit?.name || 'Item'} removed from market.`, 'warning');
    } catch (err) {
      notify('Error deleting fruit', 'error');
    }
  };

  const stats = useMemo(() => {
    if (fruits.length === 0) return { count: 0, avg: 0, total: 0 };
    const total = fruits.reduce((acc, f) => acc + f.price, 0);
    return {
      count: fruits.length,
      avg: (total / fruits.length).toFixed(2),
      total: total.toFixed(2)
    };
  }, [fruits]);

  const handleUserSubmit = (e) => {
    e.preventDefault();
    if (!userDetails.name || !userDetails.email || !userDetails.phone) return;
    notify(`🌟 Welcome to the Orchard Club, ${userDetails.name}! 🍎`, 'success');
    setUserDetails({ name: '', email: '', phone: '' });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginForm.username === 'BANANAAPPLE' && loginForm.password === 'fruitlover123') {
      setIsAuthenticated(true);
      notify('🔓 Access Granted! Welcome back, Admin.', 'success');
    } else {
      notify('❌ Invalid credentials. Try again!', 'error');
    }
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newUserMsg = { role: 'user', text: chatInput };
    setChatHistory(prev => [...prev, newUserMsg]);
    setIsTyping(true);
    
    // Mock AI Logic
    setTimeout(() => {
      let response = "That's a great question! Fruits and veggies are nature's gift to our health. Each one has a unique superpower!";
      const input = chatInput.toLowerCase();
      
      if (input.includes('apple')) response = "Apples are high in fiber and vitamin C. They help maintain a healthy heart and keep you feeling full! 🍎";
      else if (input.includes('banana')) response = "Bananas are incredible for quick energy and potassium, which supports muscle function and blood pressure. 🍌";
      else if (input.includes('kiwi')) response = "Kiwis actually have more Vitamin C than oranges! They also contain enzymes that aid digestion. 🥝";
      else if (input.includes('mango')) response = "The King of Fruits! Mangoes are packed with Vitamin A and over 20 different vitamins and minerals. 🥭";
      else if (input.includes('carrot')) response = "Carrots are famous for beta-carotene, which is essential for eye health and a glowing complexion! 🥕";
      else if (input.includes('health') || input.includes('benefit')) response = "Eating a rainbow of fruits and veggies ensures you get all the phytonutrients needed for a long, vibrant life.";
      
      setChatHistory(prev => [...prev, { role: 'assistant', text: response }]);
      setIsTyping(false);
    }, 1500);
    
    setChatInput('');
  };

  if (isAdmin && !isAuthenticated) {
    return (
      <div className="app-container login-page-container">
        <div className="sticker-layer">
          {STICKER_IMAGES.map((s, i) => <FloatingSticker key={i} asset={s} />)}
        </div>
        
        <div className="login-card-wrapper">
          <div className="panel login-panel">
            <div className="login-header">
              <span className="login-emoji">🛡️</span>
              <h2>Admin Gateway</h2>
              <p>Please enter your credentials to manage the orchard.</p>
            </div>
            
            <form onSubmit={handleLogin} className="login-form">
              <div className="form-group">
                <label>Orchard ID (Username)</label>
                <input 
                  className="input-styled"
                  type="text"
                  required
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  placeholder="Enter username"
                />
              </div>
              <div className="form-group">
                <label>Secret Seed (Password)</label>
                <input 
                  className="input-styled"
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Enter password"
                />
              </div>
              <button type="submit" className="add-submit-btn login-btn">🌿 Unlock Dashboard</button>
            </form>
            
            <div className="login-footer">
              <a href="/viewer" className="back-link">← Return to Visitor Mode</a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container" onClick={handlePageClick}>
      <div className="sticker-layer">
        {STICKER_IMAGES.map((s, i) => <FloatingSticker key={i} asset={s} />)}
      </div>

      {fallingLeaves.map(leaf => (
        <span 
          key={leaf.id} 
          className="falling-leaf"
          style={{ left: leaf.x - 20, top: leaf.y - 20 }}
        >
          {leaf.emoji}
        </span>
      ))}

      {notification && (
        <Toast 
          message={notification.message} 
          type={notification.type} 
          onClose={() => setNotification(null)} 
        />
      )}

      <div className="interaction-layer">
        {activeEffects.map(effect => {
          if (effect.type === 'fruit-rain') {
            return (
              <span 
                key={effect.id} 
                className="falling-fruit-rain" 
                style={{ 
                  left: `${effect.x}%`, 
                  animationDelay: `${effect.delay}s`,
                  animationDuration: `${effect.duration}s`
                }}
              >
                {effect.emoji}
              </span>
            );
          }
          if (effect.type === 'monkey-swarm') {
            return (
              <span 
                key={effect.id} 
                className="monkey-swarm-item" 
                style={{ 
                  left: effect.startX, 
                  top: effect.startY,
                  transform: `translate(${effect.targetX - effect.startX}px, ${effect.targetY - effect.startY}px)`,
                  transitionDelay: `${effect.delay}s`
                }}
              >
                {effect.emoji}
              </span>
            );
          }
          if (effect.type === 'smoke') {
            return <div key={effect.id} className="smoke-puff" style={{ left: effect.x - 50, top: effect.y - 50 }}></div>;
          }
          if (effect.type === 'mango-pour') {
            return <div key={effect.id} className="mango-liquid-fast"></div>;
          }
          if (effect.type === 'kiwi-charge') {
            return (
              <span 
                key={effect.id} 
                className="kiwi-charging" 
                style={{ 
                  left: effect.x, 
                  top: effect.y, 
                  '--tx': `${effect.tx}px`, 
                  '--ty': `${effect.ty}px`
                }}
              >
                {effect.emoji}
              </span>
            );
          }
          if (effect.type === 'doctor-charge') {
            return (
              <span 
                key={effect.id} 
                className="doctor-charge" 
                style={{ 
                  left: effect.x, 
                  top: effect.y, 
                  '--tx': `${effect.tx}px`, 
                  '--ty': `${effect.ty}px`
                }}
              >
                {effect.emoji}
              </span>
            );
          }
          if (effect.type === 'doctor-popup') {
            return (
              <div 
                key={effect.id} 
                className="doctor-popup-bubble" 
                style={{ left: effect.x, top: effect.y }}
              >
                {effect.text}
              </div>
            );
          }
          return (
            <div 
              key={effect.id} 
              style={{ left: effect.x - 50, top: effect.y - 50 }}
              className={`${effect.type}-effect`}
            >
              {effect.emoji && <span role="img" aria-label="effect">{effect.emoji}</span>}
              {effect.text && (
                <div className={`${effect.type}-bubble`}>
                  {effect.text}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <header className="vibrant-header nature-header">
        <div className="header-content">
          <h1>🌿 Nature's Harvest 🍃</h1>
          <p className="quote-text">"{currentQuote}"</p>
          <div className="view-mode-toggle">
            <span className="mode-badge">{isAdmin ? '🛡️ Admin' : '👁️ Viewer'}</span>
            <a href={isAdmin ? '/viewer' : '/'} className="mode-link">
              Switch to {isAdmin ? 'Viewer' : 'Admin'}
            </a>
          </div>
        </div>
      </header>

      {isAdmin && (
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-label">Total Varieties</span>
            <span className="stat-value">{stats.count}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Average Price</span>
            <span className="stat-value">${stats.avg}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Market Value</span>
            <span className="stat-value">${stats.total}</span>
          </div>
        </div>
      )}

      <div className="dashboard">
        <section className="panel inventory-panel">
          <div className="panel-header">
            <h2>📦 Fresh Inventory</h2>
            <button className="btn btn-secondary" onClick={fetchFruits}>🔄 Sync</button>
          </div>

          {loading ? (
            <div className="loading-spinner"></div>
          ) : error ? (
            <div className="empty-state">
              <span className="fruit-emoji-large">⚠️</span>
              <p>{error}</p>
            </div>
          ) : fruits.length === 0 ? (
            <div className="empty-state">
              <span className="fruit-emoji-large">🧺</span>
              <p>The market is empty. Let's add some magic!</p>
            </div>
          ) : (
            <div className="fruit-grid">
              {fruits.map(fruit => (
                <div key={fruit.id} className="vibrant-card">
                  <span className="fruit-id">ID: {fruit.id}</span>
                  
                  {editingId === fruit.id ? (
                    <div className="edit-group">
                      <input 
                        className="input-styled"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        placeholder="Fruit Name"
                      />
                      <input 
                        className="input-styled"
                        type="number"
                        step="0.01"
                        value={editForm.price}
                        onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                        placeholder="Price"
                      />
                      <button className="btn btn-primary" onClick={() => handleUpdate(fruit.id)}>Save Changes</button>
                      <button className="btn btn-outline" onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                  ) : (
                    <>
                      <h3 
                        style={{ cursor: 'pointer' }} 
                        onClick={(e) => triggerEffect(fruit.name, e.clientX, e.clientY)}
                      >
                        {fruit.name}
                      </h3>
                      <div className="fruit-price-tag">${fruit.price.toFixed(2)}</div>
                      {isAdmin && (
                        <div className="card-actions">
                          <button className="btn btn-secondary" onClick={() => startEditing(fruit)}>✎ Edit Details</button>
                          <button className="btn btn-danger" onClick={() => handleDeleteFruit(fruit.id)}>🗑 Remove</button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="sidebar">
          {!isAdmin && (
            <aside className="panel wisdom-panel">
              <h2>📜 Fruit Wisdom</h2>
              <div className="essay-content">
                <h3>{activeEssay.title}</h3>
                <p>{activeEssay.content}</p>
                <div className="fruit-gallery">
                  {activeEssay.images.map((img, idx) => (
                    <img key={idx} src={img} alt="Fruit" className="gallery-img" />
                  ))}
                </div>
                <p>
                  Learning about your food is the first step toward a healthier life. 
                  Keep exploring the orchard to discover more nutritional secrets!
                </p>
              </div>
            </aside>
          )}

          {!isAdmin && (
            <aside className="panel ai-panel">
              <div className="ai-header-with-avatar">
                <img src="https://img.icons8.com/color/512/donald-duck.png" className="sage-header-avatar" alt="Donald" />
                <div>
                  <h2>🤖 Sage Donald AI</h2>
                  <p className="panel-subtitle">Ask me anything about your favorite produce!</p>
                </div>
              </div>
              
              <div className="chat-container">
                <div className="chat-history">
                  {chatHistory.map((msg, idx) => (
                    <div key={idx} className={`chat-row ${msg.role}-row`}>
                      {msg.role === 'assistant' && (
                        <img src="https://img.icons8.com/color/512/donald-duck.png" className="chat-avatar" alt="Sage" />
                      )}
                      <div className={`chat-bubble ${msg.role}-bubble`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="chat-row assistant-row">
                      <img src="https://img.icons8.com/color/512/donald-duck.png" className="chat-avatar typing-avatar" alt="Sage" />
                      <div className="chat-bubble assistant-bubble typing">Donald is thinking... 🌿</div>
                    </div>
                  )}
                </div>
                
                <form onSubmit={handleChatSubmit} className="chat-input-area">
                  <input 
                    className="input-styled chat-input"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask a question..."
                  />
                  <button type="submit" className="btn btn-primary chat-send">🌱</button>
                </form>
              </div>
            </aside>
          )}

          {isAdmin && (
            <aside className="panel add-panel">
              <h2>➕ Add New Magic</h2>
              <form onSubmit={handleAddFruit}>
                <div className="form-group">
                  <label>Inventory ID</label>
                  <input 
                    className="input-styled"
                    type="number" 
                    required 
                    value={newFruit.id}
                    onChange={(e) => setNewFruit({ ...newFruit, id: e.target.value })}
                    placeholder="Unique ID"
                  />
                </div>

                <div className="form-group">
                  <label>Fruit Name & Emoji</label>
                  <input 
                    className="input-styled"
                    type="text" 
                    required 
                    value={newFruit.name}
                    onChange={(e) => setNewFruit({ ...newFruit, name: e.target.value })}
                    placeholder="e.g. Juicy Mango 🥭"
                  />
                </div>

                <div className="form-group">
                  <label>Market Price ($)</label>
                  <input 
                    className="input-styled"
                    type="number" 
                    step="0.01" 
                    required 
                    value={newFruit.price}
                    onChange={(e) => setNewFruit({ ...newFruit, price: e.target.value })}
                    placeholder="0.00"
                  />
                </div>

                <button type="submit" className="add-submit-btn">✨ Add to Inventory</button>
              </form>
            </aside>
          )}

          <aside className="panel user-panel">
            <h2>🌟 Join the Fruit Club</h2>
            <p className="panel-subtitle">Get fresh updates and exclusive offers delivered to you!</p>
            <form onSubmit={handleUserSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  className="input-styled"
                  type="text" 
                  required 
                  value={userDetails.name}
                  onChange={(e) => setUserDetails({ ...userDetails, name: e.target.value })}
                  placeholder="Enter your name"
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input 
                  className="input-styled"
                  type="email" 
                  required 
                  value={userDetails.email}
                  onChange={(e) => setUserDetails({ ...userDetails, email: e.target.value })}
                  placeholder="your@email.com"
                />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input 
                  className="input-styled"
                  type="tel" 
                  required 
                  value={userDetails.phone}
                  onChange={(e) => setUserDetails({ ...userDetails, phone: e.target.value })}
                  placeholder="Enter phone number"
                />
              </div>
              <button type="submit" className="add-submit-btn">✨ Join the Family</button>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default App;


