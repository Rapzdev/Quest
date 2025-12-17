// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyDUt3iOAfreKxDKYZrp8oqWUeJn3ZboKsA",
    authDomain: "questmebruh.firebaseapp.com",
    databaseURL: "https://questmebruh-default-rtdb.firebaseio.com",
    projectId: "questmebruh",
    storageBucket: "questmebruh.firebasestorage.app",
    messagingSenderId: "515695208386",
    appId: "1:515695208386:web:502fc5bfc7583163f1d85b",
    measurementId: "G-RDGR6CWKLY"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

let currentUser = null;
let currentAgency = null;

// ============ AUTH STATE ============
auth.onAuthStateChanged(user => {
    if (user) {
        currentUser = user;
        console.log('✅ User logged in:', user.uid);
        showMainPage();
        loadUserData();
        loadAgencies();
    } else {
        currentUser = null;
        console.log('❌ No user logged in');
    }
});

// ============ NAVIGATION ============
function goToLanding() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('landingPage').classList.add('active');
}

function goToAuth(type) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('authPage').classList.add('active');
    if (type === 'login') {
        switchAuthTab('login');
    } else {
        switchAuthTab('register');
    }
}

function showMainPage() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('mainPage').classList.add('active');
}

// ============ AUTH FUNCTIONS ============
function switchAuthTab(type) {
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (type === 'login') {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        document.getElementById('loginError').textContent = '';
    } else {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
        document.getElementById('regError').textContent = '';
    }
}

async function registerUser() {
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const errorMsg = document.getElementById('regError');

    errorMsg.textContent = '';

    if (!username || !password) {
        errorMsg.textContent = '❌ Sila isi semua ruang';
        return;
    }

    if (username.length < 3) {
        errorMsg.textContent = '❌ Username minimum 3 huruf';
        return;
    }

    if (password !== confirmPassword) {
        errorMsg.textContent = '❌ Password tidak sama';
        return;
    }

    if (password.length < 6) {
        errorMsg.textContent = '❌ Password minimum 6 huruf';
        return;
    }

    try {
        const email = username.toLowerCase() + '@questme.app';
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        
        await db.ref('users/' + userCredential.user.uid).set({
            username: username,
            trophies: 0,
            createdAt: Date.now()
        });

        console.log('✅ User registered:', username);
    } catch (error) {
        console.error('Registration error:', error);
        if (error.code === 'auth/email-already-in-use') {
            errorMsg.textContent = '❌ Username sudah digunakan';
        } else {
            errorMsg.textContent = '❌ ' + error.message;
        }
    }
}

async function loginUser() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorMsg = document.getElementById('loginError');

    errorMsg.textContent = '';

    if (!username || !password) {
        errorMsg.textContent = '❌ Sila isi semua ruang';
        return;
    }

    try {
        const email = username.toLowerCase() + '@questme.app';
        await auth.signInWithEmailAndPassword(email, password);
        console.log('✅ User logged in');
    } catch (error) {
        console.error('Login error:', error);
        if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
            errorMsg.textContent = '❌ Username atau password salah';
        } else {
            errorMsg.textContent = '❌ ' + error.message;
        }
    }
}

function logoutUser() {
    if (confirm('Adakah anda pasti mahu logout?')) {
        auth.signOut().then(() => {
            goToLanding();
        });
    }
}

// ============ USER DATA ============
async function loadUserData() {
    try {
        const snapshot = await db.ref('users/' + currentUser.uid).once('value');
        const userData = snapshot.val();
        
        if (userData) {
            document.getElementById('usernameDisplay').textContent = userData.username;
            updateTrophyDisplay(userData.trophies || 0);
        }
    } catch (error) {
        console.error('Error loading user data:', error);
    }
}

function updateTrophyDisplay(count) {
    const trophyCount = document.getElementById('trophyCount');
    const trophyDisplay = document.getElementById('trophyDisplay');
    
    trophyCount.textContent = count;
    trophyDisplay.className = 'trophy-display';
    
    if (count >= 50) trophyDisplay.classList.add('trophy-diamond');
    else if (count >= 30) trophyDisplay.classList.add('trophy-platinum');
    else if (count >= 20) trophyDisplay.classList.add('trophy-gold');
    else if (count >= 10) trophyDisplay.classList.add('trophy-silver');
    else if (count >= 1) trophyDisplay.classList.add('trophy-bronze');
}

// ============ TAB SWITCHING ============
function switchTab(tabName) {
    document.querySelectorAll('.main-tab').forEach(t => t.classList.remove('active'));
    event.target.closest('.main-tab').classList.add('active');
    
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    if (tabName === 'agencies') {
        document.getElementById('agenciesTab').classList.add('active');
        loadAgencies();
    } else if (tabName === 'public') {
        document.getElementById('publicTab').classList.add('active');
        loadPublicRiddles();
    } else if (tabName === 'history') {
        document.getElementById('historyTab').classList.add('active');
        loadHistory();
    }
}

// ============ AGENCY FUNCTIONS ============
function showCreateAgency() {
    document.getElementById('createAgencyForm').style.display = 'block';
    document.getElementById('agencyError').textContent = '';
    document.getElementById('agencySuccess').textContent = '';
}

function hideCreateAgency() {
    document.getElementById('createAgencyForm').style.display = 'none';
    document.getElementById('agencyName').value = '';
    document.getElementById('agencyDesc').value = '';
}

async function createAgency() {
    const name = document.getElementById('agencyName').value.trim();
    const desc = document.getElementById('agencyDesc').value.trim();
    const errorMsg = document.getElementById('agencyError');
    const successMsg = document.getElementById('agencySuccess');

    errorMsg.textContent = '';
    successMsg.textContent = '';

    if (!name) {
        errorMsg.textContent = '❌ Sila masukkan nama agency';
        return;
    }

    if (name.length < 3) {
        errorMsg.textContent = '❌ Nama agency minimum 3 huruf';
        return;
    }

    try {
        const userData = (await db.ref('users/' + currentUser.uid).once('value')).val();
        const code = generateCode();
        
        const agencyRef = db.ref('agencies').push();
        await agencyRef.set({
            name: name,
            description: desc || '',
            code: code,
            adminId: currentUser.uid,
            adminName: userData.username,
            createdAt: Date.now(),
            members: {
                [currentUser.uid]: {
                    username: userData.username,
                    role: 'admin',
                    joinedAt: Date.now()
                }
            }
        });

        successMsg.textContent = '✅ Agency berjaya dibuat!';
        console.log('✅ Agency created:', code);
        
        setTimeout(() => {
            hideCreateAgency();
            loadAgencies();
        }, 2000);
    } catch (error) {
        console.error('Error creating agency:', error);
        errorMsg.textContent = '❌ Gagal membuat agency';
    }
}

function generateCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

async function loadAgencies() {
    const agencyList = document.getElementById('agencyList');
    const noAgencies = document.getElementById('noAgencies');
    
    agencyList.innerHTML = '<p style="color: white; text-align: center;">⏳ Memuatkan...</p>';
    noAgencies.style.display = 'none';

    try {
        const snapshot = await db.ref('agencies').once('value');
        agencyList.innerHTML = '';
        let hasAgencies = false;

        snapshot.forEach(childSnapshot => {
            const agency = childSnapshot.val();
            const agencyId = childSnapshot.key;

            if (agency.members && agency.members[currentUser.uid]) {
                hasAgencies = true;
                const card = createAgencyCard(agency, agencyId);
                agencyList.appendChild(card);
            }
        });

        noAgencies.style.display = hasAgencies ? 'none' : 'block';
    } catch (error) {
        console.error('Error loading agencies:', error);
    }
}

function createAgencyCard(agency, agencyId) {
    const card = document.createElement('div');
    card.className = 'agency-card';
    card.onclick = () => openAgency(agencyId);

    const memberCount = agency.members ? Object.keys(agency.members).length : 0;
    const isAdmin = agency.adminId === currentUser.uid;

    card.innerHTML = `
        <div class="agency-header">
            <span class="agency-name">🏢 ${agency.name}</span>
            ${isAdmin ? '<span class="agency-code">ADMIN</span>' : ''}
        </div>
        ${agency.description ? `<div class="agency-desc">${agency.description}</div>` : ''}
        <div class="agency-meta">
            <span>👥 ${memberCount} ahli</span>
            <span class="agency-code">${agency.code}</span>
        </div>
    `;

    return card;
}

async function openAgency(agencyId) {
    currentAgency = agencyId;
    
    try {
        const snapshot = await db.ref('agencies/' + agencyId).once('value');
        const agency = snapshot.val();

        document.getElementById('roomName').textContent = agency.name;
        document.getElementById('roomCode').textContent = 'Code: ' + agency.code;

        // Show/hide admin tab
        const adminTab = document.querySelector('.admin-only');
        if (agency.adminId === currentUser.uid) {
            adminTab.style.display = 'flex';
        } else {
            adminTab.style.display = 'none';
        }

        // Switch to agency room
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        document.getElementById('agencyRoomTab').classList.add('active');

        loadRoomQuestions();
        loadMembers();
    } catch (error) {
        console.error('Error opening agency:', error);
    }
}

function backToAgencies() {
    currentAgency = null;
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.getElementById('agenciesTab').classList.add('active');
}

function shareAgency() {
    const code = document.getElementById('roomCode').textContent.replace('Code: ', '');
    
    if (navigator.share) {
        navigator.share({
            title: 'Join QuestMe Agency',
            text: `Join agency saya di QuestMe! Code: ${code}`
        });
    } else {
        navigator.clipboard.writeText(code);
        alert('Code disalin: ' + code);
    }
}

// ============ ROOM TABS ============
function switchRoomTab(tabName) {
    document.querySelectorAll('.room-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    document.querySelectorAll('.room-tab-content').forEach(c => c.classList.remove('active'));
    
    if (tabName === 'questions') {
        document.getElementById('roomQuestionsTab').classList.add('active');
        loadRoomQuestions();
    } else if (tabName === 'members') {
        document.getElementById('roomMembersTab').classList.add('active');
        loadMembers();
    } else if (tabName === 'create') {
        document.getElementById('roomCreateTab').classList.add('active');
    }
}

// ============ ROOM QUESTIONS ============
async function loadRoomQuestions() {
    const list = document.getElementById('roomQuestionsList');
    const noQuestions = document.getElementById('noRoomQuestions');
    
    list.innerHTML = '<p style="color: white; text-align: center;">⏳ Memuatkan...</p>';
    noQuestions.style.display = 'none';

    db.ref('riddles').orderByChild('agencyId').equalTo(currentAgency).on('value', snapshot => {
        list.innerHTML = '';
        let hasQuestions = false;

        const riddles = [];
        snapshot.forEach(childSnapshot => {
            riddles.push({
                id: childSnapshot.key,
                data: childSnapshot.val()
            });
        });

        riddles.sort((a, b) => b.data.createdAt - a.data.createdAt);

        riddles.forEach(({ id, data }) => {
            if (data.active && data.winnerCount < 3) {
                hasQuestions = true;
                const card = createRiddleCard(data, id);
                list.appendChild(card);
            }
        });

        noQuestions.style.display = hasQuestions ? 'none' : 'block';
    });
}

async function createRoomQuestion() {
    const question = document.getElementById('roomQuestion').value.trim();
    const answer = document.getElementById('roomAnswer').value.trim();
    const errorMsg = document.getElementById('roomQuestionError');
    const successMsg = document.getElementById('roomQuestionSuccess');

    errorMsg.textContent = '';
    successMsg.textContent = '';

    if (!question || !answer) {
        errorMsg.textContent = '❌ Sila isi semua ruang';
        return;
    }

    if (question.length < 10) {
        errorMsg.textContent = '❌ Soalan minimum 10 huruf';
        return;
    }

    try {
        const userData = (await db.ref('users/' + currentUser.uid).once('value')).val();
        
        const riddleRef = db.ref('riddles').push();
        await riddleRef.set({
            question: question,
            answer: answer.toLowerCase(),
            authorId: currentUser.uid,
            authorName: userData.username,
            agencyId: currentAgency,
            createdAt: Date.now(),
            winners: {},
            winnerCount: 0,
            active: true
        });

        document.getElementById('roomQuestion').value = '';
        document.getElementById('roomAnswer').value = '';
        successMsg.textContent = '✅ Soalan berjaya dibuat!';

        setTimeout(() => {
            successMsg.textContent = '';
            switchRoomTab('questions');
            document.querySelectorAll('.room-tab')[0].click();
        }, 2000);
    } catch (error) {
        console.error('Error creating question:', error);
        errorMsg.textContent = '❌ Gagal membuat soalan';
    }
}

// ============ MEMBERS ============
async function loadMembers() {
    const list = document.getElementById('membersList');
    
    try {
        const snapshot = await db.ref('agencies/' + currentAgency + '/members').once('value');
        list.innerHTML = '';

        const members = [];
        snapshot.forEach(childSnapshot => {
            members.push({
                uid: childSnapshot.key,
                data: childSnapshot.val()
            });
        });

        members.sort((a, b) => {
            if (a.data.role === 'admin') return -1;
            if (b.data.role === 'admin') return 1;
            return b.data.joinedAt - a.data.joinedAt;
        });

        members.forEach(({ uid, data }) => {
            const card = document.createElement('div');
            card.className = 'member-card';
            card.innerHTML = `
                <div class="member-info">
                    <span style="font-size: 2em;">👤</span>
                    <span style="font-size: 1.2em; font-weight: 600;">${data.username}</span>
                </div>
                ${data.role === 'admin' ? '<span class="member-badge">ADMIN</span>' : ''}
            `;
            list.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading members:', error);
    }
}

// ============ PUBLIC RIDDLES ============
function showCreatePublic() {
    document.getElementById('createPublicForm').style.display = 'block';
}

function hideCreatePublic() {
    document.getElementById('createPublicForm').style.display = 'none';
    document.getElementById('publicQuestion').value = '';
    document.getElementById('publicAnswer').value = '';
}

async function createPublicQuestion() {
    const question = document.getElementById('publicQuestion').value.trim();
    const answer = document.getElementById('publicAnswer').value.trim();
    const errorMsg = document.getElementById('publicError');
    const successMsg = document.getElementById('publicSuccess');

    errorMsg.textContent = '';
    successMsg.textContent = '';

    if (!question || !answer) {
        errorMsg.textContent = '❌ Sila isi semua ruang';
        return;
    }

    if (question.length < 10) {
        errorMsg.textContent = '❌ Soalan minimum 10 huruf';
        return;
    }

    try {
        const userData = (await db.ref('users/' + currentUser.uid).once('value')).val();
        
        const riddleRef = db.ref('riddles').push();
        await riddleRef.set({
            question: question,
            answer: answer.toLowerCase(),
            authorId: currentUser.uid,
            authorName: userData.username,
            agencyId: null,
            createdAt: Date.now(),
            winners: {},
            winnerCount: 0,
            active: true
        });

        hideCreatePublic();
        successMsg.textContent = '✅ Soalan awam berjaya dibuat!';
        setTimeout(() => {
            successMsg.textContent = '';
            loadPublicRiddles();
        }, 2000);
    } catch (error) {
        console.error('Error creating public question:', error);
        errorMsg.textContent = '❌ Gagal membuat soalan';
    }
}

function loadPublicRiddles() {
    const list = document.getElementById('publicRiddlesList');
    const noRiddles = document.getElementById('noPublicRiddles');
    
    list.innerHTML = '<p style="color: white; text-align: center;">⏳ Memuatkan...</p>';
    noRiddles.style.display = 'none';

    db.ref('riddles').on('value', snapshot => {
        list.innerHTML = '';
        let hasRiddles = false;

        const riddles = [];
        snapshot.forEach(childSnapshot => {
            const riddle = childSnapshot.val();
            if (!riddle.agencyId && riddle.active && riddle.authorId !== currentUser.uid && riddle.winnerCount < 3) {
                riddles.push({
                    id: childSnapshot.key,
                    data: riddle
                });
            }
        });

        riddles.sort((a, b) => b.data.createdAt - a.data.createdAt);

        riddles.forEach(({ id, data }) => {
            hasRiddles = true;
            const card = createRiddleCard(data, id);
            list.appendChild(card);
        });

        noRiddles.style.display = hasRiddles ? 'none' : 'block';
    });
}

function createRiddleCard(riddle, riddleId) {
    const card = document.createElement('div');
    card.className = 'riddle-card';

    const hasAnswered = riddle.winners && riddle.winners[currentUser.uid];

    card.innerHTML = `
        <div class="riddle-header">
            <span class="riddle-author">👤 ${riddle.authorName}</span>
            <span class="riddle-status">🏆 ${riddle.winnerCount}/3</span>
        </div>
        <div class="riddle-question">${riddle.question}</div>
        ${!hasAnswered ? `
            <div class="answer-section">
                <input type="text" id="answer-${riddleId}" placeholder="Jawapan anda..." onkeypress="if(event.key==='Enter') submitAnswer('${riddleId}')">
                <button onclick="submitAnswer('${riddleId}')">Hantar</button>
            </div>
            <div id="result-${riddleId}"></div>
        ` : `
            <div class="correct-answer">✅ Anda sudah menjawab betul!</div>
        `}
    `;

    return card;
}

async function submitAnswer(riddleId) {
    const input = document.getElementById('answer-' + riddleId);
    const userAnswer = input.value.trim().toLowerCase();
    const resultDiv = document.getElementById('result-' + riddleId);

    if (!userAnswer) {
        resultDiv.innerHTML = '<div class="wrong-answer">❌ Sila masukkan jawapan</div>';
        setTimeout(() => resultDiv.innerHTML = '', 2000);
        return;
    }

    try {
        const snapshot = await db.ref('riddles/' + riddleId).once('value');
        const riddle = snapshot.val();

        if (!riddle || riddle.winners && riddle.winners[currentUser.uid]) {
            return;
        }

        if (userAnswer === riddle.answer) {
            const userData = (await db.ref('users/' + currentUser.uid).once('value')).val();
            
            await db.ref('riddles/' + riddleId + '/winners/' + currentUser.uid).set({
                username: userData.username,
                answeredAt: Date.now()
            });

            const newWinnerCount = (riddle.winnerCount || 0) + 1;
            await db.ref('riddles/' + riddleId + '/winnerCount').set(newWinnerCount);

            if (newWinnerCount >= 3) {
                await db.ref('riddles/' + riddleId + '/active').set(false);
            }

            const newTrophyCount = (userData.trophies || 0) + 1;
            await db.ref('users/' + currentUser.uid + '/trophies').set(newTrophyCount);
            updateTrophyDisplay(newTrophyCount);

            resultDiv.innerHTML = '<div class="correct-answer">🎉 BETUL! +1 Piala! 🏆</div>';
            
            setTimeout(() => {
                if (currentAgency) {
                    loadRoomQuestions();
                } else {
                    loadPublicRiddles();
                }
            }, 2000);
        } else {
            resultDiv.innerHTML = '<div class="wrong-answer">❌ Salah! Cuba lagi!</div>';
            input.value = '';
            setTimeout(() => resultDiv.innerHTML = '', 3000);
        }
    } catch (error) {
        console.error('Error submitting answer:', error);
    }
}

// ============ HISTORY ============
function loadHistory() {
    const list = document.getElementById('historyList');
    const noHistory = document.getElementById('noHistory');
    
    list.innerHTML = '<p style="color: white; text-align: center;">⏳ Memuatkan...</p>';
    noHistory.style.display = 'none';

    db.ref('riddles').orderByChild('authorId').equalTo(currentUser.uid).on('value', snapshot => {
        list.innerHTML = '';
        let hasHistory = false;

        const riddles = [];
        snapshot.forEach(childSnapshot => {
            riddles.push(childSnapshot.val());
        });

        riddles.sort((a, b) => b.createdAt - a.createdAt);

        riddles.forEach(riddle => {
            hasHistory = true;
            const card = document.createElement('div');
            card.className = 'history-card';

            const winners = riddle.winners || {};
            const winnersList = Object.values(winners);

            card.innerHTML = `
                <div class="riddle-header">
                    <span class="riddle-author">📅 ${new Date(riddle.createdAt).toLocaleString('ms-MY')}</span>
                    <span class="riddle-status">🏆 ${riddle.winnerCount || 0}/3</span>
                </div>
                <div class="riddle-question">${riddle.question}</div>
                <div style="color: var(--secondary); font-weight: bold; margin: 15px 0;">✅ Jawapan: ${riddle.answer}</div>
                ${winnersList.length > 0 ? `
                    <div style="margin-top: 20px; padding-top: 15px; border-top: 2px solid var(--primary);">
                        <h4 style="color: var(--dark); margin-bottom: 10px;">🏆 Pemenang:</h4>
                        ${winnersList.map((w, i) => `
                            <div style="padding: 10px; background: rgba(46, 204, 113, 0.1); border-radius: 10px; margin-bottom: 8px;">
                                ${i + 1}. ${w.username}
                            </div>
                        `).join('')}
                    </div>
                ` : '<p style="color: #999; margin-top: 15px; font-style: italic;">Tiada pemenang lagi</p>'}
            `;
            list.appendChild(card);
        });

        noHistory.style.display = hasHistory ? 'none' : 'block';
    });
}

console.log('🌿 QuestMe App initialized');
console.log('✅ Firebase project:', firebaseConfig.projectId);