// Sistema de Portfólio de Jogos com Quiz, Sorteador, Damas e Jogo da Velha
// Armazenamento em localStorage

// Estrutura de dados
let games = [];
let adminUser = null;
let commonUsers = [];
let currentUser = null;
let currentQuiz = null;
let currentQuestionIndex = 0;
let userScore = 0;

// Cache de elementos DOM para melhor performance
let domElements = {};

// Chaves para localStorage
const STORAGE_KEYS = {
    GAMES: 'portfolio_games',
    ADMIN_USER: 'portfolio_admin_user',
    COMMON_USERS: 'portfolio_common_users'
};

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Função de inicialização
function initializeApp() {
    cacheDOMElements();
    loadData();
    setupEventListeners();
    checkFirstTimeSetup();
    addSampleGames();
}

// Cache de elementos DOM para evitar buscas repetidas
function cacheDOMElements() {
    domElements = {
        // Páginas
        loginPage: document.getElementById('login-page'),
        mainPage: document.getElementById('main-page'),
        
        // Login
        adminLoginForm: document.getElementById('admin-login-form'),
        adminRegisterForm: document.getElementById('admin-register-form'),
        userLoginForm: document.getElementById('user-login-form'),
        userRegisterForm: document.getElementById('user-register-form'),
        adminMessage: document.getElementById('admin-message'),
        userMessage: document.getElementById('user-message'),
        
        // Principal
        userGreeting: document.getElementById('user-greeting'),
        logoutBtn: document.getElementById('logout-btn'),
        adminPanel: document.getElementById('admin-panel'),
        userHistory: document.getElementById('user-history'),
        historyList: document.getElementById('history-list'),
        userMessageArea: document.getElementById('user-message-area'),
        gamesList: document.getElementById('games-list'),
        createQuizBtn: document.getElementById('create-quiz-btn'),
        
        // Modal de Quiz
        quizModal: document.getElementById('quiz-modal'),
        modalTitle: document.getElementById('modal-title'),
        quizForm: document.getElementById('quiz-form'),
        quizTitle: document.getElementById('quiz-title'),
        quizDescription: document.getElementById('quiz-description'),
        questionsContainer: document.getElementById('questions-container'),
        addQuestionBtn: document.getElementById('add-question'),
        closeModal: document.getElementById('close-modal'),
        cancelQuiz: document.getElementById('cancel-quiz'),
        
        // Modal de Jogar Quiz
        playQuizModal: document.getElementById('play-quiz-modal'),
        quizPlayTitle: document.getElementById('quiz-play-title'),
        totalQuestions: document.getElementById('total-questions'),
        questionCounter: document.getElementById('question-counter'),
        questionText: document.getElementById('question-text'),
        optionsContainer: document.getElementById('options-container'),
        feedback: document.getElementById('feedback'),
        nextQuestion: document.getElementById('next-question'),
        finishQuiz: document.getElementById('finish-quiz'),
        quizPlayArea: document.getElementById('quiz-play-area'),
        quizResults: document.getElementById('quiz-results'),
        correctAnswers: document.getElementById('correct-answers'),
        totalAnswers: document.getElementById('total-answers'),
        playAgain: document.getElementById('play-again'),
        closeResults: document.getElementById('close-results'),
        closePlayModal: document.getElementById('close-play-modal')
    };
}

// Verificar se elementos DOM existem
function ensureDOMElements() {
    const requiredElements = [
        'loginPage', 'mainPage', 'playQuizModal', 'quizPlayTitle', 
        'totalQuestions', 'quizPlayArea', 'quizResults'
    ];
    
    for (const elementName of requiredElements) {
        if (!domElements[elementName]) {
            console.error(`Elemento DOM não encontrado: ${elementName}`);
            return false;
        }
    }
    return true;
}

// Carregar dados do localStorage
function loadData() {
    const gamesData = localStorage.getItem(STORAGE_KEYS.GAMES);
    const adminUserData = localStorage.getItem(STORAGE_KEYS.ADMIN_USER);
    const commonUsersData = localStorage.getItem(STORAGE_KEYS.COMMON_USERS);
    
    if (gamesData) {
        games = JSON.parse(gamesData);
    }
    
    if (adminUserData) {
        adminUser = JSON.parse(adminUserData);
    }
    
    if (commonUsersData) {
        commonUsers = JSON.parse(commonUsersData);
    }
}

// Salvar dados no localStorage
function saveData() {
    localStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(games));
    localStorage.setItem(STORAGE_KEYS.ADMIN_USER, JSON.stringify(adminUser));
    localStorage.setItem(STORAGE_KEYS.COMMON_USERS, JSON.stringify(commonUsers));
}

// Verificar primeiro acesso
function checkFirstTimeSetup() {
    const adminUserData = localStorage.getItem(STORAGE_KEYS.ADMIN_USER);
    
    if (!adminUserData) {
        // Primeiro acesso - mostrar apenas cadastro de admin
        document.getElementById('admin-login-tab').classList.remove('active');
        document.querySelector('[data-tab="admin-login-tab"]').classList.remove('active');
        document.getElementById('admin-register-tab').classList.add('active');
        document.querySelector('[data-tab="admin-register-tab"]').classList.add('active');
        
        showMessage('admin-message', 'Primeiro acesso! Cadastre o administrador.', 'success');
    } else {
        // Já existe um administrador cadastrado, ocultar a aba de cadastro
        hideAdminRegisterTab();
    }
}

// Ocultar a aba de cadastro de administrador
function hideAdminRegisterTab() {
    const adminRegisterTabButton = document.getElementById('admin-register-tab-button');
    const adminRegisterTab = document.getElementById('admin-register-tab');
    
    if (adminRegisterTabButton) {
        adminRegisterTabButton.classList.add('hidden');
    }
    
    if (adminRegisterTab) {
        adminRegisterTab.classList.add('hidden');
    }
    
    // Garantir que a aba de login esteja ativa
    const adminLoginTab = document.getElementById('admin-login-tab');
    const adminLoginTabButton = document.querySelector('[data-tab="admin-login-tab"]');
    
    if (adminLoginTab && adminLoginTabButton) {
        adminLoginTab.classList.add('active');
        adminLoginTabButton.classList.add('active');
    }
}

// Configurar event listeners
function setupEventListeners() {
    // Abas
    document.querySelectorAll('.tab-button').forEach(button => {
        button.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            switchTab(this.parentNode, tab);
        });
    });
    
    // Login Admin
    if (domElements.adminLoginForm) {
        domElements.adminLoginForm.addEventListener('submit', handleAdminLogin);
    }
    if (domElements.adminRegisterForm) {
        domElements.adminRegisterForm.addEventListener('submit', handleAdminRegister);
    }
    
    // Login Usuário Comum
    if (domElements.userLoginForm) {
        domElements.userLoginForm.addEventListener('submit', handleUserLogin);
    }
    if (domElements.userRegisterForm) {
        domElements.userRegisterForm.addEventListener('submit', handleUserRegister);
    }
    
    // Navegação
    if (domElements.logoutBtn) {
        domElements.logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Modal de Quiz
    if (domElements.createQuizBtn) {
        domElements.createQuizBtn.addEventListener('click', showCreateQuizModal);
    }
    if (domElements.closeModal) {
        domElements.closeModal.addEventListener('click', closeQuizModal);
    }
    if (domElements.cancelQuiz) {
        domElements.cancelQuiz.addEventListener('click', closeQuizModal);
    }
    if (domElements.addQuestionBtn) {
        domElements.addQuestionBtn.addEventListener('click', addQuestionToForm);
    }
    if (domElements.quizForm) {
        domElements.quizForm.addEventListener('submit', handleQuizSave);
    }
    
    // Jogar Quiz
    if (domElements.closePlayModal) {
        domElements.closePlayModal.addEventListener('click', closePlayQuizModal);
    }
    if (domElements.nextQuestion) {
        domElements.nextQuestion.addEventListener('click', showNextQuestion);
    }
    if (domElements.finishQuiz) {
        domElements.finishQuiz.addEventListener('click', finishQuiz);
    }
    if (domElements.playAgain) {
        domElements.playAgain.addEventListener('click', restartQuiz);
    }
    if (domElements.closeResults) {
        domElements.closeResults.addEventListener('click', closePlayQuizModal);
    }
}

// Alternar entre abas
function switchTab(tabsContainer, tabId) {
    // Remover active de todas as abas e conteúdos no container
    const tabButtons = tabsContainer.querySelectorAll('.tab-button');
    const tabContents = tabsContainer.parentNode.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.classList.remove('active');
    });
    
    tabContents.forEach(content => {
        content.classList.remove('active');
    });

    // Ativar a aba clicada (se não estiver oculta)
    const targetTabButton = tabsContainer.querySelector(`[data-tab="${tabId}"]`);
    const targetTabContent = document.getElementById(tabId);
    
    if (targetTabButton && !targetTabButton.classList.contains('hidden') && 
        targetTabContent && !targetTabContent.classList.contains('hidden')) {
        targetTabButton.classList.add('active');
        targetTabContent.classList.add('active');
    } else {
        // Se a aba alvo estiver oculta, ativar a primeira aba disponível
        const firstVisibleTabButton = tabsContainer.querySelector('.tab-button:not(.hidden)');
        if (firstVisibleTabButton) {
            const firstVisibleTabId = firstVisibleTabButton.getAttribute('data-tab');
            firstVisibleTabButton.classList.add('active');
            document.getElementById(firstVisibleTabId).classList.add('active');
        }
    }
}

// Manipular login do administrador
function handleAdminLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('admin-username').value;
    const password = document.getElementById('admin-password').value;
    
    if (adminUser && adminUser.username === username && adminUser.password === password) {
        currentUser = { 
            type: 'admin', 
            username: adminUser.username,
            id: adminUser.id
        };
        showMainPage();
    } else {
        showMessage('admin-message', 'Credenciais inválidas!', 'error');
    }
}

// Manipular cadastro de administrador
function handleAdminRegister(e) {
    e.preventDefault();
    
    // Verificar se já existe um administrador
    if (adminUser) {
        showMessage('admin-message', 'Já existe um administrador cadastrado no sistema.', 'error');
        return;
    }
    
    const username = document.getElementById('new-admin-username').value;
    const password = document.getElementById('new-admin-password').value;
    const confirmPassword = document.getElementById('confirm-admin-password').value;
    
    if (password !== confirmPassword) {
        showMessage('admin-message', 'As senhas não coincidem!', 'error');
        return;
    }
    
    // Verificar se o nome de usuário já existe em usuários comuns
    if (commonUsers.find(u => u.username === username)) {
        showMessage('admin-message', 'Nome de usuário já existe!', 'error');
        return;
    }
    
    adminUser = {
        id: generateId(),
        username,
        password,
        createdAt: new Date().toISOString()
    };
    
    saveData();
    
    showMessage('admin-message', 'Administrador cadastrado com sucesso!', 'success');
    
    // Ocultar a aba de cadastro de administrador
    hideAdminRegisterTab();
    
    // Limpar formulário
    document.getElementById('admin-register-form').reset();
    
    // Alternar para aba de login automaticamente
    setTimeout(() => {
        const tabsContainer = document.querySelector('#admin-login .tabs');
        switchTab(tabsContainer, 'admin-login-tab');
    }, 1500);
}

// Manipular login do usuário comum
function handleUserLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('user-username').value;
    const password = document.getElementById('user-password').value;
    
    const user = commonUsers.find(u => u.username === username && u.password === password);
    if (user) {
        currentUser = { 
            type: 'user', 
            username: user.username,
            id: user.id
        };
        showMainPage();
    } else {
        showMessage('user-message', 'Credenciais inválidas!', 'error');
    }
}

// Manipular cadastro de usuário comum
function handleUserRegister(e) {
    e.preventDefault();
    
    const username = document.getElementById('new-user-username').value;
    const password = document.getElementById('new-user-password').value;
    const confirmPassword = document.getElementById('confirm-user-password').value;
    
    if (password !== confirmPassword) {
        showMessage('user-message', 'As senhas não coincidem!', 'error');
        return;
    }
    
    // Verificar se o nome de usuário já existe
    if (commonUsers.find(u => u.username === username) || 
        (adminUser && adminUser.username === username)) {
        showMessage('user-message', 'Nome de usuário já existe!', 'error');
        return;
    }
    
    const newUser = {
        id: generateId(),
        username,
        password,
        history: [],
        createdAt: new Date().toISOString()
    };
    
    commonUsers.push(newUser);
    saveData();
    
    showMessage('user-message', 'Usuário cadastrado com sucesso!', 'success');
    
    // Limpar formulário
    document.getElementById('user-register-form').reset();
    
    // Alternar para aba de login
    const tabsContainer = document.querySelector('#user-login .tabs');
    switchTab(tabsContainer, 'user-login-tab');
}

// Manipular logout
function handleLogout() {
    currentUser = null;
    showLoginPage();
}

// Mostrar página de login
function showLoginPage() {
    if (domElements.loginPage && domElements.mainPage) {
        domElements.loginPage.classList.add('active');
        domElements.mainPage.classList.remove('active');
    }
    
    // Limpar formulários
    if (domElements.adminLoginForm) domElements.adminLoginForm.reset();
    if (domElements.adminRegisterForm) domElements.adminRegisterForm.reset();
    if (domElements.userLoginForm) domElements.userLoginForm.reset();
    if (domElements.userRegisterForm) domElements.userRegisterForm.reset();
    if (domElements.adminMessage) domElements.adminMessage.textContent = '';
    if (domElements.userMessage) domElements.userMessage.textContent = '';
}

// Mostrar página principal
function showMainPage() {
    if (domElements.loginPage && domElements.mainPage) {
        domElements.loginPage.classList.remove('active');
        domElements.mainPage.classList.add('active');
    }
    
    // Atualizar saudação do usuário
    if (domElements.userGreeting) {
        if (currentUser.type === 'admin') {
            domElements.userGreeting.textContent = `Administrador: ${currentUser.username}`;
        } else {
            domElements.userGreeting.textContent = `Usuário: ${currentUser.username}`;
        }
    }
    
    // Mostrar/ocultar painel administrativo
    if (domElements.adminPanel) {
        if (currentUser.type === 'admin') {
            domElements.adminPanel.classList.remove('hidden');
        } else {
            domElements.adminPanel.classList.add('hidden');
        }
    }
    
    // Mostrar/ocultar mensagem para usuários comuns
    if (domElements.userMessageArea) {
        if (currentUser.type === 'user') {
            domElements.userMessageArea.classList.remove('hidden');
        } else {
            domElements.userMessageArea.classList.add('hidden');
        }
    }
    
    // Mostrar/ocultar histórico do usuário
    if (domElements.userHistory) {
        if (currentUser.type === 'user') {
            domElements.userHistory.classList.remove('hidden');
            renderUserHistory();
        } else {
            domElements.userHistory.classList.add('hidden');
        }
    }
    
    // Carregar jogos
    renderGames();
}

// Renderizar histórico do usuário
function renderUserHistory() {
    if (!domElements.historyList) return;
    
    domElements.historyList.innerHTML = '';
    
    const user = commonUsers.find(u => u.id === currentUser.id);
    
    if (!user || !user.history || user.history.length === 0) {
        domElements.historyList.innerHTML = '<p>Nenhum histórico de jogos ainda.</p>';
        return;
    }
    
    // Ordenar histórico por data (mais recente primeiro)
    user.history.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    user.history.forEach(record => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div class="history-game">${record.gameTitle}</div>
            <div class="history-score">Pontuação: ${record.score}/${record.totalQuestions}</div>
            <div class="history-date">${formatDate(record.date)}</div>
        `;
        domElements.historyList.appendChild(historyItem);
    });
}

// Renderizar lista de jogos
function renderGames() {
    if (!domElements.gamesList) return;
    
    domElements.gamesList.innerHTML = '';
    
    if (games.length === 0) {
        // Mostrar mensagem específica baseada no tipo de usuário
        if (currentUser.type === 'admin') {
            domElements.gamesList.innerHTML = `
                <div class="no-games-message">
                    <h3>Nenhum jogo disponível</h3>
                    <p>Você pode criar o primeiro quiz clicando no botão "Criar Novo Quiz" acima.</p>
                </div>
            `;
        } else {
            domElements.gamesList.innerHTML = `
                <div class="no-games-message">
                    <h3>Nenhum jogo disponível</h3>
                    <p>Os quizzes serão disponibilizados pelos administradores em breve.</p>
                </div>
            `;
        }
        return;
    }
    
    games.forEach((game, index) => {
        const gameCard = document.createElement('div');
        gameCard.className = 'game-card';
        
        gameCard.innerHTML = `
            <div class="game-card-header">
                <h3>${game.title}</h3>
                <p>${game.description}</p>
            </div>
            <div class="game-card-body">
                <p><strong>Tipo:</strong> ${game.type}</p>
                ${game.type === 'quiz' ? `<p><strong>Perguntas:</strong> ${game.questions ? game.questions.length : 0}</p>` : ''}
            </div>
            <div class="game-card-actions">
                <button class="btn-primary play-game" data-index="${index}">Jogar</button>
                ${currentUser.type === 'admin' && game.type === 'quiz' ? `
                    <button class="btn-secondary edit-game" data-index="${index}">Editar</button>
                    <button class="btn-secondary delete-game" data-index="${index}">Excluir</button>
                ` : ''}
            </div>
        `;
        
        domElements.gamesList.appendChild(gameCard);
    });
    
    // Adicionar event listeners para os botões dos jogos
    document.querySelectorAll('.play-game').forEach(button => {
        button.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            playGame(index);
        });
    });
    
    if (currentUser.type === 'admin') {
        document.querySelectorAll('.edit-game').forEach(button => {
            button.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                editGame(index);
            });
        });
        
        document.querySelectorAll('.delete-game').forEach(button => {
            button.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                deleteGame(index);
            });
        });
    }
}

// Mostrar modal de criação de quiz
function showCreateQuizModal() {
    // Verificar se o usuário atual é administrador
    if (currentUser.type !== 'admin') {
        alert('Apenas administradores podem criar quizzes.');
        return;
    }
    
    if (!domElements.modalTitle || !domElements.quizForm || !domElements.questionsContainer || !domElements.quizModal) {
        console.error('Elementos do modal de criação de quiz não encontrados');
        return;
    }
    
    domElements.modalTitle.textContent = 'Criar Novo Quiz';
    domElements.quizForm.reset();
    domElements.questionsContainer.innerHTML = '';
    
    // Adicionar primeira pergunta
    addQuestionToForm();
    
    domElements.quizModal.classList.remove('hidden');
    currentQuiz = null;
}

// Mostrar modal de edição de quiz
function editGame(index) {
    // Verificar se o usuário atual é administrador
    if (currentUser.type !== 'admin') {
        alert('Apenas administradores podem editar quizzes.');
        return;
    }
    
    const game = games[index];
    if (game.type !== 'quiz') return;
    
    if (!domElements.modalTitle || !domElements.quizTitle || !domElements.quizDescription || 
        !domElements.questionsContainer || !domElements.quizModal) {
        console.error('Elementos do modal de edição de quiz não encontrados');
        return;
    }
    
    domElements.modalTitle.textContent = 'Editar Quiz';
    domElements.quizTitle.value = game.title;
    domElements.quizDescription.value = game.description;
    
    // Limpar container de perguntas
    domElements.questionsContainer.innerHTML = '';
    
    // Adicionar perguntas existentes
    game.questions.forEach((question, qIndex) => {
        addQuestionToForm(question, qIndex);
    });
    
    domElements.quizModal.classList.remove('hidden');
    currentQuiz = index;
}

// Adicionar pergunta ao formulário
function addQuestionToForm(questionData = null, index = null) {
    if (!domElements.questionsContainer) return;
    
    const questionId = index !== null ? index : domElements.questionsContainer.children.length;
    
    const questionItem = document.createElement('div');
    questionItem.className = 'question-item';
    
    // Verificar se questionData existe e tem a estrutura esperada
    const questionText = questionData ? questionData.text || '' : '';
    const options = questionData && questionData.options ? questionData.options : { A: '', B: '', C: '', D: '' };
    const correctAnswer = questionData ? questionData.correct || 'A' : 'A';
    
    questionItem.innerHTML = `
        <div class="question-header">
            <h4>Pergunta ${questionId + 1}</h4>
            <button type="button" class="remove-question" data-index="${questionId}">&times;</button>
        </div>
        <div class="form-group">
            <label for="question-${questionId}">Enunciado</label>
            <input type="text" id="question-${questionId}" value="${questionText}" required>
        </div>
        <div class="form-group">
            <label>Alternativas</label>
            ${['A', 'B', 'C', 'D'].map(letter => `
                <div class="option-item">
                    <span class="option-letter">${letter}</span>
                    <input type="text" id="option-${questionId}-${letter}" value="${options[letter] || ''}" required>
                </div>
            `).join('')}
        </div>
        <div class="correct-option">
            <label>Alternativa correta:</label>
            <select id="correct-${questionId}">
                <option value="A" ${correctAnswer === 'A' ? 'selected' : ''}>A</option>
                <option value="B" ${correctAnswer === 'B' ? 'selected' : ''}>B</option>
                <option value="C" ${correctAnswer === 'C' ? 'selected' : ''}>C</option>
                <option value="D" ${correctAnswer === 'D' ? 'selected' : ''}>D</option>
            </select>
        </div>
    `;
    
    domElements.questionsContainer.appendChild(questionItem);
    
    // Adicionar event listener para remover pergunta
    questionItem.querySelector('.remove-question').addEventListener('click', function() {
        if (domElements.questionsContainer.children.length > 1) {
            questionItem.remove();
            // Reindexar perguntas restantes
            updateQuestionIndexes();
        }
    });
}

// Atualizar índices das perguntas após remoção
function updateQuestionIndexes() {
    if (!domElements.questionsContainer) return;
    
    const questions = domElements.questionsContainer.querySelectorAll('.question-item');
    
    questions.forEach((question, index) => {
        const header = question.querySelector('h4');
        header.textContent = `Pergunta ${index + 1}`;
        
        const removeButton = question.querySelector('.remove-question');
        removeButton.setAttribute('data-index', index);
        
        // Atualizar IDs dos inputs
        const questionInput = question.querySelector(`input[type="text"]:first-of-type`);
        questionInput.id = `question-${index}`;
        questionInput.name = `question-${index}`;
        
        ['A', 'B', 'C', 'D'].forEach(letter => {
            const optionInput = question.querySelector(`#option-${removeButton.getAttribute('data-index')}-${letter}`);
            if (optionInput) {
                optionInput.id = `option-${index}-${letter}`;
                optionInput.name = `option-${index}-${letter}`;
            }
        });
        
        const correctSelect = question.querySelector('select');
        correctSelect.id = `correct-${index}`;
        correctSelect.name = `correct-${index}`;
    });
}

// Fechar modal de quiz
function closeQuizModal() {
    if (domElements.quizModal) {
        domElements.quizModal.classList.add('hidden');
    }
}

// Manipular salvamento do quiz
function handleQuizSave(e) {
    e.preventDefault();
    
    // Verificar se o usuário atual é administrador
    if (currentUser.type !== 'admin') {
        alert('Apenas administradores podem salvar quizzes.');
        return;
    }
    
    if (!domElements.quizTitle || !domElements.quizDescription || !domElements.questionsContainer) {
        console.error('Elementos do formulário de quiz não encontrados');
        return;
    }
    
    const title = domElements.quizTitle.value;
    const description = domElements.quizDescription.value;
    
    // Coletar perguntas
    const questions = [];
    const questionItems = domElements.questionsContainer.children;
    
    for (let i = 0; i < questionItems.length; i++) {
        const questionText = document.getElementById(`question-${i}`).value;
        const options = {
            A: document.getElementById(`option-${i}-A`).value,
            B: document.getElementById(`option-${i}-B`).value,
            C: document.getElementById(`option-${i}-C`).value,
            D: document.getElementById(`option-${i}-D`).value
        };
        const correct = document.getElementById(`correct-${i}`).value;
        
        questions.push({
            text: questionText,
            options: options,
            correct: correct
        });
    }
    
    // Criar ou atualizar quiz
    const quizData = {
        title,
        description,
        type: 'quiz',
        questions
    };
    
    if (currentQuiz !== null) {
        // Atualizar quiz existente
        games[currentQuiz] = quizData;
    } else {
        // Adicionar novo quiz
        games.push(quizData);
    }
    
    saveData();
    renderGames();
    closeQuizModal();
    
    alert(currentQuiz !== null ? 'Quiz atualizado com sucesso!' : 'Quiz criado com sucesso!');
}

// Excluir jogo
function deleteGame(index) {
    // Verificar se o usuário atual é administrador
    if (currentUser.type !== 'admin') {
        alert('Apenas administradores podem excluir quizzes.');
        return;
    }
    
    if (confirm('Tem certeza que deseja excluir este jogo?')) {
        games.splice(index, 1);
        saveData();
        renderGames();
    }
}

// Jogar jogo
function playGame(index) {
    const game = games[index];
    
    if (game.type === 'quiz') {
        startQuiz(game, index);
    } else if (game.type === 'sorter') {
        startSorter();
    } else if (game.type === 'damas') {
        startDamas();
    } else if (game.type === 'tictactoe') {
        startTicTacToe();
    } else {
        // Para outros tipos de jogos, você pode adicionar lógica específica aqui
        alert(`Iniciando jogo: ${game.title}`);
    }
}

// Função para resetar completamente o estado do quiz
function resetQuizState() {
    currentQuestionIndex = 0;
    userScore = 0;
    
    // Resetar elementos da interface se existirem
    if (domElements.quizPlayArea) domElements.quizPlayArea.classList.remove('hidden');
    if (domElements.quizResults) domElements.quizResults.classList.add('hidden');
    if (domElements.optionsContainer) domElements.optionsContainer.innerHTML = '';
    if (domElements.feedback) {
        domElements.feedback.classList.add('hidden');
        domElements.feedback.textContent = '';
        domElements.feedback.className = 'feedback hidden';
    }
    if (domElements.nextQuestion) {
        domElements.nextQuestion.classList.add('hidden');
        domElements.nextQuestion.disabled = false;
    }
    if (domElements.finishQuiz) {
        domElements.finishQuiz.classList.add('hidden');
        domElements.finishQuiz.disabled = false;
    }
}

// Iniciar quiz
function startQuiz(quiz, quizIndex) {
    // Verificar se os elementos necessários existem
    if (!ensureDOMElements()) {
        console.error('Elementos do DOM não encontrados. Verifique se o HTML foi carregado corretamente.');
        alert('Erro ao carregar o quiz. Por favor, recarregue a página.');
        return;
    }
    
    // Resetar o estado primeiro
    resetQuizState();
    
    currentQuiz = { ...quiz, index: quizIndex };
    
    // Atualizar informações do quiz
    domElements.quizPlayTitle.textContent = quiz.title;
    domElements.totalQuestions.textContent = quiz.questions.length;
    
    // Mostrar modal de quiz
    domElements.playQuizModal.classList.remove('hidden');
    domElements.quizPlayArea.classList.remove('hidden');
    domElements.quizResults.classList.add('hidden');
    
    showQuestion();
}

// Mostrar pergunta atual
function showQuestion() {
    // Verificar se há perguntas disponíveis
    if (!currentQuiz || !currentQuiz.questions || currentQuiz.questions.length === 0) {
        console.error('Quiz não possui perguntas');
        alert('Este quiz não possui perguntas disponíveis.');
        closePlayQuizModal();
        return;
    }
    
    const question = currentQuiz.questions[currentQuestionIndex];
    
    // Atualizar contador e texto da pergunta
    domElements.questionCounter.textContent = `Pergunta ${currentQuestionIndex + 1} de ${currentQuiz.questions.length}`;
    domElements.questionText.textContent = question.text;
    
    // Embaralhar opções
    const options = Object.entries(question.options);
    shuffleArray(options);
    
    // Limpar e criar novas opções
    domElements.optionsContainer.innerHTML = '';
    
    options.forEach(([letter, text], index) => {
        const optionBtn = document.createElement('button');
        optionBtn.className = 'option-btn';
        optionBtn.innerHTML = `
            <span class="option-letter-play">${String.fromCharCode(65 + index)}</span>
            ${text}
        `;
        optionBtn.setAttribute('data-original', letter);
        optionBtn.addEventListener('click', function() {
            checkAnswer(this, letter === question.correct);
        });
        
        domElements.optionsContainer.appendChild(optionBtn);
    });
    
    // Ocultar botões de navegação e resetar seu estado
    if (domElements.nextQuestion) {
        domElements.nextQuestion.classList.add('hidden');
        domElements.nextQuestion.disabled = false;
    }
    if (domElements.finishQuiz) {
        domElements.finishQuiz.classList.add('hidden');
        domElements.finishQuiz.disabled = false;
    }
    if (domElements.feedback) {
        domElements.feedback.classList.add('hidden');
        domElements.feedback.textContent = '';
    }
}

// Verificar resposta
function checkAnswer(button, isCorrect) {
    // Desabilitar todos os botões
    const optionButtons = document.querySelectorAll('.option-btn');
    optionButtons.forEach(btn => {
        btn.disabled = true;
    });
    
    // Marcar resposta correta/incorreta
    if (isCorrect) {
        button.classList.add('correct');
        userScore++;
        showFeedback('Resposta correta!', 'correct');
    } else {
        button.classList.add('incorrect');
        showFeedback('Resposta incorreta!', 'incorrect');
        
        // Mostrar a resposta correta
        const correctLetter = currentQuiz.questions[currentQuestionIndex].correct;
        optionButtons.forEach(btn => {
            if (btn.getAttribute('data-original') === correctLetter) {
                btn.classList.add('correct');
            }
        });
    }
    
    // Mostrar botão de próxima pergunta ou finalizar
    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
        if (domElements.nextQuestion) {
            domElements.nextQuestion.classList.remove('hidden');
        }
    } else {
        if (domElements.finishQuiz) {
            domElements.finishQuiz.classList.remove('hidden');
        }
    }
}

// Mostrar feedback
function showFeedback(message, type) {
    if (!domElements.feedback) return;
    
    domElements.feedback.textContent = message;
    domElements.feedback.className = `feedback ${type}`;
    domElements.feedback.classList.remove('hidden');
}

// Mostrar próxima pergunta
function showNextQuestion() {
    currentQuestionIndex++;
    showQuestion();
}

// Finalizar quiz
function finishQuiz() {
    if (!domElements.quizPlayArea || !domElements.quizResults || 
        !domElements.correctAnswers || !domElements.totalAnswers) {
        console.error('Elementos dos resultados não encontrados');
        return;
    }
    
    domElements.quizPlayArea.classList.add('hidden');
    domElements.quizResults.classList.remove('hidden');
    
    domElements.correctAnswers.textContent = userScore;
    domElements.totalAnswers.textContent = currentQuiz.questions.length;
    
    // Salvar histórico se for usuário comum
    if (currentUser.type === 'user') {
        const userIndex = commonUsers.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            const historyRecord = {
                gameTitle: currentQuiz.title,
                score: userScore,
                totalQuestions: currentQuiz.questions.length,
                date: new Date().toISOString()
            };
            
            if (!commonUsers[userIndex].history) {
                commonUsers[userIndex].history = [];
            }
            
            commonUsers[userIndex].history.push(historyRecord);
            saveData();
            
            // Atualizar exibição do histórico
            renderUserHistory();
        }
    }
}

// Reiniciar quiz
function restartQuiz() {
    resetQuizState();
    startQuiz(currentQuiz, currentQuiz.index);
}

// Fechar modal de jogo de quiz
function closePlayQuizModal() {
    if (domElements.playQuizModal) {
        domElements.playQuizModal.classList.add('hidden');
    }
    
    // Resetar completamente o estado do quiz
    resetQuizState();
}

// ========== SORTEADOR ========== //

// Adicionar o sorteador à lista de jogos
function addSorterGame() {
    // Verificar se o sorteador já existe para não duplicar
    if (!games.find(game => game.title === "Sorteador de Números e Nomes")) {
        games.push({
            title: "Sorteador de Números e Nomes",
            description: "Sorteador desenvolvido pela IA DeepSeek.",
            type: "sorter",
            // Não precisa de questions para este tipo de jogo
        });
        saveData();
    }
}

// Função para iniciar o sorteador
function startSorter() {
    // Criar modal específico para o sorteador
    createSorterModal();
}

// Criar modal do sorteador
function createSorterModal() {
    // Fechar modais abertos primeiro
    closeQuizModal();
    closePlayQuizModal();
    
    // Criar elemento modal para o sorteador
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'sorter-modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 800px;">
            <div class="modal-header">
                <h2>Sorteador de Números e Nomes</h2>
                <button class="btn-close" id="close-sorter-modal">&times;</button>
            </div>
            <div class="modal-body">
                <div class="sorter-container">
                    <div class="tab-container">
                        <div class="tab-buttons">
                            <button class="tab-button active" data-tab="number-tab">Sortear Números</button>
                            <button class="tab-button" data-tab="name-tab">Sortear Nomes</button>
                        </div>
                        
                        <div id="number-tab" class="tab-content active">
                            <div class="form-group">
                                <label for="min-number">Número inicial:</label>
                                <input type="number" id="min-number" value="1" min="0">
                            </div>
                            
                            <div class="form-group">
                                <label for="max-number">Número final:</label>
                                <input type="number" id="max-number" value="10" min="1">
                            </div>
                            
                            <div class="form-group">
                                <label for="quantity">Quantidade de números a sortear:</label>
                                <input type="number" id="quantity" value="5" min="1">
                            </div>
                            
                            <button class="btn-primary" id="sort-numbers-btn">Sortear Números</button>
                            
                            <div class="result">
                                <h3>Números sorteados:</h3>
                                <div id="number-result" class="number-list"></div>
                            </div>
                        </div>
                        
                        <div id="name-tab" class="tab-content">
                            <div class="form-group">
                                <label for="names">Nomes (separados por ;):</label>
                                <input type="text" id="names" placeholder="Ex: João; Maria; José; Ana">
                            </div>
                            
                            <button class="btn-secondary" id="add-more-names-btn">Adicionar mais nomes</button>
                            <button class="btn-primary" id="sort-names-btn">Sortear Nomes</button>
                            
                            <div class="result">
                                <h3>Nome sorteado:</h3>
                                <div id="name-result" class="name-list"></div>
                            </div>
                            
                            <div class="history">
                                <h3>Histórico de sorteios:</h3>
                                <div id="name-history"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Inicializar o sorteador
    initializeSorter();
    
    // Mostrar modal
    modal.classList.remove('hidden');
    
    // Event listeners para o sorteador
    setupSorterEventListeners();
}

// Inicializar o sorteador
function initializeSorter() {
    // Variáveis globais do sorteador
    window.nameHistory = [];
}

// Configurar event listeners do sorteador
function setupSorterEventListeners() {
    // Tab buttons
    document.querySelectorAll('#sorter-modal .tab-button').forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            openSorterTab(tabId);
        });
    });
    
    // Sortear números
    document.getElementById('sort-numbers-btn').addEventListener('click', sortNumbers);
    
    // Adicionar mais nomes
    document.getElementById('add-more-names-btn').addEventListener('click', addMoreNames);
    
    // Sortear nomes
    document.getElementById('sort-names-btn').addEventListener('click', sortNames);
    
    // Fechar modal
    document.getElementById('close-sorter-modal').addEventListener('click', closeSorterModal);
}

// Função para alternar entre as abas do sorteador
function openSorterTab(tabId) {
    // Esconder todas as abas
    const tabs = document.querySelectorAll('#sorter-modal .tab-content');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // Mostrar a aba selecionada
    document.getElementById(tabId).classList.add('active');
    
    // Atualizar botões da aba
    const tabButtons = document.querySelectorAll('#sorter-modal .tab-button');
    tabButtons.forEach(button => button.classList.remove('active'));
    
    // Ativar o botão correspondente
    const activeButton = document.querySelector(`#sorter-modal .tab-button[data-tab="${tabId}"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
}

// Função para sortear números
function sortNumbers() {
    const min = parseInt(document.getElementById('min-number').value);
    const max = parseInt(document.getElementById('max-number').value);
    const quantity = parseInt(document.getElementById('quantity').value);
    
    // Validações
    if (isNaN(min) || isNaN(max) || isNaN(quantity)) {
        alert('Por favor, preencha todos os campos com valores numéricos.');
        return;
    }
    
    if (min >= max) {
        alert('O número inicial deve ser menor que o número final.');
        return;
    }
    
    const range = max - min + 1;
    
    if (quantity > range) {
        alert(`A quantidade de números a sortear não pode ser maior que o intervalo disponível (${range} números).`);
        return;
    }
    
    // Gerar todos os números possíveis no intervalo
    const allNumbers = [];
    for (let i = min; i <= max; i++) {
        allNumbers.push(i);
    }
    
    // Embaralhar os números
    for (let i = allNumbers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allNumbers[i], allNumbers[j]] = [allNumbers[j], allNumbers[i]];
    }
    
    // Selecionar a quantidade desejada
    const drawnNumbers = allNumbers.slice(0, quantity);
    
    // Exibir resultado
    const resultElement = document.getElementById('number-result');
    resultElement.innerHTML = '';
    
    drawnNumbers.forEach(number => {
        const numberElement = document.createElement('div');
        numberElement.classList.add('number-item');
        numberElement.textContent = number;
        resultElement.appendChild(numberElement);
    });
}

// Função para adicionar mais nomes
function addMoreNames() {
    const namesInput = document.getElementById('names');
    const newNames = prompt('Digite os novos nomes (separados por ;):');
    
    if (newNames) {
        if (namesInput.value) {
            namesInput.value += ';' + newNames;
        } else {
            namesInput.value = newNames;
        }
    }
}

// Função para sortear nomes
function sortNames() {
    const namesInput = document.getElementById('names').value;
    
    if (!namesInput.trim()) {
        alert('Por favor, adicione alguns nomes para sortear.');
        return;
    }
    
    // Separar os nomes e remover espaços em branco
    let names = namesInput.split(';').map(name => name.trim()).filter(name => name !== '');
    
    if (names.length === 0) {
        alert('Nenhum nome válido encontrado. Por favor, adicione nomes separados por ponto e vírgula (;).');
        return;
    }
    
    // Sortear um nome aleatório
    const randomIndex = Math.floor(Math.random() * names.length);
    const drawnName = names[randomIndex];
    
    // Adicionar ao histórico
    window.nameHistory.push({
        name: drawnName,
        date: new Date().toLocaleString()
    });
    
    // Exibir resultado
    const resultElement = document.getElementById('name-result');
    resultElement.innerHTML = '';
    
    const nameElement = document.createElement('div');
    nameElement.classList.add('name-item');
    nameElement.textContent = drawnName;
    resultElement.appendChild(nameElement);
    
    // Atualizar histórico
    updateNameHistory();
}

// Função para atualizar o histórico de nomes
function updateNameHistory() {
    const historyElement = document.getElementById('name-history');
    historyElement.innerHTML = '';
    
    // Exibir histórico em ordem reversa (do mais recente para o mais antigo)
    for (let i = window.nameHistory.length - 1; i >= 0; i--) {
        const item = window.nameHistory[i];
        
        const historyItem = document.createElement('div');
        historyItem.classList.add('history-item');
        historyItem.innerHTML = `<strong>${item.name}</strong> - <em>${item.date}</em>`;
        
        historyElement.appendChild(historyItem);
    }
}

// Fechar modal do sorteador
function closeSorterModal() {
    const modal = document.getElementById('sorter-modal');
    if (modal) {
        modal.remove();
    }
}

// ========== FIM DO SORTEADOR ========== //

// ========== JOGO DE DAMAS ========== //

// Adicionar o jogo de damas à lista de jogos
function addDamasGame() {
    // Verificar se o jogo de damas já existe para não duplicar
    if (!games.find(game => game.title === "Jogo de Damas")) {
        games.push({
            title: "Jogo de Damas",
            description: "Jogo de Damas feito pela IA DeepSeek.",
            type: "damas",
            // Não precisa de questions para este tipo de jogo
        });
        saveData();
    }
}

// Função para iniciar o jogo de damas
function startDamas() {
    // Criar modal específico para o jogo de damas
    createDamasModal();
}

// Criar modal do jogo de damas
function createDamasModal() {
    // Fechar modais abertos primeiro
    closeQuizModal();
    closePlayQuizModal();
    closeSorterModal();
    
    // Criar elemento modal para o jogo de damas
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'damas-modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 900px;">
            <div class="modal-header">
                <h2>Jogo de Damas</h2>
                <button class="btn-close" id="close-damas-modal">&times;</button>
            </div>
            <div class="modal-body">
                <div class="damas-container">
                    <div class="game-info">
                        <div class="status" id="damas-status">Selecione quem começa</div>
                        <div class="score">Jogador: <span id="damas-player-score">0</span> | Máquina: <span id="damas-ai-score">0</span></div>
                    </div>
                    
                    <div class="start-options">
                        <button class="btn-secondary" id="damas-player-starts">Jogador Começa</button>
                        <button class="btn-secondary" id="damas-ai-starts">Máquina Começa</button>
                    </div>
                    
                    <div class="controls">
                        <button id="damas-new-game">Novo Jogo</button>
                        <button id="damas-save-game">Salvar Jogo</button>
                        <button id="damas-load-game">Carregar Jogo</button>
                    </div>
                    
                    <div class="board" id="damas-board"></div>
                    
                    <div class="instructions">
                        <p>Clique em uma peça para selecioná-la, depois clique em uma casa válida para movê-la.</p>
                        <p>Peças se tornam damas quando atingem o lado oposto do tabuleiro.</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Inicializar o jogo de damas
    initializeDamas();
    
    // Mostrar modal
    modal.classList.remove('hidden');
    
    // Event listeners para o jogo de damas
    setupDamasEventListeners();
}

// Inicializar o jogo de damas
function initializeDamas() {
    const board = document.getElementById('damas-board');
    const status = document.getElementById('damas-status');
    const playerScoreElem = document.getElementById('damas-player-score');
    const aiScoreElem = document.getElementById('damas-ai-score');
    const newGameBtn = document.getElementById('damas-new-game');
    const saveGameBtn = document.getElementById('damas-save-game');
    const loadGameBtn = document.getElementById('damas-load-game');
    const playerStartsBtn = document.getElementById('damas-player-starts');
    const aiStartsBtn = document.getElementById('damas-ai-starts');
    
    let gameBoard = [];
    let currentPlayer = 'player'; // 'player' ou 'ai'
    let selectedPiece = null;
    let validMoves = [];
    let playerScore = 0;
    let aiScore = 0;
    let gameActive = false;
    
    // Inicializar o tabuleiro
    function initializeBoard() {
        gameBoard = [];
        board.innerHTML = '';
        
        // Criar tabuleiro 8x8
        for (let row = 0; row < 8; row++) {
            gameBoard[row] = [];
            for (let col = 0; col < 8; col++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.classList.add((row + col) % 2 === 0 ? 'light' : 'dark');
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                // Adicionar peças nas posições iniciais
                if ((row + col) % 2 !== 0) {
                    if (row < 3) {
                        // Peças da máquina (topo do tabuleiro)
                        gameBoard[row][col] = 'ai';
                        const piece = document.createElement('div');
                        piece.classList.add('piece', 'ai');
                        cell.appendChild(piece);
                    } else if (row > 4) {
                        // Peças do jogador (fundo do tabuleiro)
                        gameBoard[row][col] = 'player';
                        const piece = document.createElement('div');
                        piece.classList.add('piece', 'player');
                        cell.appendChild(piece);
                    } else {
                        gameBoard[row][col] = null;
                    }
                } else {
                    gameBoard[row][col] = null;
                }
                
                cell.addEventListener('click', handleCellClick);
                board.appendChild(cell);
            }
        }
        
        updateStatus();
    }
    
    // Manipular clique na célula
    function handleCellClick(event) {
        if (!gameActive) return;
        
        const cell = event.target.classList.contains('cell') ? event.target : event.target.parentElement;
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        
        // Se é a vez do jogador
        if (currentPlayer === 'player') {
            // Se já tem uma peça selecionada, tentar mover
            if (selectedPiece) {
                const moveIndex = validMoves.findIndex(move => 
                    move.toRow === row && move.toCol === col);
                
                if (moveIndex !== -1) {
                    // Mover a peça
                    movePiece(selectedPiece.row, selectedPiece.col, row, col);
                    
                    // Se é um movimento de captura, verificar capturas múltiplas
                    if (validMoves[moveIndex].captures.length > 0) {
                        const captures = validMoves[moveIndex].captures;
                        
                        // Remover peças capturadas
                        captures.forEach(capture => {
                            gameBoard[capture.row][capture.col] = null;
                            const captureCell = getCellElement(capture.row, capture.col);
                            captureCell.innerHTML = '';
                        });
                        
                        // Verificar se pode capturar novamente
                        const newValidMoves = getValidMoves(row, col).filter(move => move.captures.length > 0);
                        
                        if (newValidMoves.length > 0) {
                            // Continua a vez do jogador para captura múltipla
                            selectedPiece = { row, col, isKing: gameBoard[row][col]?.endsWith('king') || false };
                            validMoves = newValidMoves;
                            highlightValidMoves();
                            return;
                        }
                    }
                    
                    // Finalizar a vez do jogador
                    selectedPiece = null;
                    validMoves = [];
                    currentPlayer = 'ai';
                    updateStatus();
                    
                    // Máquina joga após um breve delay
                    setTimeout(aiMove, 800);
                } else {
                    // Desselecionar peça se clicar em lugar inválido
                    clearSelection();
                }
            } else {
                // Selecionar peça do jogador
                if (gameBoard[row][col] === 'player' || gameBoard[row][col] === 'player-king') {
                    selectedPiece = { 
                        row, 
                        col, 
                        isKing: gameBoard[row][col] === 'player-king' 
                    };
                    validMoves = getValidMoves(row, col);
                    highlightValidMoves();
                }
            }
        }
    }
    
    // Obter movimentos válidos para uma peça
    function getValidMoves(row, col) {
        const piece = gameBoard[row][col];
        const isKing = piece?.endsWith('king');
        const moves = [];
        
        // Direções possíveis
        let directions = [];
        if (piece === 'player' || isKing) {
            directions.push([-1, -1], [-1, 1]); // Para cima
        }
        if (piece === 'ai' || isKing) {
            directions.push([1, -1], [1, 1]); // Para baixo
        }
        
        // Verificar movimentos simples e capturas
        for (const [dx, dy] of directions) {
            const newRow = row + dx;
            const newCol = col + dy;
            
            if (isValidPosition(newRow, newCol)) {
                if (gameBoard[newRow][newCol] === null) {
                    // Movimento simples
                    moves.push({
                        fromRow: row,
                        fromCol: col,
                        toRow: newRow,
                        toCol: newCol,
                        captures: []
                    });
                } else if (isOpponent(piece, gameBoard[newRow][newCol])) {
                    // Possível captura
                    const jumpRow = newRow + dx;
                    const jumpCol = newCol + dy;
                    
                    if (isValidPosition(jumpRow, jumpCol) && gameBoard[jumpRow][jumpCol] === null) {
                        moves.push({
                            fromRow: row,
                            fromCol: col,
                            toRow: jumpRow,
                            toCol: jumpCol,
                            captures: [{ row: newRow, col: newCol }]
                        });
                    }
                }
            }
        }
        
        // Priorizar capturas
        const captures = moves.filter(move => move.captures.length > 0);
        if (captures.length > 0) {
            return captures;
        }
        
        return moves;
    }
    
    // Destacar movimentos válidos
    function highlightValidMoves() {
        // Limpar destaque anterior
        const cells = document.querySelectorAll('#damas-modal .cell');
        cells.forEach(cell => cell.classList.remove('valid-move'));
        
        // Destacar novos movimentos válidos
        validMoves.forEach(move => {
            const cell = getCellElement(move.toRow, move.toCol);
            cell.classList.add('valid-move');
        });
        
        // Destacar peça selecionada
        if (selectedPiece) {
            const cell = getCellElement(selectedPiece.row, selectedPiece.col);
            cell.querySelector('.piece')?.classList.add('selected');
        }
    }
    
    // Limpar seleção
    function clearSelection() {
        const pieces = document.querySelectorAll('#damas-modal .piece');
        pieces.forEach(piece => piece.classList.remove('selected'));
        
        const cells = document.querySelectorAll('#damas-modal .cell');
        cells.forEach(cell => cell.classList.remove('valid-move'));
        
        selectedPiece = null;
        validMoves = [];
    }
    
    // Mover peça
    function movePiece(fromRow, fromCol, toRow, toCol) {
        gameBoard[toRow][toCol] = gameBoard[fromRow][fromCol];
        gameBoard[fromRow][fromCol] = null;
        
        // Atualizar visualmente
        const fromCell = getCellElement(fromRow, fromCol);
        const toCell = getCellElement(toRow, toCol);
        
        toCell.innerHTML = fromCell.innerHTML;
        fromCell.innerHTML = '';
        
        // Verificar se virou dama
        if (gameBoard[toRow][toCol] === 'player' && toRow === 0) {
            gameBoard[toRow][toCol] = 'player-king';
            toCell.querySelector('.piece').classList.add('king');
        } else if (gameBoard[toRow][toCol] === 'ai' && toRow === 7) {
            gameBoard[toRow][toCol] = 'ai-king';
            toCell.querySelector('.piece').classList.add('king');
        }
        
        checkGameOver();
    }
    
    // Movimento da IA
    function aiMove() {
        if (!gameActive || currentPlayer !== 'ai') return;
        
        // Encontrar todas as peças da IA
        const aiPieces = [];
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (gameBoard[row][col] === 'ai' || gameBoard[row][col] === 'ai-king') {
                    aiPieces.push({ row, col });
                }
            }
        }
        
        // Coletar todos os movimentos válidos para a IA
        let allValidMoves = [];
        for (const piece of aiPieces) {
            const moves = getValidMoves(piece.row, piece.col);
            moves.forEach(move => {
                allValidMoves.push({
                    fromRow: piece.row,
                    fromCol: piece.col,
                    toRow: move.toRow,
                    toCol: move.toCol,
                    captures: move.captures,
                    score: calculateMoveScore(move)
                });
            });
        }
        
        // Priorizar capturas
        const captureMoves = allValidMoves.filter(move => move.captures.length > 0);
        if (captureMoves.length > 0) {
            allValidMoves = captureMoves;
        }
        
        // Escolher o melhor movimento
        if (allValidMoves.length > 0) {
            // Ordenar por pontuação (maior primeiro)
            allValidMoves.sort((a, b) => b.score - a.score);
            
            // Escolher um movimento aleatório entre os melhores
            const bestScore = allValidMoves[0].score;
            const bestMoves = allValidMoves.filter(move => move.score === bestScore);
            const randomMove = bestMoves[Math.floor(Math.random() * bestMoves.length)];
            
            // Executar o movimento
            movePiece(randomMove.fromRow, randomMove.fromCol, randomMove.toRow, randomMove.toCol);
            
            // Remover peças capturadas
            if (randomMove.captures.length > 0) {
                randomMove.captures.forEach(capture => {
                    gameBoard[capture.row][capture.col] = null;
                    const captureCell = getCellElement(capture.row, capture.col);
                    captureCell.innerHTML = '';
                });
                
                // Verificar capturas múltiplas
                const newValidMoves = getValidMoves(randomMove.toRow, randomMove.toCol)
                    .filter(move => move.captures.length > 0);
                
                if (newValidMoves.length > 0) {
                    // Continua a vez da IA para captura múltipla
                    setTimeout(aiMove, 800);
                    return;
                }
            }
            
            // Finalizar a vez da IA
            currentPlayer = 'player';
            updateStatus();
        } else {
            // Se não há movimentos válidos, o jogador vence
            playerScore++;
            playerScoreElem.textContent = playerScore;
            status.textContent = "Você venceu! A máquina não tem movimentos válidos.";
            gameActive = false;
        }
    }
    
    // Calcular pontuação para movimento da IA
    function calculateMoveScore(move) {
        let score = 0;
        
        // Priorizar capturas
        score += move.captures.length * 10;
        
        // Priorizar movimentos que viram damas
        if (gameBoard[move.fromRow][move.fromCol] === 'ai' && move.toRow === 7) {
            score += 5;
        }
        
        // Priorizar movimentos para o centro
        const centerCol = Math.abs(move.toCol - 3.5);
        score += (3.5 - centerCol) * 0.5;
        
        // Evitar ser capturado (avaliação simples)
        if (wouldBeCaptured(move.toRow, move.toCol)) {
            score -= 8;
        }
        
        // Adicionar aleatoriedade para variar os movimentos
        score += Math.random() * 2;
        
        return score;
    }
    
    // Verificar se uma posição seria capturada
    function wouldBeCaptured(row, col) {
        // Verificar se há peças inimigas que podem capturar esta posição
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (gameBoard[r][c] === 'player' || gameBoard[r][c] === 'player-king') {
                    const moves = getValidMoves(r, c);
                    for (const move of moves) {
                        if (move.captures.some(capture => 
                            capture.row === row && capture.col === col)) {
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }
    
    // Verificar se o jogo terminou
    function checkGameOver() {
        let playerPieces = 0;
        let aiPieces = 0;
        let playerHasMoves = false;
        let aiHasMoves = false;
        
        // Contar peças e verificar movimentos
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = gameBoard[row][col];
                if (piece === 'player' || piece === 'player-king') {
                    playerPieces++;
                    if (!playerHasMoves && getValidMoves(row, col).length > 0) {
                        playerHasMoves = true;
                    }
                } else if (piece === 'ai' || piece === 'ai-king') {
                    aiPieces++;
                    if (!aiHasMoves && getValidMoves(row, col).length > 0) {
                        aiHasMoves = true;
                    }
                }
            }
        }
        
        // Verificar condições de vitória
        if (playerPieces === 0 || !playerHasMoves) {
            aiScore++;
            aiScoreElem.textContent = aiScore;
            status.textContent = "Máquina venceu!";
            gameActive = false;
        } else if (aiPieces === 0 || !aiHasMoves) {
            playerScore++;
            playerScoreElem.textContent = playerScore;
            status.textContent = "Você venceu!";
            gameActive = false;
        }
    }
    
    // Atualizar status do jogo
    function updateStatus() {
        if (currentPlayer === 'player') {
            status.textContent = "Sua vez!";
        } else {
            status.textContent = "Vez da máquina...";
        }
    }
    
    // Obter elemento da célula
    function getCellElement(row, col) {
        return document.querySelector(`#damas-modal .cell[data-row="${row}"][data-col="${col}"]`);
    }
    
    // Verificar se a posição é válida
    function isValidPosition(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }
    
    // Verificar se é peça oponente
    function isOpponent(piece1, piece2) {
        if (!piece1 || !piece2) return false;
        
        const isPiece1Player = piece1.startsWith('player');
        const isPiece2Player = piece2.startsWith('player');
        
        return isPiece1Player !== isPiece2Player;
    }
    
    // Salvar jogo
    function saveGame() {
        const gameState = {
            board: gameBoard,
            currentPlayer: currentPlayer,
            playerScore: playerScore,
            aiScore: aiScore
        };
        
        localStorage.setItem('damasGame', JSON.stringify(gameState));
        status.textContent = "Jogo salvo!";
        
        setTimeout(() => {
            if (gameActive) updateStatus();
        }, 1500);
    }
    
    // Carregar jogo
    function loadGame() {
        const savedGame = localStorage.getItem('damasGame');
        
        if (savedGame) {
            const gameState = JSON.parse(savedGame);
            
            gameBoard = gameState.board;
            currentPlayer = gameState.currentPlayer;
            playerScore = gameState.playerScore;
            aiScore = gameState.aiScore;
            
            playerScoreElem.textContent = playerScore;
            aiScoreElem.textContent = aiScore;
            
            // Atualizar tabuleiro visualmente
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    const cell = getCellElement(row, col);
                    cell.innerHTML = '';
                    
                    if (gameBoard[row][col]) {
                        const piece = document.createElement('div');
                        piece.classList.add('piece');
                        
                        if (gameBoard[row][col].startsWith('player')) {
                            piece.classList.add('player');
                            if (gameBoard[row][col] === 'player-king') {
                                piece.classList.add('king');
                            }
                        } else {
                            piece.classList.add('ai');
                            if (gameBoard[row][col] === 'ai-king') {
                                piece.classList.add('king');
                            }
                        }
                        
                        cell.appendChild(piece);
                    }
                }
            }
            
            gameActive = true;
            clearSelection();
            updateStatus();
            
            // Se for a vez da IA, fazer movimento
            if (currentPlayer === 'ai') {
                setTimeout(aiMove, 800);
            }
        } else {
            status.textContent = "Nenhum jogo salvo encontrado.";
        }
    }
    
    // Iniciar novo jogo
    function startNewGame() {
        initializeBoard();
        clearSelection();
        gameActive = true;
        updateStatus();
    }
    
    // Event listeners
    newGameBtn.addEventListener('click', startNewGame);
    saveGameBtn.addEventListener('click', saveGame);
    loadGameBtn.addEventListener('click', loadGame);
    
    playerStartsBtn.addEventListener('click', function() {
        currentPlayer = 'player';
        startNewGame();
    });
    
    aiStartsBtn.addEventListener('click', function() {
        currentPlayer = 'ai';
        startNewGame();
        setTimeout(aiMove, 800);
    });
    
    // Inicializar o jogo
    initializeBoard();
}

// Configurar event listeners do jogo de damas
function setupDamasEventListeners() {
    // Fechar modal
    document.getElementById('close-damas-modal').addEventListener('click', closeDamasModal);
}

// Fechar modal do jogo de damas
function closeDamasModal() {
    const modal = document.getElementById('damas-modal');
    if (modal) {
        modal.remove();
    }
}

// ========== FIM DO JOGO DE DAMAS ========== //

// ========== JOGO DA VELHA ========== //

// Adicionar o jogo da velha à lista de jogos
function addTicTacToeGame() {
    // Verificar se o jogo da velha já existe para não duplicar
    if (!games.find(game => game.title === "Jogo da Velha")) {
        games.push({
            title: "Jogo da Velha",
            description: "Jogo da Velha desenvolvido pela IA Claude.",
            type: "tictactoe",
            // Não precisa de questions para este tipo de jogo
        });
        saveData();
    }
}

// Função para iniciar o jogo da velha
function startTicTacToe() {
    // Criar modal específico para o jogo da velha
    createTicTacToeModal();
}

// Criar modal do jogo da velha
function createTicTacToeModal() {
    // Fechar modais abertos primeiro
    closeQuizModal();
    closePlayQuizModal();
    closeSorterModal();
    closeDamasModal();
    
    // Criar elemento modal para o jogo da velha
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'tictactoe-modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 700px;">
            <div class="modal-header">
                <h2>Jogo da Velha - Jogador vs Máquina</h2>
                <button class="btn-close" id="close-tictactoe-modal">&times;</button>
            </div>
            <div class="modal-body">
                <div class="tictactoe-container">
                    <h1>🎯 Jogo da Velha</h1>
                    
                    <div class="setup-screen" id="tictactoe-setupScreen">
                        <div class="setup-section">
                            <h3>🎮 Escolha seu símbolo:</h3>
                            <div class="option-group">
                                <button class="btn selected" id="tictactoe-symbolX">❌ X</button>
                                <button class="btn" id="tictactoe-symbolO">⭕ O</button>
                            </div>
                        </div>

                        <div class="setup-section">
                            <h3>⚡ Nível de dificuldade:</h3>
                            <div class="option-group">
                                <button class="btn selected" id="tictactoe-diff1">😊 Nível 1</button>
                                <button class="btn" id="tictactoe-diff2">🙂 Nível 2</button>
                                <button class="btn" id="tictactoe-diff3">😐 Nível 3</button>
                                <button class="btn" id="tictactoe-diff4">😈 Nível 4</button>
                            </div>
                            <div class="difficulty-info" id="tictactoe-difficultyInfo">
                                <strong>Nível 1 - Fácil:</strong> Você sempre vencerá! A máquina joga de forma aleatória.
                            </div>
                        </div>

                        <div class="setup-section">
                            <h3>🚀 Quem começará a primeira partida?</h3>
                            <div class="option-group">
                                <button class="btn btn-secondary" id="tictactoe-playerStarts">🎮 Eu começo</button>
                                <button class="btn btn-secondary" id="tictactoe-machineStarts">🤖 Máquina começa</button>
                            </div>
                        </div>
                    </div>

                    <div class="game-content" id="tictactoe-gameContent" style="display: none;">
                        <div class="board-container">
                            <div class="game-info" id="tictactoe-gameInfo">
                                <div><strong>Você:</strong> <span id="tictactoe-playerSymbolDisplay">X</span> | <strong>Máquina:</strong> <span id="tictactoe-machineSymbolDisplay">O</span></div>
                                <div><strong>Dificuldade:</strong> <span id="tictactoe-currentDifficulty">Nível 1</span></div>
                            </div>

                            <div class="status" id="tictactoe-status">Sua vez! Clique em uma célula.</div>
                            
                            <div class="board" id="tictactoe-board">
                                <button class="cell" data-index="0"></button>
                                <button class="cell" data-index="1"></button>
                                <button class="cell" data-index="2"></button>
                                <button class="cell" data-index="3"></button>
                                <button class="cell" data-index="4"></button>
                                <button class="cell" data-index="5"></button>
                                <button class="cell" data-index="6"></button>
                                <button class="cell" data-index="7"></button>
                                <button class="cell" data-index="8"></button>
                            </div>

                            <div class="controls">
                                <button class="btn" id="tictactoe-resetGame">🔄 Nova Partida</button>
                                <button class="btn btn-back" id="tictactoe-backToSetup">⬅️ Voltar ao Início</button>
                                <button class="btn" id="tictactoe-resetAll">📊 Resetar Placar</button>
                            </div>
                        </div>

                        <div class="scoreboard">
                            <h3>📈 Placar</h3>
                            <div class="score-item">
                                <span class="score-label" id="tictactoe-playerScoreLabel">🎮 Jogador (X)</span>
                                <span class="score-value" id="tictactoe-playerScore">0</span>
                            </div>
                            <div class="score-item">
                                <span class="score-label" id="tictactoe-machineScoreLabel">🤖 Máquina (O)</span>
                                <span class="score-value" id="tictactoe-machineScore">0</span>
                            </div>
                            <div class="score-item">
                                <span class="score-label">🤝 Empates</span>
                                <span class="score-value" id="tictactoe-drawScore">0</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Inicializar o jogo da velha
    initializeTicTacToe();
    
    // Mostrar modal
    modal.classList.remove('hidden');
    
    // Event listeners para o jogo da velha
    setupTicTacToeEventListeners();
}

// Inicializar o jogo da velha
function initializeTicTacToe() {
    // Variáveis do jogo da velha
    window.ticTacToe = {
        board: ['', '', '', '', '', '', '', '', ''],
        currentPlayer: 'X',
        gameActive: true,
        playerScore: 0,
        machineScore: 0,
        drawScore: 0,
        firstPlayer: 'player',
        lastWinner: null,
        playerSymbol: 'X',
        machineSymbol: 'O',
        difficulty: 1,
        winningConditions: [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ],
        difficultyDescriptions: {
            1: '<strong>Nível 1 - Fácil:</strong> Você sempre vencerá! A máquina joga de forma aleatória.',
            2: '<strong>Nível 2 - Médio:</strong> Você pode ganhar! A máquina às vezes comete erros.',
            3: '<strong>Nível 3 - Difícil:</strong> Você pode ganhar se começar! A máquina é inteligente.',
            4: '<strong>Nível 4 - Impossível:</strong> Você nunca vencerá! A máquina é perfeita.'
        }
    };
}

// Configurar event listeners do jogo da velha
function setupTicTacToeEventListeners() {
    // Símbolo X
    document.getElementById('tictactoe-symbolX').addEventListener('click', function() {
        ticTacToeSelectSymbol('X');
    });
    
    // Símbolo O
    document.getElementById('tictactoe-symbolO').addEventListener('click', function() {
        ticTacToeSelectSymbol('O');
    });
    
    // Dificuldades
    document.getElementById('tictactoe-diff1').addEventListener('click', function() {
        ticTacToeSelectDifficulty(1);
    });
    document.getElementById('tictactoe-diff2').addEventListener('click', function() {
        ticTacToeSelectDifficulty(2);
    });
    document.getElementById('tictactoe-diff3').addEventListener('click', function() {
        ticTacToeSelectDifficulty(3);
    });
    document.getElementById('tictactoe-diff4').addEventListener('click', function() {
        ticTacToeSelectDifficulty(4);
    });
    
    // Quem começa
    document.getElementById('tictactoe-playerStarts').addEventListener('click', function() {
        ticTacToeStartGame('player');
    });
    document.getElementById('tictactoe-machineStarts').addEventListener('click', function() {
        ticTacToeStartGame('machine');
    });
    
    // Botões do jogo
    document.getElementById('tictactoe-resetGame').addEventListener('click', ticTacToeResetGame);
    document.getElementById('tictactoe-backToSetup').addEventListener('click', ticTacToeBackToSetup);
    document.getElementById('tictactoe-resetAll').addEventListener('click', ticTacToeResetAll);
    
    // Células do tabuleiro
    document.querySelectorAll('#tictactoe-board .cell').forEach(cell => {
        cell.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            ticTacToeMakeMove(index);
        });
    });
    
    // Fechar modal
    document.getElementById('close-tictactoe-modal').addEventListener('click', closeTicTacToeModal);
}

// Funções do jogo da velha
function ticTacToeSelectSymbol(symbol) {
    window.ticTacToe.playerSymbol = symbol;
    window.ticTacToe.machineSymbol = symbol === 'X' ? 'O' : 'X';
    
    document.getElementById('tictactoe-symbolX').classList.remove('selected');
    document.getElementById('tictactoe-symbolO').classList.remove('selected');
    document.getElementById('tictactoe-symbol' + symbol).classList.add('selected');
}

function ticTacToeSelectDifficulty(level) {
    window.ticTacToe.difficulty = level;
    
    for (let i = 1; i <= 4; i++) {
        document.getElementById('tictactoe-diff' + i).classList.remove('selected');
    }
    document.getElementById('tictactoe-diff' + level).classList.add('selected');
    document.getElementById('tictactoe-difficultyInfo').innerHTML = window.ticTacToe.difficultyDescriptions[level];
}

function ticTacToeStartGame(starter) {
    window.ticTacToe.firstPlayer = starter;
    document.getElementById('tictactoe-setupScreen').style.display = 'none';
    document.getElementById('tictactoe-gameContent').style.display = 'flex';
    
    // Atualiza as informações do jogo
    document.getElementById('tictactoe-playerSymbolDisplay').textContent = window.ticTacToe.playerSymbol;
    document.getElementById('tictactoe-machineSymbolDisplay').textContent = window.ticTacToe.machineSymbol;
    document.getElementById('tictactoe-currentDifficulty').textContent = `Nível ${window.ticTacToe.difficulty}`;
    document.getElementById('tictactoe-playerScoreLabel').textContent = `🎮 Jogador (${window.ticTacToe.playerSymbol})`;
    document.getElementById('tictactoe-machineScoreLabel').textContent = `🤖 Máquina (${window.ticTacToe.machineSymbol})`;
    
    if (starter === 'machine') {
        window.ticTacToe.currentPlayer = window.ticTacToe.machineSymbol;
        setTimeout(ticTacToeMachineMove, 500);
        ticTacToeUpdateStatus('🤖 Máquina está pensando...');
    } else {
        window.ticTacToe.currentPlayer = window.ticTacToe.playerSymbol;
        ticTacToeUpdateStatus('🎮 Sua vez! Clique em uma célula.');
    }
}

function ticTacToeBackToSetup() {
    document.getElementById('tictactoe-gameContent').style.display = 'none';
    document.getElementById('tictactoe-setupScreen').style.display = 'flex';
    ticTacToeResetGameState();
}

function ticTacToeResetGameState() {
    window.ticTacToe.board = ['', '', '', '', '', '', '', '', ''];
    window.ticTacToe.gameActive = true;
    window.ticTacToe.lastWinner = null;
    ticTacToeUpdateBoard();
}

function ticTacToeMakeMove(index) {
    if (window.ticTacToe.board[index] !== '' || !window.ticTacToe.gameActive || window.ticTacToe.currentPlayer === window.ticTacToe.machineSymbol) {
        return;
    }

    window.ticTacToe.board[index] = window.ticTacToe.currentPlayer;
    ticTacToeUpdateBoard();

    if (ticTacToeCheckWinner()) {
        window.ticTacToe.gameActive = false;
        window.ticTacToe.playerScore++;
        window.ticTacToe.lastWinner = 'player';
        ticTacToeUpdateScore();
        ticTacToeUpdateStatus('🎉 Parabéns! Você venceu!', 'winner');
        return;
    }

    if (ticTacToeIsDraw()) {
        window.ticTacToe.gameActive = false;
        window.ticTacToe.drawScore++;
        window.ticTacToe.lastWinner = null;
        ticTacToeUpdateScore();
        ticTacToeUpdateStatus('🤝 Empate! Ninguém venceu.');
        return;
    }

    window.ticTacToe.currentPlayer = window.ticTacToe.machineSymbol;
    ticTacToeUpdateStatus('🤖 Máquina está pensando...');
    setTimeout(ticTacToeMachineMove, 800);
}

function ticTacToeMachineMove() {
    if (!window.ticTacToe.gameActive) return;

    let bestMove = ticTacToeGetBestMove();
    window.ticTacToe.board[bestMove] = window.ticTacToe.machineSymbol;
    ticTacToeUpdateBoard();

    if (ticTacToeCheckWinner()) {
        window.ticTacToe.gameActive = false;
        window.ticTacToe.machineScore++;
        window.ticTacToe.lastWinner = 'machine';
        ticTacToeUpdateScore();
        ticTacToeUpdateStatus('🤖 A máquina venceu! Tente novamente.', 'winner');
        return;
    }

    if (ticTacToeIsDraw()) {
        window.ticTacToe.gameActive = false;
        window.ticTacToe.drawScore++;
        window.ticTacToe.lastWinner = null;
        ticTacToeUpdateScore();
        ticTacToeUpdateStatus('🤝 Empate! Ninguém venceu.');
        return;
    }

    window.ticTacToe.currentPlayer = window.ticTacToe.playerSymbol;
    ticTacToeUpdateStatus('🎮 Sua vez! Clique em uma célula.');
}

function ticTacToeGetBestMove() {
    const availableMoves = window.ticTacToe.board.map((cell, index) => cell === '' ? index : null).filter(cell => cell !== null);
    
    switch(window.ticTacToe.difficulty) {
        case 1: // Nível 1 - Jogador sempre vence (máquina joga aleatório)
            return availableMoves[Math.floor(Math.random() * availableMoves.length)];
        
        case 2: // Nível 2 - Jogador pode ganhar (máquina comete erros 40% das vezes)
            if (Math.random() < 0.4) {
                return availableMoves[Math.floor(Math.random() * availableMoves.length)];
            }
            return ticTacToeGetStrategicMove(availableMoves);
        
        case 3: // Nível 3 - Jogador pode ganhar se começar (máquina inteligente mas não perfeita)
            if (Math.random() < 0.1) {
                return availableMoves[Math.floor(Math.random() * availableMoves.length)];
            }
            return ticTacToeGetStrategicMove(availableMoves);
        
        case 4: // Nível 4 - Jogador nunca vence (máquina perfeita)
            return ticTacToeGetPerfectMove(availableMoves);
        
        default:
            return ticTacToeGetStrategicMove(availableMoves);
    }
}

function ticTacToeGetStrategicMove(availableMoves) {
    // Primeiro, tenta vencer
    for (let i = 0; i < 9; i++) {
        if (window.ticTacToe.board[i] === '') {
            window.ticTacToe.board[i] = window.ticTacToe.machineSymbol;
            if (ticTacToeCheckWinner()) {
                window.ticTacToe.board[i] = '';
                return i;
            }
            window.ticTacToe.board[i] = '';
        }
    }

    // Depois, tenta bloquear o jogador
    for (let i = 0; i < 9; i++) {
        if (window.ticTacToe.board[i] === '') {
            window.ticTacToe.board[i] = window.ticTacToe.playerSymbol;
            if (ticTacToeCheckWinner()) {
                window.ticTacToe.board[i] = '';
                return i;
            }
            window.ticTacToe.board[i] = '';
        }
    }

    // Prioriza o centro
    if (window.ticTacToe.board[4] === '') {
        return 4;
    }

    // Prioriza os cantos
    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(i => window.ticTacToe.board[i] === '');
    if (availableCorners.length > 0) {
        return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }

    // Escolhe qualquer posição disponível
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

function ticTacToeGetPerfectMove(availableMoves) {
    // Implementação minimax para nível impossível
    let bestScore = -Infinity;
    let bestMove = availableMoves[0];

    for (let move of availableMoves) {
        window.ticTacToe.board[move] = window.ticTacToe.machineSymbol;
        let score = ticTacToeMinimax(window.ticTacToe.board, 0, false);
        window.ticTacToe.board[move] = '';

        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
    }

    return bestMove;
}

function ticTacToeMinimax(board, depth, isMaximizing) {
    let result = ticTacToeCheckGameState();
    if (result !== null) {
        return result === window.ticTacToe.machineSymbol ? 10 - depth : result === window.ticTacToe.playerSymbol ? depth - 10 : 0;
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = window.ticTacToe.machineSymbol;
                let score = ticTacToeMinimax(board, depth + 1, false);
                board[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = window.ticTacToe.playerSymbol;
                let score = ticTacToeMinimax(board, depth + 1, true);
                board[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

function ticTacToeCheckGameState() {
    for (let condition of window.ticTacToe.winningConditions) {
        const [a, b, c] = condition;
        if (window.ticTacToe.board[a] && window.ticTacToe.board[a] === window.ticTacToe.board[b] && window.ticTacToe.board[a] === window.ticTacToe.board[c]) {
            return window.ticTacToe.board[a];
        }
    }
    return window.ticTacToe.board.every(cell => cell !== '') ? 'tie' : null;
}

function ticTacToeCheckWinner() {
    return window.ticTacToe.winningConditions.some(condition => {
        const [a, b, c] = condition;
        return window.ticTacToe.board[a] && window.ticTacToe.board[a] === window.ticTacToe.board[b] && window.ticTacToe.board[a] === window.ticTacToe.board[c];
    });
}

function ticTacToeIsDraw() {
    return window.ticTacToe.board.every(cell => cell !== '');
}

function ticTacToeUpdateBoard() {
    const cells = document.querySelectorAll('#tictactoe-board .cell');
    cells.forEach((cell, index) => {
        cell.textContent = window.ticTacToe.board[index];
        cell.disabled = window.ticTacToe.board[index] !== '' || !window.ticTacToe.gameActive;
        cell.className = 'cell';
        if (window.ticTacToe.board[index] === 'X') {
            cell.classList.add('x');
        } else if (window.ticTacToe.board[index] === 'O') {
            cell.classList.add('o');
        }
    });
}

function ticTacToeUpdateStatus(message, className = '') {
    const statusElement = document.getElementById('tictactoe-status');
    statusElement.textContent = message;
    statusElement.className = 'status ' + className;
}

function ticTacToeUpdateScore() {
    document.getElementById('tictactoe-playerScore').textContent = window.ticTacToe.playerScore;
    document.getElementById('tictactoe-machineScore').textContent = window.ticTacToe.machineScore;
    document.getElementById('tictactoe-drawScore').textContent = window.ticTacToe.drawScore;
}

function ticTacToeResetGame() {
    window.ticTacToe.board = ['', '', '', '', '', '', '', '', ''];
    window.ticTacToe.gameActive = true;
    
    // Determina quem começa baseado no último vencedor
    if (window.ticTacToe.lastWinner === 'player') {
        window.ticTacToe.currentPlayer = window.ticTacToe.playerSymbol;
        ticTacToeUpdateStatus('🎮 Você venceu a última! Sua vez de começar.');
    } else if (window.ticTacToe.lastWinner === 'machine') {
        window.ticTacToe.currentPlayer = window.ticTacToe.machineSymbol;
        ticTacToeUpdateStatus('🤖 Máquina venceu a última! Ela começará.');
        setTimeout(ticTacToeMachineMove, 500);
    } else {
        // Em caso de empate, mantém o primeiro jogador original
        if (window.ticTacToe.firstPlayer === 'machine') {
            window.ticTacToe.currentPlayer = window.ticTacToe.machineSymbol;
            ticTacToeUpdateStatus('🤖 Máquina começará novamente.');
            setTimeout(ticTacToeMachineMove, 500);
        } else {
            window.ticTacToe.currentPlayer = window.ticTacToe.playerSymbol;
            ticTacToeUpdateStatus('🎮 Sua vez! Clique em uma célula.');
        }
    }
    
    ticTacToeUpdateBoard();
}

function ticTacToeResetAll() {
    ticTacToeResetGameState();
    window.ticTacToe.playerScore = 0;
    window.ticTacToe.machineScore = 0;
    window.ticTacToe.drawScore = 0;
    window.ticTacToe.lastWinner = null;
    ticTacToeUpdateScore();
    ticTacToeUpdateStatus('📊 Placar resetado! Boa sorte!');
}

// Fechar modal do jogo da velha
function closeTicTacToeModal() {
    const modal = document.getElementById('tictactoe-modal');
    if (modal) {
        modal.remove();
    }
}

// ========== FIM DO JOGO DA VELHA ========== //

// Utilitário: Embaralhar array
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Utilitário: Mostrar mensagem
function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.className = `message ${type}`;
    }
}

// Utilitário: Gerar ID único
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Utilitário: Formatar data
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

// Adicionar alguns jogos de exemplo se não existirem
function addSampleGames() {
    if (games.length === 0) {
        games.push({
            title: "Quiz de Conhecimentos Gerais",
            description: "Teste seus conhecimentos em diversas áreas",
            type: "quiz",
            questions: [
                {
                    text: "Qual é a capital do Brasil?",
                    options: {
                        A: "Rio de Janeiro",
                        B: "São Paulo",
                        C: "Brasília",
                        D: "Belo Horizonte"
                    },
                    correct: "C"
                },
                {
                    text: "Quantos planetas existem no sistema solar?",
                    options: {
                        A: "7",
                        B: "8",
                        C: "9",
                        D: "10"
                    },
                    correct: "B"
                }
            ]
        });
        
        // Adicionar o sorteador
        addSorterGame();
        
        // Adicionar o jogo de damas
        addDamasGame();
        
        // Adicionar o jogo da velha
        addTicTacToeGame();
        
        saveData();
    } else {
        // Verificar se o sorteador já está na lista, se não, adicionar
        addSorterGame();
        // Verificar se o jogo de damas já está na lista, se não, adicionar
        addDamasGame();
        // Verificar se o jogo da velha já está na lista, se não, adicionar
        addTicTacToeGame();
    }
}