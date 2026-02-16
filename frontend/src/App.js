import React, { useState } from 'react';
import SubscriptionApp from './components/SubscriptionApp';
import CouponValidator from './components/CouponValidator';

function App() {
  const [view, setView] = useState('subscription');

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-purple-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🏛️</span>
              <h1 className="text-xl font-bold">Webcity Bengali Association</h1>
            </div>
            <div className="flex gap-3">
              <a 
                href="/"
                className="px-4 py-2 rounded-lg bg-purple-800 hover:bg-purple-700 font-semibold transition-all"
              >
                🏠 Home
              </a>
              <button 
                onClick={() => setView('subscription')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  view === 'subscription' 
                    ? 'bg-purple-700 shadow-lg' 
                    : 'bg-purple-800 hover:bg-purple-700'
                }`}
              >
                📝 Subscription
              </button>
              <button 
                onClick={() => setView('validator')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  view === 'validator' 
                    ? 'bg-purple-700 shadow-lg' 
                    : 'bg-purple-800 hover:bg-purple-700'
                }`}
              >
                ✅ Validator
              </button>
              <a 
                href="/validator.html"
                className="px-4 py-2 rounded-lg bg-purple-800 hover:bg-purple-700 font-semibold transition-all"
              >
                📷 QR Scanner
              </a>
            </div>
          </div>
        </div>
      </nav>
      
      <main>
        {view === 'subscription' ? <SubscriptionApp /> : <CouponValidator />}
      </main>
    </div>
  );
}

export default App;
