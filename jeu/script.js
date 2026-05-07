// Récupération des éléments du DOM
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const endScreen = document.getElementById('end-screen');

const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const keys = document.querySelectorAll('.key-btn');

const timerEl = document.getElementById('timer');
const scoreEl = document.getElementById('score');
const streakEl = document.getElementById('streak');
const targetNumberEl = document.getElementById('target-number');
const progressContainerEl = document.getElementById('progress-container');
const progressBarEl = document.getElementById('progress-bar');
const keypadEl = document.getElementById('keypad');
const feedbackEl = document.getElementById('feedback');
const trailEl = document.getElementById('score-trail');
const finalScoreEl = document.getElementById('final-score');

// Variables d'état du jeu
let score = 0;
let streak = 0;
let timeLeft = 60;
let currentTarget = 0;
let timerInterval;
let progressInterval;
let roundTimeout;
let gameState = 'IDLE'; // 'SHOW', 'ANSWER', 'RESULT', 'IDLE'
let history = [];

// Messages de feedback
const okMessages = ['Bravo ! 🎉', 'Super ! ⚡', 'Parfait ! 🌟', 'Excellent ! 🔥', 'Incroyable ! 😎', 'C\'est ça ! 💪', 'Trop fort ! 🚀'];
const badMessages = ['Raté... 😬', 'Oups ! 😅', 'Pas cette fois 😮', 'Presque ! 🤏', 'Continue ! 💪', 'Allez ! 😤'];

// Fonction utilitaire pour changer d'écran
function switchScreen(screenToHide, screenToShow) {
    screenToHide.style.opacity = '0';
    screenToHide.style.transform = 'translateY(-20px)';
    
    setTimeout(() => {
        screenToHide.classList.remove('active');
        screenToShow.classList.add('active');
        screenToHide.style.opacity = '';
        screenToHide.style.transform = '';
    }, 400);
}

// Initialisation et lancement du jeu
function startGame() {
    clearTimeout(roundTimeout);
    clearInterval(progressInterval);
    clearInterval(timerInterval);

    score = 0;
    streak = 0;
    timeLeft = 60;
    history = [];
    scoreEl.textContent = score;
    streakEl.textContent = streak;
    timerEl.textContent = timeLeft + 's';
    timerEl.classList.remove('warning');
    feedbackEl.textContent = '';
    feedbackEl.className = 'feedback';
    trailEl.innerHTML = '';
    
    // Reset buttons styles
    keys.forEach(btn => {
        btn.style.background = '';
        btn.style.borderColor = '';
        btn.style.transform = '';
    });
    
    if (startScreen.classList.contains('active')) {
        switchScreen(startScreen, gameScreen);
    } else {
        switchScreen(endScreen, gameScreen);
    }
    
    setTimeout(() => {
        timerInterval = setInterval(updateTimer, 1000);
        startRound();
    }, 400);
}

// Mise à jour du chronomètre
function updateTimer() {
    timeLeft--;
    timerEl.textContent = timeLeft + 's';
    
    if (timeLeft <= 10) {
        timerEl.classList.add('warning');
    }
    
    if (timeLeft <= 0) {
        endGame();
    }
}

// Lancement d'une nouvelle manche
function startRound() {
    if (timeLeft <= 0) return;
    
    gameState = 'SHOW';
    
    // Générer un nombre entre 1 et 10
    currentTarget = Math.floor(Math.random() * 10) + 1;
    targetNumberEl.textContent = currentTarget;
    
    // Animation "pop"
    targetNumberEl.classList.remove('pop');
    void targetNumberEl.offsetWidth; // Force le reflow
    targetNumberEl.classList.add('pop');
    
    // UI Phase SHOW
    keypadEl.classList.add('hidden');
    progressContainerEl.classList.remove('hidden');
    
    // Animation de la barre de progression (1s)
    let startTime = Date.now();
    const duration = 1000;
    
    clearInterval(progressInterval);
    progressInterval = setInterval(() => {
        let elapsed = Date.now() - startTime;
        let remaining = Math.max(0, 1 - (elapsed / duration));
        progressBarEl.style.width = (remaining * 100) + '%';
        
        if (elapsed >= duration) {
            clearInterval(progressInterval);
        }
    }, 16); // ~60fps
    
    clearTimeout(roundTimeout);
    roundTimeout = setTimeout(showAnswerPhase, duration);
}

// Phase où le joueur doit répondre
function showAnswerPhase() {
    if (timeLeft <= 0) return;
    gameState = 'ANSWER';
    
    targetNumberEl.textContent = '?';
    
    // UI Phase ANSWER
    keypadEl.classList.remove('hidden');
    progressContainerEl.classList.add('hidden');
}

// Gestion des clics sur le pavé numérique
function handleKeyClick(e) {
    if (gameState !== 'ANSWER' || timeLeft <= 0) return;
    
    gameState = 'RESULT';
    clearTimeout(roundTimeout);
    
    const selectedNumber = parseInt(e.target.getAttribute('data-val'));
    const clickedBtn = e.target;
    const correctBtn = document.querySelector(`.key-btn[data-val="${currentTarget}"]`);
    
    // Le bon chiffre est toujours mis en vert
    correctBtn.style.background = 'rgba(76, 175, 80, 0.8)';
    correctBtn.style.borderColor = '#4CAF50';
    
    if (selectedNumber === currentTarget) {
        // Bonne réponse
        score++;
        streak++;
        scoreEl.textContent = score;
        streakEl.textContent = streak;
        history.push(true);
        
        correctBtn.style.transform = 'scale(1.05)';
        
        feedbackEl.textContent = okMessages[Math.floor(Math.random() * okMessages.length)];
        feedbackEl.className = 'feedback ok';
    } else {
        // Mauvaise réponse
        streak = 0;
        streakEl.textContent = streak;
        history.push(false);
        
        // La mauvaise réponse est mise en rouge
        clickedBtn.style.background = 'rgba(244, 67, 54, 0.8)';
        clickedBtn.style.borderColor = '#F44336';
        
        clickedBtn.style.transform = 'translateX(-5px)';
        setTimeout(() => clickedBtn.style.transform = 'translateX(5px)', 50);
        setTimeout(() => clickedBtn.style.transform = 'translateX(-5px)', 100);
        
        feedbackEl.textContent = badMessages[Math.floor(Math.random() * badMessages.length)];
        feedbackEl.className = 'feedback bad';
    }
    
    // Ajouter le point à la trail
    const dot = document.createElement('div');
    dot.className = 'trail-dot ' + (selectedNumber === currentTarget ? 'ok' : 'bad') + ' new';
    trailEl.appendChild(dot);
    
    while (trailEl.children.length > 20) {
        trailEl.removeChild(trailEl.firstChild);
    }
    
    // Phase RESULT (1.5s) puis nouvelle manche
    roundTimeout = setTimeout(() => {
        if (timeLeft <= 0) return;
        
        // Réinitialiser les styles
        keys.forEach(btn => {
            btn.style.background = '';
            btn.style.borderColor = '';
            btn.style.transform = '';
        });
        
        feedbackEl.textContent = '';
        feedbackEl.className = 'feedback';
        document.querySelectorAll('.trail-dot.new').forEach(d => d.classList.remove('new'));
        
        startRound();
    }, 1500);
}

// Fin du jeu
function endGame() {
    clearTimeout(roundTimeout);
    clearInterval(progressInterval);
    clearInterval(timerInterval);
    gameState = 'IDLE';
    
    animateScore();
    switchScreen(gameScreen, endScreen);
}

// Animation pour le score final
function animateScore() {
    let currentDisplayScore = 0;
    finalScoreEl.textContent = "0";
    
    if (score === 0) return;
    
    const duration = 1000;
    const steps = Math.min(score, 30);
    const stepTime = duration / steps;
    const increment = score / steps;
    
    let counter = 0;
    
    const animation = setInterval(() => {
        counter++;
        currentDisplayScore = Math.min(Math.round(counter * increment), score);
        finalScoreEl.textContent = currentDisplayScore;
        
        if (currentDisplayScore >= score) {
            clearInterval(animation);
            finalScoreEl.textContent = score;
            
            finalScoreEl.style.transform = 'scale(1.2)';
            setTimeout(() => finalScoreEl.style.transform = 'scale(1)', 200);
        }
    }, stepTime);
}

// Écouteurs d'événements
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

keys.forEach(key => {
    key.addEventListener('click', handleKeyClick);
});
