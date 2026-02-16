/**
 * WBA Session Manager
 * Handles session timeout for Admin and Executive users
 * 
 * Features:
 * - 30 minute inactivity timeout
 * - 5 minute warning before timeout
 * - Activity tracking (mouse, keyboard, clicks)
 * - Auto-logout on timeout
 * - Session extension option
 * - Token expiry validation
 */

class SessionManager {
    constructor(options = {}) {
        this.timeout = options.timeout || 30 * 60 * 1000; // 30 minutes default
        this.warningTime = options.warningTime || 5 * 60 * 1000; // 5 minutes before timeout
        this.checkInterval = options.checkInterval || 10 * 1000; // Check every 10 seconds
        
        this.lastActivity = Date.now();
        this.warningShown = false;
        this.checkTimer = null;
        this.warningTimer = null;
        
        this.onWarning = options.onWarning || this.defaultWarning.bind(this);
        this.onTimeout = options.onTimeout || this.defaultTimeout.bind(this);
        this.onExtend = options.onExtend || this.defaultExtend.bind(this);
        
        this.init();
    }
    
    init() {
        // Store session start time
        const sessionStart = localStorage.getItem('wba_session_start');
        if (!sessionStart) {
            localStorage.setItem('wba_session_start', Date.now().toString());
        }
        
        // Track user activity
        this.trackActivity();
        
        // Start monitoring
        this.startMonitoring();
        
        // Check token expiry on API calls
        this.interceptAPIErrors();
        
        console.log('✅ Session Manager initialized');
        console.log(`⏱️ Timeout: ${this.timeout / 60000} minutes`);
        console.log(`⚠️ Warning at: ${(this.timeout - this.warningTime) / 60000} minutes`);
    }
    
    trackActivity() {
        const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
        
        events.forEach(event => {
            document.addEventListener(event, () => {
                this.updateActivity();
            }, { passive: true });
        });
    }
    
    updateActivity() {
        this.lastActivity = Date.now();
        
        // Hide warning if user became active
        if (this.warningShown) {
            this.hideWarning();
            this.warningShown = false;
        }
    }
    
    startMonitoring() {
        this.checkTimer = setInterval(() => {
            this.checkSession();
        }, this.checkInterval);
    }
    
    stopMonitoring() {
        if (this.checkTimer) {
            clearInterval(this.checkTimer);
            this.checkTimer = null;
        }
        if (this.warningTimer) {
            clearTimeout(this.warningTimer);
            this.warningTimer = null;
        }
    }
    
    checkSession() {
        const now = Date.now();
        const inactive = now - this.lastActivity;
        
        // Check if session has timed out
        if (inactive >= this.timeout) {
            this.handleTimeout();
            return;
        }
        
        // Check if warning should be shown
        if (inactive >= (this.timeout - this.warningTime) && !this.warningShown) {
            this.showWarning();
        }
    }
    
    showWarning() {
        this.warningShown = true;
        const remainingTime = Math.ceil((this.timeout - (Date.now() - this.lastActivity)) / 1000);
        this.onWarning(remainingTime);
    }
    
    hideWarning() {
        const modal = document.getElementById('sessionWarningModal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }
    
    handleTimeout() {
        this.stopMonitoring();
        this.onTimeout();
    }
    
    extendSession() {
        this.updateActivity();
        this.hideWarning();
        this.warningShown = false;
        this.onExtend();
    }
    
    logout() {
        this.stopMonitoring();
        
        // Clear all session data
        localStorage.removeItem('wba_token');
        localStorage.removeItem('wba_user');
        localStorage.removeItem('wba_session_start');
        
        // Redirect to login
        window.location.href = '/admin-login.html';
    }
    
    // Default handlers
    defaultWarning(remainingSeconds) {
        this.createWarningModal(remainingSeconds);
    }
    
    defaultTimeout() {
        alert('Your session has expired due to inactivity. You will be logged out.');
        this.logout();
    }
    
    defaultExtend() {
        console.log('✅ Session extended');
    }
    
    createWarningModal(remainingSeconds) {
        // Check if modal already exists
        let modal = document.getElementById('sessionWarningModal');
        
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'sessionWarningModal';
            modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
            modal.innerHTML = `
                <div class="bg-white rounded-xl shadow-2xl p-8 max-w-md mx-4 animate-bounce-in">
                    <div class="text-center mb-6">
                        <div class="text-6xl mb-4">⏰</div>
                        <h3 class="text-2xl font-bold text-gray-800 mb-2">Session Timeout Warning</h3>
                        <p class="text-gray-600">Your session is about to expire due to inactivity.</p>
                    </div>
                    
                    <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
                        <p class="text-yellow-800 font-semibold">
                            Time remaining: <span id="timeRemaining" class="text-2xl">${Math.floor(remainingSeconds / 60)}:${(remainingSeconds % 60).toString().padStart(2, '0')}</span>
                        </p>
                    </div>
                    
                    <div class="flex gap-4">
                        <button onclick="sessionManager.extendSession()" 
                            class="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors">
                            ✅ Stay Logged In
                        </button>
                        <button onclick="sessionManager.logout()" 
                            class="flex-1 px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors">
                            🚪 Logout
                        </button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            
            // Add animation styles
            if (!document.getElementById('sessionManagerStyles')) {
                const style = document.createElement('style');
                style.id = 'sessionManagerStyles';
                style.textContent = `
                    @keyframes bounce-in {
                        0% { transform: scale(0.5); opacity: 0; }
                        50% { transform: scale(1.05); }
                        100% { transform: scale(1); opacity: 1; }
                    }
                    .animate-bounce-in {
                        animation: bounce-in 0.3s ease-out;
                    }
                `;
                document.head.appendChild(style);
            }
        } else {
            modal.classList.remove('hidden');
        }
        
        // Update countdown
        this.startCountdown(remainingSeconds);
    }
    
    startCountdown(seconds) {
        const updateTimer = () => {
            const timeRemaining = document.getElementById('timeRemaining');
            if (!timeRemaining) return;
            
            const now = Date.now();
            const inactive = now - this.lastActivity;
            const remaining = Math.ceil((this.timeout - inactive) / 1000);
            
            if (remaining <= 0) {
                this.handleTimeout();
                return;
            }
            
            const minutes = Math.floor(remaining / 60);
            const secs = remaining % 60;
            timeRemaining.textContent = `${minutes}:${secs.toString().padStart(2, '0')}`;
            
            // Change color as time runs out
            if (remaining <= 60) {
                timeRemaining.className = 'text-2xl text-red-600 font-bold';
            } else if (remaining <= 120) {
                timeRemaining.className = 'text-2xl text-orange-600 font-bold';
            }
            
            setTimeout(updateTimer, 1000);
        };
        
        updateTimer();
    }
    
    interceptAPIErrors() {
        // Override fetch to check for 401 errors
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
            try {
                const response = await originalFetch(...args);
                
                // Check for token expiry
                if (response.status === 401) {
                    console.error('🔒 Token expired or invalid');
                    
                    // Show alert and logout
                    alert('Your session has expired. Please login again.');
                    this.logout();
                    
                    // Return rejected promise to prevent further processing
                    return Promise.reject(new Error('Session expired'));
                }
                
                return response;
            } catch (error) {
                throw error;
            }
        };
    }
}

// Auto-initialize for admin and executive pages
(function() {
    // Only initialize on admin/executive pages
    const currentPage = window.location.pathname;
    const adminPages = ['/admin-dashboard.html', '/executive-dashboard.html'];
    
    if (adminPages.some(page => currentPage.includes(page))) {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initSessionManager);
        } else {
            initSessionManager();
        }
    }
    
    function initSessionManager() {
        // Check if user is logged in
        const token = localStorage.getItem('wba_token');
        const user = JSON.parse(localStorage.getItem('wba_user') || '{}');
        
        if (!token || !user.username) {
            console.log('⚠️ No valid session found, redirecting to login...');
            window.location.href = '/admin-login.html';
            return;
        }
        
        // Create global session manager instance
        window.sessionManager = new SessionManager({
            timeout: 30 * 60 * 1000,      // 30 minutes
            warningTime: 5 * 60 * 1000,   // Warn 5 minutes before
            checkInterval: 10 * 1000       // Check every 10 seconds
        });
        
        console.log(`✅ Session Manager active for ${user.username} (${user.role})`);
    }
})();
