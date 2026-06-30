// ============================================
// GLOBAL VARIABLES AND STATE
// ============================================

// Category mapping for display names and collection names
const CATEGORIES = {
    'comida': { name: 'Comida', emoji: '🍔', collection: 'comida' },
    'juegos': { name: 'Juegos', emoji: '🎮', collection: 'juegos' },
    'al_aire_libre': { name: 'Al Aire Libre', emoji: '🌳', collection: 'al_aire_libre' },
    'trends': { name: 'Trends', emoji: '📈', collection: 'trends' },
    'charlas_incómodas': { name: 'Charlas Incómodas', emoji: '🤫', collection: 'charlas_incómodas' },
    'charlas_profundas': { name: 'Charlas Profundas', emoji: '🧠', collection: 'charlas_profundas' },
    'videos': { name: 'Videos', emoji: '🎬', collection: 'videos' },
    'intimidad': { name: 'Intimidad', emoji: '🔥', collection: 'intimidad' },
    'planes_a_futuro': { name: 'Planes a Futuro', emoji: '🔮', collection: 'planes_a_futuro' }
};

// Valid prefixes for automatic routing
const VALID_PREFIXES = [
    'Comida', 'Juegos', 'Al aire libre', 'Trends', 
    'Charlas incómodas', 'Charlas profundas', 'Videos', 
    'Intimidad', 'Planes a futuro'
];

// Current state
let currentCategory = null;
let currentDay = null;
let importantTalkEnabled = false;

// Cache for category data
const categoryDataCache = {};

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Initialize time dropdowns
    initializeTimeDropdowns();
    
    // Set up event listeners
    setupEventListeners();
    
    // Load weekly planner summaries
    loadWeeklyPlannerSummaries();
}

function initializeTimeDropdowns() {
    const startTimeSelect = document.getElementById('startTime');
    const endTimeSelect = document.getElementById('endTime');
    
    for (let hour = 0; hour < 24; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
            const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            const option1 = new Option(timeStr, timeStr);
            const option2 = new Option(timeStr, timeStr);
            startTimeSelect.add(option1);
            endTimeSelect.add(option2);
        }
    }
    
    // Set default values
    startTimeSelect.value = '18:00';
    endTimeSelect.value = '22:00';
}

function setupEventListeners() {
    // Main input changes
    const mainInput = document.getElementById('mainInput');
    mainInput.addEventListener('input', handleInputChange);
    
    // Submit button
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.addEventListener('click', handleSubmit);
    
    // Activity category change
    const activityCategory = document.getElementById('activityCategory');
    activityCategory.addEventListener('change', handleActivityCategoryChange);
}

// ============================================
// INTELLIGENT INPUT ROUTING
// ============================================

function handleInputChange(e) {
    const text = e.target.value;
    const categoryHelper = document.getElementById('categoryHelper');
    
    // Check if text starts with a valid prefix
    const prefixMatch = VALID_PREFIXES.find(prefix => 
        text.toLowerCase().startsWith(prefix.toLowerCase() + ':')
    );
    
    if (prefixMatch) {
        // Auto-detect category - hide helper
        categoryHelper.classList.add('hidden');
        currentCategory = mapPrefixToCategory(prefixMatch);
    } else if (text.trim() === '') {
        // Empty input - hide helper
        categoryHelper.classList.add('hidden');
        currentCategory = null;
    } else {
        // No valid prefix - show helper
        categoryHelper.classList.remove('hidden');
        currentCategory = null;
    }
}

function mapPrefixToCategory(prefix) {
    const prefixMap = {
        'Comida': 'comida',
        'Juegos': 'juegos',
        'Al aire libre': 'al_aire_libre',
        'Trends': 'trends',
        'Charlas incómodas': 'charlas_incómodas',
        'Charlas profundas': 'charlas_profundas',
        'Videos': 'videos',
        'Intimidad': 'intimidad',
        'Planes a futuro': 'planes_a_futuro'
    };
    return prefixMap[prefix];
}


async function handleSubmit() {
    const mainInput = document.getElementById('mainInput');
    const categorySelect = document.getElementById('categorySelect');
    let text = mainInput.value.trim();
    let category = currentCategory;
    
    // If no auto-detected category, use dropdown selection
    if (!category) {
        category = categorySelect.value;
        if (!category) {
            showToast('Por favor selecciona una categoría');
            return;
        }
    }
    
    // Extract content if using prefix format
    const prefixMatch = VALID_PREFIXES.find(prefix => 
        text.toLowerCase().startsWith(prefix.toLowerCase() + ':')
    );
    if (prefixMatch) {
        text = text.substring(prefixMatch.length + 1).trim();
    }
    
    if (!text) {
        showToast('Por favor escribe algo');
        return;
    }
    
    showLoading(true);
    
    try {
        // Save to Firestore
        await saveToFirestore(category, text);
        
        // Clear inputs
        mainInput.value = '';
        categorySelect.value = '';
        document.getElementById('categoryHelper').classList.add('hidden');
        currentCategory = null;
        
        // Clear cache for this category
        delete categoryDataCache[category];
        
        showToast('¡Guardado exitosamente! 💾');
    } catch (error) {
        console.error('Error saving:', error);
        showToast('Error al guardar. Por favor intenta de nuevo.');
    }
    
    showLoading(false);
}

// ============================================
// FIREBASE OPERATIONS
// ============================================


async function saveToFirestore(category, text) {
    const collectionName = CATEGORIES[category].collection;
    
    const docData = {
        text: text,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        isLink: isUrl(text)
    };
    
    await db.collection(collectionName).add(docData);
}

function isUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

async function getCategoryData(category) {
    // Check cache first
    if (categoryDataCache[category]) {
        return categoryDataCache[category];
    }
    
    const collectionName = CATEGORIES[category].collection;
    const snapshot = await db.collection(collectionName)
        .orderBy('createdAt', 'desc')
        .get();
    
    const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));
    
    // Cache the data
    categoryDataCache[category] = data;
    return data;
}

// ============================================
// CATEGORY MODAL
// ============================================

async function openCategoryModal(category) {
    currentCategory = category;
    const modal = document.getElementById('categoryModal');
    const title = document.getElementById('modalTitle');
    const content = document.getElementById('modalContent');
    
    title.textContent = `${CATEGORIES[category].emoji} ${CATEGORIES[category].name}`;
    content.innerHTML = '<p class="text-cozy-muted text-center">Cargando...</p>';
    
    modal.classList.remove('hidden');
    
    try {
        const data = await getCategoryData(category);
        renderCategoryContent(content, data, category);
    } catch (error) {
        console.error('Error loading category:', error);
        content.innerHTML = '<p class="text-red-400 text-center">Error al cargar datos</p>';
    }
}

function renderCategoryContent(container, data, category) {
    if (data.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8">
                <div class="text-4xl mb-2">${CATEGORIES[category].emoji}</div>
                <p class="text-cozy-muted">No hay elementos guardados aún</p>
                <p class="text-sm text-cozy-muted/70 mt-1">Añade el primero usando el input de arriba</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = data.map(item => `
        <div class="bg-white/5 rounded-lg p-3 mb-2 border border-white/10">
            ${item.text ? `
                <p class="text-white mb-1">${item.text}</p>
            ` : ''}
            ${item.isLink && item.text ? `
                <a href="${item.text}" target="_blank" rel="noopener noreferrer" 
                   class="text-cozy-lavender hover:text-cozy-pink text-sm underline">
                    Abrir enlace 🔗
                </a>
            ` : ''}
            <button onclick="deleteItem('${category}', '${item.id}')" 
                    class="text-red-400 hover:text-red-300 text-xs mt-2 block">
                Eliminar
            </button>
        </div>
    `).join('');
}

async function deleteItem(category, itemId) {
    if (!confirm('¿Estás seguro de eliminar este elemento?')) {
        return;
    }
    
    showLoading(true);
    
    try {
        const collectionName = CATEGORIES[category].collection;
        await db.collection(collectionName).doc(itemId).delete();
        
        // Clear cache and reload
        delete categoryDataCache[category];
        await openCategoryModal(category);
        
        showToast('Elemento eliminado');
    } catch (error) {
        console.error('Error deleting:', error);
        showToast('Error al eliminar');
    }
    
    showLoading(false);
}

function closeCategoryModal() {
    document.getElementById('categoryModal').classList.add('hidden');
    currentCategory = null;
}

// ============================================
// WEEKLY PLANNER
// ============================================

function openWeeklyPlanner() {
    const modal = document.getElementById('weeklyPlannerModal');
    modal.classList.remove('hidden');
    loadWeeklyPlannerSummaries();
}

function closeWeeklyPlanner() {
    document.getElementById('weeklyPlannerModal').classList.add('hidden');
    backToWeekDays();
}

function backToWeekDays() {
    document.getElementById('weekDaysView').classList.remove('hidden');
    document.getElementById('dayPlannerView').classList.add('hidden');
    loadWeeklyPlannerSummaries();
}

async function loadWeeklyPlannerSummaries() {
    const days = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
    
    for (const day of days) {
        try {
            const doc = await db.collection('weekly_plans').doc(day).get();
            const summaryEl = document.getElementById(`${day}-summary`);
            
            if (doc.exists) {
                const plan = doc.data();
                summaryEl.textContent = `${plan.startTime} - ${plan.endTime}: ${plan.location || 'Sin lugar'}`;
                summaryEl.classList.remove('text-cozy-muted');
                summaryEl.classList.add('text-cozy-lavender');
            } else {
                summaryEl.textContent = 'Sin plan';
                summaryEl.classList.add('text-cozy-muted');
                summaryEl.classList.remove('text-cozy-lavender');
            }
        } catch (error) {
            console.error(`Error loading ${day} plan:`, error);
        }
    }
}

async function openDayPlanner(day) {
    currentDay = day;
    
    document.getElementById('weekDaysView').classList.add('hidden');
    document.getElementById('dayPlannerView').classList.remove('hidden');
    
    const dayTitle = document.getElementById('dayTitle');
    dayTitle.textContent = `Plan del ${day.charAt(0).toUpperCase() + day.slice(1)}`;
    
    // Load saved plan if exists
    await loadDayPlan(day);
    
    // Populate dropdowns
    await populatePlannerDropdowns();
}

async function loadDayPlan(day) {
    try {
        const doc = await db.collection('weekly_plans').doc(day).get();
        const savedSummary = document.getElementById('savedPlanSummary');
        const savedContent = document.getElementById('savedPlanContent');
        const planningForm = document.getElementById('planningForm');
        
        if (doc.exists) {
            const plan = doc.data();
            savedSummary.classList.remove('hidden');
            savedContent.innerHTML = `
                <p><strong>Hora:</strong> ${plan.startTime} - ${plan.endTime}</p>
                <p><strong>Lugar:</strong> ${plan.location || 'No especificado'}</p>
                <p><strong>Comida:</strong> ${plan.food || 'No especificado'}</p>
                <p><strong>Actividad:</strong> ${plan.activity || 'No especificado'}</p>
                <p><strong>Conversación:</strong> ${plan.deepConversation || 'No especificado'}</p>
                ${plan.importantTalk ? `<p><strong>Tema importante:</strong> ${plan.uncomfortableConversation || 'No especificado'}</p>` : ''}
            `;
            
            // Pre-fill form
            document.getElementById('startTime').value = plan.startTime || '18:00';
            document.getElementById('endTime').value = plan.endTime || '22:00';
            document.getElementById('locationManual').value = plan.locationManual || '';
            document.getElementById('food').value = plan.food || '';
            document.getElementById('activityCategory').value = plan.activityCategory || '';
            if (plan.activityCategory) {
                await handleActivityCategoryChange();
                document.getElementById('activityItem').value = plan.activityItem || '';
            }
            document.getElementById('deepConversation').value = plan.deepConversation || '';
            
            if (plan.importantTalk) {
                toggleImportantTalk(true);
                document.getElementById('uncomfortableConversation').value = plan.uncomfortableConversation || '';
            } else {
                toggleImportantTalk(false);
            }
        } else {
            savedSummary.classList.add('hidden');
            resetPlanningForm();
        }
    } catch (error) {
        console.error('Error loading day plan:', error);
    }
}

function resetPlanningForm() {
    document.getElementById('startTime').value = '18:00';
    document.getElementById('endTime').value = '22:00';
    document.getElementById('locationManual').value = '';
    document.getElementById('food').value = '';
    document.getElementById('activityCategory').value = '';
    document.getElementById('activityItem').classList.add('hidden');
    document.getElementById('deepConversation').value = '';
    toggleImportantTalk(false);
}

async function populatePlannerDropdowns() {
    // Location dropdown (Al Aire Libre)
    const locationSelect = document.getElementById('location');
    await populateDropdown(locationSelect, 'al_aire_libre');
    
    // Food dropdown (Comida)
    const foodSelect = document.getElementById('food');
    await populateDropdown(foodSelect, 'comida');
    
    // Deep conversation dropdown (Charlas Profundas)
    const deepConversationSelect = document.getElementById('deepConversation');
    await populateDropdown(deepConversationSelect, 'charlas_profundas');
    
    // Uncomfortable conversation dropdown (Charlas Incómodas)
    const uncomfortableConversationSelect = document.getElementById('uncomfortableConversation');
    await populateDropdown(uncomfortableConversationSelect, 'charlas_incómodas');
}

async function populateDropdown(selectElement, category) {
    // Clear existing options (keep first one)
    const firstOption = selectElement.options[0];
    selectElement.innerHTML = '';
    selectElement.add(firstOption);
    
    try {
        const data = await getCategoryData(category);
        data.forEach(item => {
            if (item.text) {
                const option = new Option(item.text, item.text);
                selectElement.add(option);
            }
        });
    } catch (error) {
        console.error(`Error loading ${category} for dropdown:`, error);
    }
}

async function handleActivityCategoryChange() {
    const categorySelect = document.getElementById('activityCategory');
    const itemSelect = document.getElementById('activityItem');
    const selectedCategory = categorySelect.value;
    
    if (!selectedCategory) {
        itemSelect.classList.add('hidden');
        return;
    }
    
    itemSelect.classList.remove('hidden');
    
    // Clear existing options
    itemSelect.innerHTML = '<option value="">-- Seleccionar actividad --</option>';
    
    try {
        const data = await getCategoryData(selectedCategory);
        data.forEach(item => {
            if (item.text) {
                const option = new Option(item.text, item.text);
                itemSelect.add(option);
            }
        });
    } catch (error) {
        console.error('Error loading activity items:', error);
    }
}

function toggleImportantTalk(enabled) {
    importantTalkEnabled = enabled;
    const yesBtn = document.getElementById('importantTalkYes');
    const noBtn = document.getElementById('importantTalkNo');
    const dropdown = document.getElementById('uncomfortableConversation');
    
    if (enabled) {
        yesBtn.classList.add('border-cozy-pink');
        noBtn.classList.remove('border-cozy-pink');
        dropdown.classList.remove('hidden');
    } else {
        yesBtn.classList.remove('border-cozy-pink');
        noBtn.classList.add('border-cozy-pink');
        dropdown.classList.add('hidden');
    }
}

async function saveDayPlan() {
    if (!currentDay) return;
    
    const plan = {
        startTime: document.getElementById('startTime').value,
        endTime: document.getElementById('endTime').value,
        location: document.getElementById('location').value || null,
        locationManual: document.getElementById('locationManual').value || null,
        food: document.getElementById('food').value || null,
        activityCategory: document.getElementById('activityCategory').value || null,
        activityItem: document.getElementById('activityItem').value || null,
        deepConversation: document.getElementById('deepConversation').value || null,
        importantTalk: importantTalkEnabled,
        uncomfortableConversation: importantTalkEnabled ? document.getElementById('uncomfortableConversation').value || null : null,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    showLoading(true);
    
    try {
        await db.collection('weekly_plans').doc(currentDay).set(plan, { merge: true });
        
        // Update summary
        await loadDayPlan(currentDay);
        await loadWeeklyPlannerSummaries();
        
        showToast('¡Plan guardado exitosamente! 💾');
    } catch (error) {
        console.error('Error saving plan:', error);
        showToast('Error al guardar el plan');
    }
    
    showLoading(false);
}

// ============================================
// UI HELPERS
// ============================================

function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (show) {
        overlay.classList.remove('hidden');
    } else {
        overlay.classList.add('hidden');
    }
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.classList.remove('translate-y-full', 'opacity-0');
    
    setTimeout(() => {
        toast.classList.add('translate-y-full', 'opacity-0');
    }, 3000);
}

// Close modals on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeCategoryModal();
        closeWeeklyPlanner();
    }
});

// Close modals on backdrop click
document.getElementById('categoryModal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('categoryModal')) {
        closeCategoryModal();
    }
});

document.getElementById('weeklyPlannerModal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('weeklyPlannerModal')) {
        closeWeeklyPlanner();
    }
});

// ============================================
// ROMANTIC BACKGROUND ANIMATIONS
// ============================================

const canvas = document.getElementById('romanceCanvas');
const ctx = canvas.getContext('2d');

let animationId;
let floatingHearts = [];
let explosionParticles = [];
let airplane = null;

// Canvas setup
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Floating Heart class
class FloatingHeart {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + 20;
        this.size = Math.random() * 15 + 10;
        this.speedY = Math.random() * 1 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.5 + 0.3;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;
        
        // Pastel pink and soft red colors
        const colors = [
            'rgba(233, 69, 96, ',  // cozy-pink
            'rgba(199, 125, 255, ',  // cozy-lavender
            'rgba(255, 182, 193, ',  // light pink
            'rgba(255, 105, 180, ',  // hot pink
        ];
        this.colorPrefix = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        this.y -= this.speedY;
        this.x += this.speedX;
        this.rotation += this.rotationSpeed;

        if (this.y < -50) {
            this.reset();
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.colorPrefix + this.opacity + ')';
        
        // Draw heart shape
        ctx.beginPath();
        const topCurveHeight = this.size * 0.3;
        ctx.moveTo(0, topCurveHeight);
        ctx.bezierCurveTo(
            0, 0,
            -this.size / 2, 0,
            -this.size / 2, topCurveHeight
        );
        ctx.bezierCurveTo(
            -this.size / 2, this.size / 2,
            0, this.size * 0.8,
            0, this.size
        );
        ctx.bezierCurveTo(
            0, this.size * 0.8,
            this.size / 2, this.size / 2,
            this.size / 2, topCurveHeight
        );
        ctx.bezierCurveTo(
            this.size / 2, 0,
            0, 0,
            0, topCurveHeight
        );
        ctx.fill();
        ctx.restore();
    }
}

// Explosion Particle class
class ExplosionParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 8 + 4;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 2;
        this.speedX = Math.cos(angle) * speed;
        this.speedY = Math.sin(angle) * speed;
        this.opacity = 1;
        this.decay = Math.random() * 0.02 + 0.01;
        this.gravity = 0.1;
        
        const colors = [
            'rgba(233, 69, 96, ',
            'rgba(199, 125, 255, ',
            'rgba(255, 182, 193, ',
        ];
        this.colorPrefix = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += this.gravity;
        this.opacity -= this.decay;
    }

    draw() {
        if (this.opacity <= 0) return;
        
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.colorPrefix + this.opacity + ')';
        
        // Draw small heart
        ctx.beginPath();
        const size = this.size;
        const topCurveHeight = size * 0.3;
        ctx.translate(this.x, this.y);
        ctx.moveTo(0, topCurveHeight);
        ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
        ctx.bezierCurveTo(-size / 2, size / 2, 0, size * 0.8, 0, size);
        ctx.bezierCurveTo(0, size * 0.8, size / 2, size / 2, size / 2, topCurveHeight);
        ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
        ctx.fill();
        ctx.restore();
    }
}

// Love Airplane class
class LoveAirplane {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = -150;
        this.y = Math.random() * 100 + 30;
        this.speed = Math.random() * 1.5 + 1;
        this.opacity = 0;
        this.fadeIn = true;
        this.bannerText = "No olvides que somos equipo y estamos juntos";
        this.active = false;
    }

    activate() {
        this.reset();
        this.active = true;
    }

    update() {
        if (!this.active) return;

        this.x += this.speed;

        // Fade in
        if (this.fadeIn && this.opacity < 1) {
            this.opacity += 0.02;
            if (this.opacity >= 1) {
                this.opacity = 1;
                this.fadeIn = false;
            }
        }

        // Fade out when leaving screen
        if (this.x > canvas.width + 200) {
            this.opacity -= 0.02;
            if (this.opacity <= 0) {
                this.active = false;
            }
        }
    }

    draw() {
        if (!this.active || this.opacity <= 0) return;

        ctx.save();
        ctx.globalAlpha = this.opacity;

        // Draw airplane (minimalist style)
        ctx.fillStyle = '#e94560';
        ctx.strokeStyle = '#e94560';
        ctx.lineWidth = 2;

        // Airplane body
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + 40, this.y + 10);
        ctx.lineTo(this.x + 40, this.y + 20);
        ctx.lineTo(this.x, this.y + 30);
        ctx.lineTo(this.x + 10, this.y + 15);
        ctx.closePath();
        ctx.fill();

        // Wings
        ctx.beginPath();
        ctx.moveTo(this.x + 15, this.y + 12);
        ctx.lineTo(this.x + 25, this.y);
        ctx.lineTo(this.x + 35, this.y + 12);
        ctx.stroke();

        // Banner
        ctx.fillStyle = 'rgba(233, 69, 96, 0.9)';
        ctx.fillRect(this.x + 50, this.y + 5, 200, 20);
        
        // Banner text
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Inter, sans-serif';
        ctx.fillText(this.bannerText, this.x + 60, this.y + 19);

        ctx.restore();
    }
}

// Initialize floating hearts
function initFloatingHearts() {
    const heartCount = Math.min(15, Math.floor(canvas.width / 50)); // Responsive count
    for (let i = 0; i < heartCount; i++) {
        const heart = new FloatingHeart();
        heart.y = Math.random() * canvas.height; // Start at random positions
        floatingHearts.push(heart);
    }
}

// Click/tap explosion
function createExplosion(x, y) {
    const particleCount = Math.min(20, Math.floor(canvas.width / 30));
    for (let i = 0; i < particleCount; i++) {
        explosionParticles.push(new ExplosionParticle(x, y));
    }
}

// Animation loop
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update and draw floating hearts
    floatingHearts.forEach(heart => {
        heart.update();
        heart.draw();
    });

    // Update and draw explosion particles
    explosionParticles = explosionParticles.filter(p => p.opacity > 0);
    explosionParticles.forEach(particle => {
        particle.update();
        particle.draw();
    });

    // Update and draw airplane
    if (airplane) {
        airplane.update();
        airplane.draw();
    }

    animationId = requestAnimationFrame(animate);
}

// Click event for explosion
document.addEventListener('click', (e) => {
    createExplosion(e.clientX, e.clientY);
});

// Touch event for mobile
document.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    createExplosion(touch.clientX, touch.clientY);
});

// Initialize airplane timer
function scheduleAirplane() {
    const delay = Math.random() * 60000 + 120000; // 2-3 minutes
    setTimeout(() => {
        if (airplane) {
            airplane.activate();
        }
        scheduleAirplane();
    }, delay);
}

// Start animations
initFloatingHearts();
airplane = new LoveAirplane();
scheduleAirplane();
animate();
