// js/auth.js - Adaptado para usar LOGIN
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const login = document.getElementById('login').value;
            const senha = document.getElementById('senha').value;
            const mensagem = document.getElementById('mensagem');
            
            // Limpar mensagens anteriores
            mensagem.textContent = '';
            mensagem.className = 'mensagem';
            
            // Validações básicas
            if (!login || !senha) {
                mensagem.textContent = 'Por favor, preencha todos os campos.';
                mensagem.className = 'mensagem erro';
                return;
            }
            
            // Verificar login no banco de dados simulado
            const usuario = database.verificarLogin(login, senha);
            
            if (usuario) {
                // Salvar informações do usuário no localStorage
                localStorage.setItem('userName', usuario.nome);
                localStorage.setItem('userId', usuario.id_usuario);
                localStorage.setItem('userAccess', usuario.nivel_acesso);
                
                // Mensagem de sucesso
                mensagem.textContent = `Bem-vindo, ${usuario.nome}!`;
                mensagem.className = 'mensagem sucesso';
                
                // Redirecionar após breve delay
                setTimeout(() => {
                    window.location.href = 'home.html';
                }, 1000);
            } else {
                mensagem.textContent = 'Login ou senha inválidos.';
                mensagem.className = 'mensagem erro';
            }
        });
    }
    
    // Verificar se usuário está logado (para páginas protegidas)
    const paginasProtegidas = ['home.html', 'produtos.html', 'estoque.html'];
    const paginaAtual = window.location.pathname.split('/').pop();
    
    if (paginasProtegidas.includes(paginaAtual) && !localStorage.getItem('userName')) {
        window.location.href = 'index.html';
    }
    
    // Preencher informações do usuário nas páginas protegidas
    if (paginasProtegidas.includes(paginaAtual)) {
        const userNameElement = document.getElementById('userName');
        if (userNameElement) {
            userNameElement.textContent = localStorage.getItem('userName') || 'Usuário';
        }
    }
});