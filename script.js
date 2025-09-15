class Timer {
    constructor() {
        // Elements DOM
        this.timerCircle = document.getElementById('timerCircle');
        this.playButton = document.getElementById('playButton');
        this.timeDisplay = document.getElementById('timeDisplay');
        this.timeInput = document.getElementById('timeInput');
        this.resetButton = document.getElementById('resetButton');
        this.minutesDisplay = document.getElementById('minutes');
        this.secondsDisplay = document.getElementById('seconds');
        this.progressRing = document.querySelector('.progress-ring-progress');
        
        // État du minuteur
        this.isRunning = false;
        this.isPaused = false;
        this.totalSeconds = 0;
        this.remainingSeconds = 0;
        this.interval = null;
        
        // Configuration du cercle de progression
        this.circumference = 2 * Math.PI * 110; // rayon = 110
        this.progressRing.style.strokeDasharray = this.circumference;
        this.progressRing.style.strokeDashoffset = 0; // Commencer avec le cercle complet
        
        this.init();
    }
    
    init() {
        // Événements
        this.playButton.addEventListener('click', () => this.toggleTimer());
        this.resetButton.addEventListener('click', () => this.resetTimer());
        this.timeInput.addEventListener('change', () => this.updateTime());
        this.timeInput.addEventListener('input', () => this.updateTime());
        
        // Initialiser l'affichage
        this.updateTime();
        
        // Gestion des notifications
        this.requestNotificationPermission();
        
        // Gestion de la visibilité de la page
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.isRunning) {
                this.handleVisibilityChange();
            }
        });
    }
    
    updateTime() {
        if (!this.isRunning) {
            const minutes = parseInt(this.timeInput.value) || 5;
            this.totalSeconds = minutes * 60;
            this.remainingSeconds = this.totalSeconds;
            this.updateDisplay();
            // Remettre le cercle complet au début
            this.progressRing.style.strokeDashoffset = 0;
        }
    }
    
    toggleTimer() {
        if (!this.isRunning && !this.isPaused) {
            // Démarrer le minuteur
            this.startTimer();
        } else if (this.isRunning) {
            // Pause
            this.pauseTimer();
        } else if (this.isPaused) {
            // Reprendre
            this.resumeTimer();
        }
    }
    
    startTimer() {
        this.isRunning = true;
        this.isPaused = false;
        this.totalSeconds = parseInt(this.timeInput.value) * 60 || 300;
        this.remainingSeconds = this.totalSeconds;
        
        // Changer l'interface
        this.playButton.style.display = 'none';
        this.timeDisplay.style.display = 'block';
        this.resetButton.style.display = 'block';
        this.timeInput.disabled = true;
        
        // Animation d'entrée
        this.timerCircle.classList.add('pulse');
        setTimeout(() => this.timerCircle.classList.remove('pulse'), 500);
        
        this.runTimer();
    }
    
    pauseTimer() {
        this.isRunning = false;
        this.isPaused = true;
        clearInterval(this.interval);
        
        // Changer le bouton en play
        this.updatePlayButton(false);
    }
    
    resumeTimer() {
        this.isRunning = true;
        this.isPaused = false;
        this.runTimer();
        
        // Cacher le bouton play
        this.playButton.style.display = 'none';
    }
    
    runTimer() {
        this.updateDisplay();
        this.updateProgressRing();
        
        this.interval = setInterval(() => {
            this.remainingSeconds--;
            this.updateDisplay();
            this.updateProgressRing();
            
            if (this.remainingSeconds <= 0) {
                this.finishTimer();
            }
        }, 1000);
    }
    
    resetTimer() {
        this.isRunning = false;
        this.isPaused = false;
        clearInterval(this.interval);
        
        // Remettre l'interface à l'état initial
        this.playButton.style.display = 'flex';
        this.timeDisplay.style.display = 'none';
        this.resetButton.style.display = 'none';
        this.timeInput.disabled = false;
        
        // Remettre les couleurs par défaut
        this.timerCircle.className = 'timer-circle';
        
        // Remettre le cercle complet
        this.progressRing.style.strokeDashoffset = 0;
        
        // Remettre le temps initial
        this.updateTime();
    }
    
    finishTimer() {
        this.isRunning = false;
        clearInterval(this.interval);
        
        // Marquer comme terminé
        this.timerCircle.classList.add('finished');
        this.timerCircle.classList.add('pulse');
        
        // Afficher 00:00
        this.minutesDisplay.textContent = '00';
        this.secondsDisplay.textContent = '00';
        
        // Notification et son
        this.notifyUser();
        this.playSound();
        
        // Vibration sur mobile
        if ('vibrate' in navigator) {
            navigator.vibrate([200, 100, 200, 100, 200]);
        }
        
        // Auto-reset après 3 secondes
        setTimeout(() => {
            this.resetTimer();
        }, 3000);
    }
    
    updateDisplay() {
        const minutes = Math.floor(this.remainingSeconds / 60);
        const seconds = this.remainingSeconds % 60;
        
        this.minutesDisplay.textContent = minutes.toString().padStart(2, '0');
        this.secondsDisplay.textContent = seconds.toString().padStart(2, '0');
    }
    
    updateProgressRing() {
        const progress = (this.totalSeconds - this.remainingSeconds) / this.totalSeconds;
        // Le cercle disparaît progressivement : offset = progress * circumference
        const offset = progress * this.circumference;
        this.progressRing.style.strokeDashoffset = offset;
    }
    
 
    
    updatePlayButton(show = true) {
        if (show) {
            this.playButton.style.display = 'flex';
            this.playButton.innerHTML = `
                <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z"/>
                </svg>
            `;
        }
    }
    
    requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }
    
    notifyUser() {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Minuteur terminé !', {
                body: 'Votre minuteur est arrivé à son terme.',
                icon: 'icon-192.png',
                badge: 'icon-192.png',
                silent: false
            });
        }
    }
    
    playSound() {
        // Créer un bip sonore simple
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    }
    
    handleVisibilityChange() {
        // Gérer le minuteur quand l'onglet devient invisible
        if (this.isRunning) {
            this.lastVisibilityTime = Date.now();
        }
    }
}

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', () => {
    new Timer();
});

// Gestion des gestes tactiles pour une meilleure UX mobile
document.addEventListener('touchstart', function() {}, { passive: true });

// Prévenir le zoom sur double-tap sur iOS
let lastTouchEnd = 0;
document.addEventListener('touchend', function (event) {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// Gestion de l'orientation de l'écran
window.addEventListener('orientationchange', () => {
    setTimeout(() => {
        // Forcer un reflow pour corriger les dimensions
        document.body.style.height = window.innerHeight + 'px';
        setTimeout(() => {
            document.body.style.height = '';
        }, 100);
    }, 100);
});

// Gestion du mode plein écran sur mobile
if (window.matchMedia('(display-mode: standalone)').matches) {
    // L'app est lancée en mode PWA
    document.body.classList.add('pwa-mode');
}
