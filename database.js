// js/database.js - Adaptado para SEU banco de dados
class Database {
    constructor() {
        this.init();
    }

    init() {
        // Inicializar dados se não existirem - usando SUA estrutura
        if (!localStorage.getItem('produtos')) {
            const produtos = [
                {
                    id_produto: 1,
                    nome: 'Detergente Neutro',
                    composicao_quimica: 'Lauril Éter Sulfato de Sódio',
                    fragrancia: 'Limão',
                    volume: 500.00,
                    tipo_embalagem: 'Plástico',
                    aplicacao: 'domestica',
                    lote_fabricacao: 'LOTE001',
                    data_validade: '2024-12-31',
                    estoque_minimo: 10,
                    quantidade_estoque: 25,
                    ativo: true,
                    data_cadastro: new Date().toISOString()
                },
                {
                    id_produto: 2,
                    nome: 'Desinfetante',
                    composicao_quimica: 'Cloreto de Benzalcônio',
                    fragrancia: 'Pinho',
                    volume: 1000.00,
                    tipo_embalagem: 'Spray',
                    aplicacao: 'hospitalar',
                    lote_fabricacao: 'LOTE002',
                    data_validade: '2024-10-15',
                    estoque_minimo: 5,
                    quantidade_estoque: 8,
                    ativo: true,
                    data_cadastro: new Date().toISOString()
                },
                {
                    id_produto: 3,
                    nome: 'Sabão em Pó',
                    composicao_quimica: 'Carbonato de Sódio',
                    fragrancia: 'Lavanda',
                    volume: 2000.00,
                    tipo_embalagem: 'Papel',
                    aplicacao: 'industrial',
                    lote_fabricacao: 'LOTE003',
                    data_validade: '2025-03-20',
                    estoque_minimo: 15,
                    quantidade_estoque: 30,
                    ativo: true,
                    data_cadastro: new Date().toISOString()
                }
            ];
            localStorage.setItem('produtos', JSON.stringify(produtos));
        }

        if (!localStorage.getItem('movimentacoes')) {
            const movimentacoes = [
                {
                    id_movimentacao: 1,
                    id_produto: 1,
                    id_usuario: 1,
                    tipo: 'entrada',
                    quantidade: 50,
                    data_movimentacao: new Date('2024-01-15').toISOString(),
                    observacao: 'Compra inicial'
                },
                {
                    id_movimentacao: 2,
                    id_produto: 2,
                    id_usuario: 2,
                    tipo: 'entrada',
                    quantidade: 20,
                    data_movimentacao: new Date('2024-01-10').toISOString(),
                    observacao: 'Estoque inicial'
                }
            ];
            localStorage.setItem('movimentacoes', JSON.stringify(movimentacoes));
        }

        if (!localStorage.getItem('usuarios')) {
            const usuarios = [
                {
                    id_usuario: 1,
                    nome: 'Administrador',
                    login: 'admin',
                    senha: '123456',
                    nivel_acesso: 'admin',
                    data_criacao: new Date().toISOString()
                },
                {
                    id_usuario: 2,
                    nome: 'João Silva',
                    login: 'joao',
                    senha: '123456',
                    nivel_acesso: 'operador',
                    data_criacao: new Date().toISOString()
                },
                {
                    id_usuario: 3,
                    nome: 'Maria Santos',
                    login: 'maria',
                    senha: '123456',
                    nivel_acesso: 'operador',
                    data_criacao: new Date().toISOString()
                }
            ];
            localStorage.setItem('usuarios', JSON.stringify(usuarios));
        }
    }

    // Produtos - usando SEUS nomes de campos
    getProdutos() {
        return JSON.parse(localStorage.getItem('produtos') || '[]');
    }

    salvarProduto(produto) {
        const produtos = this.getProdutos();
        
        if (produto.id_produto) {
            // Atualizar
            const index = produtos.findIndex(p => p.id_produto === produto.id_produto);
            if (index !== -1) {
                produtos[index] = { ...produtos[index], ...produto };
            }
        } else {
            // Criar novo
            produto.id_produto = Date.now();
            produto.data_cadastro = new Date().toISOString();
            produto.ativo = true;
            if (!produto.quantidade_estoque) {
                produto.quantidade_estoque = 0;
            }
            produtos.push(produto);
        }
        
        localStorage.setItem('produtos', JSON.stringify(produtos));
        return produto;
    }

    excluirProduto(id) {
        const produtos = this.getProdutos().filter(p => p.id_produto !== id);
        localStorage.setItem('produtos', JSON.stringify(produtos));
        return true;
    }

    // Movimentações
    getMovimentacoes() {
        return JSON.parse(localStorage.getItem('movimentacoes') || '[]');
    }

    salvarMovimentacao(movimentacao) {
        const movimentacoes = this.getMovimentacoes();
        movimentacao.id_movimentacao = Date.now();
        movimentacao.data_movimentacao = new Date().toISOString();
        movimentacoes.push(movimentacao);
        localStorage.setItem('movimentacoes', JSON.stringify(movimentacoes));
        return movimentacao;
    }

    // Usuários - usando login em vez de email
    getUsuarios() {
        return JSON.parse(localStorage.getItem('usuarios') || '[]');
    }

    verificarLogin(login, senha) {
        const usuarios = this.getUsuarios();
        return usuarios.find(u => u.login === login && u.senha === senha);
    }

    // Método para buscar produtos por termo
    buscarProdutos(termo) {
        const produtos = this.getProdutos();
        if (!termo) return produtos;
        
        const termoLower = termo.toLowerCase();
        return produtos.filter(produto =>
            produto.nome.toLowerCase().includes(termoLower) ||
            (produto.fragrancia && produto.fragrancia.toLowerCase().includes(termoLower)) ||
            (produto.tipo_embalagem && produto.tipo_embalagem.toLowerCase().includes(termoLower))
        );
    }
}

// Instância global do banco de dados
const database = new Database();