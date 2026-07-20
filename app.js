// --- AUDIO SYNTHESIZER (Web Audio API) ---
class SoundSynth {
    constructor() {
        this.ctx = null;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // Short helper to build standard ADSR-like gains
    playTone(freq, type, duration, startOffset = 0, endFreq = null, volume = 0.1) {
        if (!this.ctx) return;
        this.init();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startOffset);
        
        if (endFreq !== null) {
            osc.frequency.exponentialRampToValueAtTime(endFreq, this.ctx.currentTime + startOffset + duration);
        }

        gain.gain.setValueAtTime(volume, this.ctx.currentTime + startOffset);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + startOffset + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(this.ctx.currentTime + startOffset);
        osc.stop(this.ctx.currentTime + startOffset + duration);
    }

    // 1. Initial / Welcome Chime
    playWelcome() {
        this.playTone(261.63, 'sine', 0.15, 0); // C4
        this.playTone(329.63, 'sine', 0.15, 0.08); // E4
        this.playTone(392.00, 'sine', 0.15, 0.16); // G4
        this.playTone(523.25, 'sine', 0.3, 0.24); // C5
    }

    // 2. Card Click Selection
    playClick() {
        this.playTone(600, 'triangle', 0.05, 0, 150, 0.08);
    }

    // 3. Countdown Tick
    playTick() {
        this.playTone(1200, 'sine', 0.02, 0, null, 0.05);
    }

    // 4. Chat Message Opening
    playMsgOpen() {
        this.playTone(250, 'sine', 0.25, 0, 800, 0.12);
    }

    // 5. Double Check Read Sound
    playDoubleCheck() {
        this.playTone(523.25, 'sine', 0.05, 0, null, 0.08);
        this.playTone(659.25, 'sine', 0.1, 0.05, null, 0.08);
    }

    // 6. Mission Completed (Success Fanfare)
    playSuccess() {
        this.playTone(523.25, 'sine', 0.1, 0); // C5
        this.playTone(659.25, 'sine', 0.1, 0.1); // E5
        this.playTone(783.99, 'sine', 0.1, 0.2); // G5
        this.playTone(1046.50, 'sine', 0.3, 0.3, null, 0.12); // C6
    }

    // 7. Time Up Alarm
    playTimeUp() {
        for (let i = 0; i < 4; i++) {
            this.playTone(880, 'sawtooth', 0.15, i * 0.2, 440, 0.1);
        }
    }

    // 8. Special Correo Xpress Alarm (Urgent alert)
    playUrgentAlert() {
        for (let i = 0; i < 6; i++) {
            const freq = i % 2 === 0 ? 987.77 : 783.99; // B5 / G5
            this.playTone(freq, 'sawtooth', 0.18, i * 0.2, null, 0.12);
        }
    }

    // 9. Celebration (Final Screen)
    playCelebration() {
        // Chord progression sweep
        const base = [261.63, 329.63, 392.00, 523.25]; // C major
        base.forEach((f, idx) => {
            this.playTone(f * 1.5, 'sine', 0.8, idx * 0.08, f * 3, 0.08);
        });
        setTimeout(() => {
            const fmaj = [349.23, 440.00, 523.25, 698.46]; // F major
            fmaj.forEach((f, idx) => {
                this.playTone(f * 1.5, 'sine', 0.8, idx * 0.08, f * 3, 0.08);
            });
        }, 500);
        setTimeout(() => {
            const gmaj = [392.00, 493.88, 587.33, 783.99]; // G major
            gmaj.forEach((f, idx) => {
                this.playTone(f * 1.5, 'sine', 0.8, idx * 0.08, f * 3, 0.08);
            });
        }, 1000);
        setTimeout(() => {
            const cmaj = [523.25, 659.25, 783.99, 1046.50]; // C major double high
            cmaj.forEach((f, idx) => {
                this.playTone(f, 'sine', 1.2, idx * 0.08, f * 2, 0.1);
            });
        }, 1500);
    }
}

const sounds = new SoundSynth();

// --- GAME DATA ---
const APPS_DATA = [
    {
        id: 'whatsapp',
        name: 'WhatsApp',
        icon: `<svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.458L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.863-9.864.001-2.63-1.02-5.101-2.877-6.96C16.598 1.966 14.122.946 11.5.944 6.061.944 1.638 5.367 1.635 10.81c0 1.71.452 3.38 1.31 4.861L1.9 20.359l4.747-1.205zm10.741-6.732c-.296-.148-1.748-.862-2.024-.962-.276-.1-.476-.148-.676.15-.2.298-.776.961-.95 1.157-.175.198-.35.223-.646.075-.296-.148-1.25-.46-2.38-1.467-.88-.785-1.474-1.754-1.647-2.05-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.675-1.62-.925-2.224-.244-.589-.493-.51-.676-.52-.175-.008-.375-.01-.575-.01-.2 0-.525.075-.8.376-.275.301-1.05 1.027-1.05 2.504 0 1.477 1.075 2.903 1.225 3.102.15.2 2.11 3.224 5.118 4.522.715.31 1.273.495 1.71.635.72.229 1.375.196 1.892.119.577-.087 1.748-.713 1.998-1.401.25-.688.25-1.278.175-1.401-.075-.125-.275-.199-.571-.346z"/></svg>`,
        mission: '🗝️ Busca un llavero.',
        timeLimit: 30,
        status: 'unread'
    },
    {
        id: 'telegram',
        name: 'Telegram',
        icon: `<svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28"><path d="M23.91 2.212a.96.96 0 0 0-.742-.314C22.04 1.964 1.745 9.79.432 10.298a.952.952 0 0 0-.1.173.963.963 0 0 0 .532 1.28c1.379.467 3.57 1.233 4.904 1.7.352.124.743.037 1.011-.227l12.443-12.2c.08-.078.204-.047.242.054a.177.177 0 0 1-.035.197L8.9 11.956a.965.965 0 0 0-.258.558c-.347 1.79-1.056 5.485-1.393 7.24-.076.398.077.801.402 1.034a.974.974 0 0 0 1.08.026c.944-.658 2.502-1.746 3.65-2.547.3-.21.696-.217 1.004-.017l4.982 3.25a.963.963 0 0 0 1.303-.264c1.62-2.593 5.006-17.9 6.43-24.326.062-.279.006-.57-.156-.803z"/></svg>`,
        mission: '🖊️ Busca un lapicero.',
        timeLimit: 30,
        status: 'unread'
    },
    {
        id: 'messenger',
        name: 'Messenger',
        icon: `<svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28"><path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.91 1.45 5.51 3.73 7.18V22l3.41-1.87c.88-.24 1.81.37 2.76.37 5.52 0 10-4.14 10-9.25S17.52 2 12 2zm1.12 11.63L10.3 10.75l-3.5 3.63 3.82-4.06 2.82 2.88 3.5-3.63-3.82 4.06z"/></svg>`,
        mission: '📖 Busca una Biblia.',
        timeLimit: 30,
        status: 'unread'
    },
    {
        id: 'instagram',
        name: 'Instagram',
        icon: `<svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.06 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>`,
        mission: '🪙 Busca una moneda.',
        timeLimit: 30,
        status: 'unread'
    },
    {
        id: 'snapchat',
        name: 'Snapchat',
        icon: `<svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28"><path d="M12 0C8.75 0 5.56 1.44 3.86 3.63c-1.39 1.79-1.46 4.14-1.24 6.44.17 1.83.67 3.58.91 5.39.06.44-.01.81-.22 1.13-.5.78-1.58.99-2.07 1.85-.29.5-.24 1.15.17 1.55.51.5 1.25.68 1.95.83 2.86.6 5.86 1.21 8.76 1.21s5.9-.61 8.76-1.21c.7-.15 1.44-.33 1.95-.83.41-.4.46-1.05.17-1.55-.49-.86-1.57-1.07-2.07-1.85-.21-.32-.28-.69-.22-1.13.24-1.81.74-3.56.91-5.39.22-2.3.15-4.65-1.24-6.44C18.44 1.44 15.25 0 12 0zm0 1.94c2.56 0 5.03 1.16 6.36 2.88 1.1 1.41.97 3.32.79 5.1-.17 1.76-.66 3.46-.89 5.22-.12.92.11 1.75.63 2.45.31.42.79.62 1.27.8.08.03.17.06.2.14.07.19-.11.38-.3.42-2.47.53-5.01 1.05-7.51 1.05-2.5 0-5.04-.52-7.51-1.05-.19-.04-.37-.23-.3-.42.03-.08.12-.11.2-.14.48-.18.96-.38 1.27-.8.52-.7.75-1.53.63-2.45-.23-1.76-.72-3.46-.89-5.22-.18-1.78-.31-3.69.79-5.1C6.97 3.1 9.44 1.94 12 1.94z"/></svg>`,
        mission: '👜 Busca una mochila o bulto.',
        timeLimit: 30,
        status: 'unread'
    },
    {
        id: 'gmail',
        name: 'Gmail',
        icon: `<svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>`,
        mission: '⛓️ Busca una cadena.',
        timeLimit: 30,
        status: 'unread'
    },
    {
        id: 'facebook',
        name: 'Facebook',
        icon: `<svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28"><path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z"/></svg>`,
        mission: '🧦 Busca unas medias negras.',
        timeLimit: 30,
        status: 'unread'
    },
    {
        id: 'correo-xpress',
        name: 'Correo Xpress',
        icon: `<svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28"><path d="M22 8.528v10.472c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V8.528l10 6.13 10-6.13zM20 4H4c-1.1 0-2 .9-2 2v.871l10 5.86 10-5.86V6c0-1.1-.9-2-2-2z M11 11.5l1.5 1 1.5-1v-4l-3 1.8z"/></svg>`,
        mission: 'Elige una persona para participar en la rapidez bíblica.',
        timeLimit: null,
        status: 'unread'
    }
];

const TEST_APP_X = {
    id: 'x-test',
    name: 'X (Prueba)',
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" width="28" height="28"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
    mission: '📱 Busca un forro de un teléfono.',
    timeLimit: 30,
    status: 'unread'
};

// --- APP STATE ---
let currentScreen = 'welcome';
let selectedApp = null;
let countdownInterval = null;
let timerInterval = null;
let timeLeft = 0;
let isTimerPaused = false;
let animatorPanelOpen = false;

// --- DOM ELEMENTS ---
const screens = {
    welcome: document.getElementById('screen-welcome'),
    menu: document.getElementById('screen-menu'),
    chat: document.getElementById('screen-chat'),
    final: document.getElementById('screen-final')
};

// --- INITIALIZE DECORATIONS ---
function createFloatingIcons() {
    const decContainer = document.querySelector('.bg-decorations');
    if (!decContainer) return;
    const icons = ['📬', '✉️', '🔔', '💬', '📲'];
    for (let i = 0; i < 15; i++) {
        const span = document.createElement('span');
        span.className = 'floating-icon';
        span.innerText = icons[Math.floor(Math.random() * icons.length)];
        span.style.left = Math.random() * 100 + 'vw';
        span.style.animationDelay = Math.random() * 15 + 's';
        span.style.fontSize = (Math.random() * 2 + 1.5) + 'rem';
        decContainer.appendChild(span);
    }
}

// --- SCREEN NAVIGATION ---
function showScreen(screenId) {
    Object.keys(screens).forEach(key => {
        if (screens[key]) {
            screens[key].classList.toggle('active', key === screenId);
        }
    });
    currentScreen = screenId;
}

// --- GAME LOGIC FUNCTIONS ---
function initGame() {
    createFloatingIcons();
    renderAppGrid();
    renderAnimatorPanel();
    updateStatusBarTime();

    // Start button
    document.getElementById('btn-start-game').addEventListener('click', () => {
        sounds.init();
        sounds.playWelcome();
        showScreen('menu');
        updateStatusBarTime();
    });

    // Test X button in header
    const btnTestX = document.getElementById('btn-test-x');
    if (btnTestX) {
        btnTestX.addEventListener('click', () => {
            sounds.init();
            selectAppCard(TEST_APP_X);
        });
    }

    // Reset game button on final screen
    document.getElementById('btn-reset-final').addEventListener('click', resetAllGame);

    // Reveal hidden word modal listeners
    document.getElementById('btn-reveal-word').addEventListener('click', () => {
        document.getElementById('reveal-modal').style.display = 'flex';
    });
    document.getElementById('btn-close-reveal').addEventListener('click', () => {
        document.getElementById('reveal-modal').style.display = 'none';
    });
    // Close modal if clicking outside the card
    document.getElementById('reveal-modal').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) {
            e.currentTarget.style.display = 'none';
        }
    });

    // Status bar clock loop
    setInterval(updateStatusBarTime, 30000);
}

function updateStatusBarTime() {
    const timeElements = document.querySelectorAll('.status-bar-time');
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    const strTime = `${hours}:${minutes} ${ampm}`;
    timeElements.forEach(el => el.textContent = strTime);
}

// Render grid cards in menu
function renderAppGrid() {
    const grid = document.getElementById('apps-grid');
    if (!grid) return;
    grid.innerHTML = '';

    APPS_DATA.forEach(app => {
        const card = document.createElement('div');
        card.className = `app-card ${app.status === 'read' ? 'completed' : ''}`;
        card.setAttribute('data-app', app.id);

        card.innerHTML = `
            ${app.status === 'unread' ? '<div class="app-badge">1</div>' : ''}
            ${app.status === 'read' ? `
            <div class="app-badge visto-badge" style="display:flex;">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 11" fill="#34B7F1" width="20" height="13">
                    <path d="M5.5 9.5L1 5l1.41-1.41L5.5 6.67l8.09-8.08L15 0z" transform="translate(3, 0)"/>
                    <path d="M5.5 9.5L1 5l1.41-1.41L5.5 6.67l8.09-8.08L15 0z" transform="translate(0, 0)"/>
                </svg>
            </div>` : ''}

            <div class="app-icon-container">
                ${app.icon}
            </div>
            <div class="app-name">${app.name}</div>
        `;

        if (app.status === 'unread') {
            card.addEventListener('click', () => selectAppCard(app));
        }

        grid.appendChild(card);
    });
}

// Triggers focus card animation and transitions to chat screen
function selectAppCard(app) {
    if (app.status === 'read') return;
    sounds.playClick();
    selectedApp = app;

    const cardEl = document.querySelector(`.app-card[data-app="${app.id}"]`);
    const overlay = document.getElementById('dark-overlay');

    if (cardEl && overlay) {
        overlay.classList.add('active');
        cardEl.classList.add('focus-card');
        
        setTimeout(() => {
            // Reset animations before changing screen
            cardEl.classList.remove('focus-card');
            overlay.classList.remove('active');
            
            // Go to Chat view
            openChatView(app);
        }, 400);
    } else {
        openChatView(app);
    }
}

// Opens the Chat screen for the selected app
function openChatView(app) {
    showScreen('chat');

    // Header styling
    const headerIcon = document.getElementById('chat-header-icon');
    const headerName = document.getElementById('chat-header-name');
    
    headerIcon.innerHTML = app.icon;
    headerName.textContent = app.name;

    // Apply background colors to the header icon container
    headerIcon.style.color = app.id === 'snapchat' ? 'var(--snapchat-text)' : '#ffffff';
    if (app.id === 'whatsapp') headerIcon.style.backgroundColor = 'var(--whatsapp)';
    else if (app.id === 'telegram') headerIcon.style.backgroundColor = 'var(--telegram)';
    else if (app.id === 'messenger') headerIcon.style.backgroundColor = 'var(--messenger)';
    else if (app.id === 'facebook') headerIcon.style.backgroundColor = 'var(--facebook)';
    else if (app.id === 'instagram') headerIcon.style.backgroundColor = 'var(--instagram)';
    else if (app.id === 'snapchat') headerIcon.style.backgroundColor = 'var(--snapchat)';
    else if (app.id === 'gmail') headerIcon.style.backgroundColor = 'var(--gmail)';
    else if (app.id === 'correo-xpress') headerIcon.style.backgroundColor = 'transparent';
    else if (app.id === 'x-test') headerIcon.style.backgroundColor = '#000000';
    else headerIcon.style.backgroundColor = 'rgba(255,255,255,0.1)';

    // Apply color class dynamically
    const header = document.querySelector('.chat-header');
    header.style.background = app.id === 'correo-xpress' ? '#dc2626' : 'rgba(24, 31, 56, 0.95)';
    
    // Inject chat bubble contents
    const bubbleSender = document.getElementById('chat-bubble-sender');
    const bubbleMsg = document.getElementById('chat-bubble-msg');
    
    bubbleSender.textContent = app.name;
    bubbleMsg.textContent = app.mission;

    // Initialize Timer values
    timeLeft = app.timeLimit;
    isTimerPaused = false;
    
    // Setup manual layout for Special app
    const timerArea = document.getElementById('chat-timer-area');
    const btnNext = document.getElementById('btn-next-msg');
    
    if (app.id === 'correo-xpress') {
        timerArea.style.display = 'none';
        btnNext.innerHTML = '✅ Mensaje entregado';
        btnNext.style.background = 'var(--correo-xpress)';
        // Show the reveal button for Correo Xpress
        document.getElementById('btn-reveal-word').style.display = 'flex';
    } else {
        timerArea.style.display = 'flex';
        btnNext.innerHTML = '➡ Siguiente mensaje';
        btnNext.style.background = 'var(--accent-green)';
        // Hide the reveal button for all other apps
        document.getElementById('btn-reveal-word').style.display = 'none';
    }

    // Trigger Locked overlay screen countdown (3, 2, 1)
    runLockedOverlayCountdown(app);
}

// Locked Overlay 3, 2, 1 Countdown
function runLockedOverlayCountdown(app) {
    const overlay = document.getElementById('unlock-overlay');
    const numEl = document.getElementById('unlock-number');
    
    overlay.style.display = 'flex';
    overlay.style.opacity = '1';
    
    let count = 3;
    numEl.textContent = count;
    sounds.playTick();

    countdownInterval = setInterval(() => {
        count--;
        if (count > 0) {
            numEl.textContent = count;
            sounds.playTick();
        } else if (count === 0) {
            numEl.textContent = '🔓';
            sounds.playMsgOpen();
        } else {
            clearInterval(countdownInterval);
            overlay.style.opacity = '0';
            setTimeout(() => {
                overlay.style.display = 'none';
                // Trigger actual mission timer after countdown is finished
                startMissionTimer(app);
            }, 300);
        }
    }, 1000);
}

// Mission Timer
function startMissionTimer(app) {
    clearInterval(timerInterval);
    
    // Immediately mark as read/visto when the mission is opened
    if (app.status !== 'read') {
        app.status = 'read';
        sounds.playDoubleCheck();
        renderAppGrid();
        renderAnimatorPanel();
    }
    
    if (app.id === 'correo-xpress') {
        sounds.playUrgentAlert();
        return; // Correo Xpress is manual
    }

    const timerText = document.getElementById('timer-text');
    const statusMsg = document.getElementById('timer-status-msg');
    const progressRing = document.querySelector('.progress-ring');
    
    timerText.textContent = timeLeft;
    timerText.classList.remove('warning');
    statusMsg.innerHTML = '⏱ RETO CORRIENDO...';
    statusMsg.classList.remove('finished');

    // Ring dimensions
    const radius = 55;
    const circumference = 2 * Math.PI * radius;
    progressRing.style.strokeDasharray = `${circumference} ${circumference}`;
    progressRing.style.strokeDashoffset = 0;
    progressRing.style.stroke = 'var(--accent-blue)';

    timerInterval = setInterval(() => {
        if (isTimerPaused) return;

        timeLeft--;
        timerText.textContent = timeLeft;

        // Visual warning at 5s
        if (timeLeft <= 5 && timeLeft > 0) {
            timerText.classList.add('warning');
            progressRing.style.stroke = '#ef4444';
            sounds.playTick();
        }

        // Calculate progress percentage
        const progress = timeLeft / app.timeLimit;
        const offset = circumference - (progress * circumference);
        progressRing.style.strokeDashoffset = offset;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerText.textContent = '⏰';
            statusMsg.innerHTML = '⏰ TIEMPO TERMINADO';
            statusMsg.classList.add('finished');
            sounds.playTimeUp();
        }
    }, 1000);
}

// Next Message action (called by animator next button or manual completion)
function completeActiveApp() {
    clearInterval(countdownInterval);
    clearInterval(timerInterval);
    
    if (selectedApp) {
        selectedApp.status = 'read';
    }

    if (selectedApp && selectedApp.id === 'x-test') {
        selectedApp.status = 'unread'; // Reset test status so it can be re-run
        showScreen('menu');
        renderAppGrid();
        renderAnimatorPanel();
        return;
    }

    // Check if all apps are read
    const allCompleted = APPS_DATA.every(app => app.status === 'read');

    if (allCompleted) {
        setTimeout(() => {
            showScreen('final');
            sounds.playCelebration();
            startConfetti();
        }, 600);
    } else {
        showScreen('menu');
        renderAppGrid();
    }

    // Sync Animator state list
    renderAnimatorPanel();
}

// Reset Game
function resetAllGame() {
    APPS_DATA.forEach(app => {
        app.status = 'unread';
    });
    
    // Clear intervals
    clearInterval(countdownInterval);
    clearInterval(timerInterval);
    
    // Go to welcome
    showScreen('welcome');
    renderAppGrid();
    renderAnimatorPanel();
    
    // Close panel
    const panel = document.getElementById('animator-panel');
    if (panel) panel.classList.remove('open');
    animatorPanelOpen = false;
}

// --- ANIMATOR DASHBOARD LOGIC ---
function renderAnimatorPanel() {
    const listContainer = document.getElementById('cards-unlock-grid');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    APPS_DATA.forEach(app => {
        const btn = document.createElement('button');
        btn.className = `btn-card-toggle ${app.status === 'read' ? 'completed' : ''}`;
        btn.innerHTML = `${app.name} (${app.status === 'read' ? 'Leído' : 'Pendiente'})`;
        
        btn.addEventListener('click', () => {
            sounds.playClick();
            app.status = app.status === 'read' ? 'unread' : 'read';
            btn.className = `btn-card-toggle ${app.status === 'read' ? 'completed' : ''}`;
            btn.innerHTML = `${app.name} (${app.status === 'read' ? 'Leído' : 'Pendiente'})`;
            renderAppGrid();
        });

        listContainer.appendChild(btn);
    });
}

// Set up UI Event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Next msg trigger
    document.getElementById('btn-next-msg').addEventListener('click', () => {
        sounds.playClick();
        completeActiveApp();
    });

    // Panel controls
    const togglePanelBtn = document.getElementById('animator-panel-toggle');
    const panel = document.getElementById('animator-panel');
    const closePanelBtn = document.getElementById('panel-close');

    if (togglePanelBtn && panel) {
        togglePanelBtn.addEventListener('click', () => {
            sounds.playClick();
            animatorPanelOpen = !animatorPanelOpen;
            panel.classList.toggle('open', animatorPanelOpen);
        });
    }

    if (closePanelBtn && panel) {
        closePanelBtn.addEventListener('click', () => {
            sounds.playClick();
            animatorPanelOpen = false;
            panel.classList.remove('open');
        });
    }

    // Play/Pause inside animator panel
    const btnPause = document.getElementById('panel-pause');
    const btnResume = document.getElementById('panel-resume');
    
    if (btnPause) {
        btnPause.addEventListener('click', () => {
            sounds.playClick();
            isTimerPaused = true;
            btnPause.classList.add('active-pause');
            btnResume.classList.remove('active-play');
        });
    }
    
    if (btnResume) {
        btnResume.addEventListener('click', () => {
            sounds.playClick();
            isTimerPaused = false;
            btnResume.classList.add('active-play');
            btnPause.classList.remove('active-pause');
        });
    }

    // Force Next inside animator panel
    const btnForceNext = document.getElementById('panel-next');
    if (btnForceNext) {
        btnForceNext.addEventListener('click', () => {
            sounds.playClick();
            if (currentScreen === 'chat') {
                completeActiveApp();
            }
        });
    }

    // Force Reset inside animator panel
    const btnForceReset = document.getElementById('panel-reset');
    if (btnForceReset) {
        btnForceReset.addEventListener('click', () => {
            sounds.playClick();
            resetAllGame();
        });
    }

    // Start everything
    initGame();
});

// --- CONFETTI ANIMATION (Canvas-based) ---
let confettiAnimationId = null;
function startConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;

    const colors = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#ec4899', '#fffc00'];
    const confettiCount = 100;
    const confetti = [];

    for (let i = 0; i < confettiCount; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            size: Math.random() * 6 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            speed: Math.random() * 3 + 2,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 4 - 2
        });
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        confetti.forEach(c => {
            ctx.fillStyle = c.color;
            ctx.beginPath();
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate((c.rotation * Math.PI) / 180);
            ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size);
            ctx.restore();

            c.y += c.speed;
            c.rotation += c.rotationSpeed;

            if (c.y > canvas.height) {
                c.y = -10;
                c.x = Math.random() * canvas.width;
            }
        });

        if (currentScreen === 'final') {
            confettiAnimationId = requestAnimationFrame(draw);
        }
    }

    draw();
}
