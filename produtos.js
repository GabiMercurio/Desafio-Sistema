// js/produtos.js - Gerenciador de Produtos
class ProdutosManager {
    constructor() {
        this.produtos = [];
        this.produtoEditando = null;
        this.init();
    }

    init() {
        this.carregarProdutos();
        this.configurarEventos();
    }

    configurarEventos() {
        document.getElementById('produtoForm').addEventListener('submit', (e) => this.salvarProduto(e));
        document.getElementById('searchBtn').addEventListener('click', () => this.buscarProdutos());
        document.getElementById('btnLimparBusca').addEventListener('click', () => this.limparBusca());
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.buscarProdutos();
        });
        document.getElementById('btnCancelar').addEventListener('click', () => this.cancelarEdicao());
    }

    carregarProdutos() {
        try {
            this.produtos = database.getProdutos();
            this.exibirProdutos(this.produtos);
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
            this.mostrarMensagem('Erro ao carregar produtos', 'erro');
        }
    }

    exibirProdutos(produtos) {
        const tbody = document.getElementById('produtosBody');
        tbody.innerHTML = '';

        if (produtos.length === 0) {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="5" style="text-align: center; color: #666;">Nenhum produto encontrado</td>`;
            tbody.appendChild(tr);
            return;
        }

        produtos.forEach(produto => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${produto.nome}</td>
                <td>${produto.fragrancia || '-'}</td>
                <td>${produto.tipo_embalagem || '-'}</td>
                <td>
                    <span class="${produto.quantidade_estoque <= produto.estoque_minimo ? 'status-alerta' : 'status-ok'}">
                        ${produto.quantidade_estoque}
                    </span>
                </td>
                <td>
                    <button class="btn-edit" onclick="produtosManager.editarProduto(${produto.id_produto})">Editar</button>
                    <button class="btn-delete" onclick="produtosManager.excluirProduto(${produto.id_produto})">Excluir</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    async salvarProduto(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const produto = Object.fromEntries(formData);
        
        // Converter tipos - usando SEUS campos
        produto.volume = produto.volume ? parseFloat(produto.volume) : null;
        produto.estoque_minimo = parseInt(produto.estoque_minimo);
        produto.quantidade_estoque = produto.quantidade_estoque ? parseInt(produto.quantidade_estoque) : 0;

        // Validações
        const erros = this.validarProduto(produto);
        if (erros.length > 0) {
            this.mostrarMensagem(erros.join('<br>'), 'erro');
            return;
        }

        try {
            if (this.produtoEditando) {
                // Atualizar produto existente
                produto.id_produto = this.produtoEditando;
                database.salvarProduto(produto);
                this.mostrarMensagem('Produto atualizado com sucesso!', 'sucesso');
            } else {
                // Criar novo produto
                database.salvarProduto(produto);
                this.mostrarMensagem('Produto cadastrado com sucesso!', 'sucesso');
            }
            
            this.limparFormulario();
            this.carregarProdutos();
        } catch (error) {
            console.error('Erro ao salvar produto:', error);
            this.mostrarMensagem('Erro ao salvar produto', 'erro');
        }
    }

    validarProduto(produto) {
        const erros = [];
        
        if (!produto.nome || produto.nome.trim().length < 2) {
            erros.push('Nome do produto deve ter pelo menos 2 caracteres');
        }
        
        if (!produto.estoque_minimo || produto.estoque_minimo < 0) {
            erros.push('Estoque mínimo deve ser um número positivo');
        }
        
        if (produto.volume && produto.volume < 0) {
            erros.push('Volume deve ser um número positivo');
        }
        
        return erros;
    }

    editarProduto(id) {
        const produto = this.produtos.find(p => p.id_produto === id);
        if (produto) {
            this.produtoEditando = id;
            
            // Preencher formulário - usando SEUS campos
            document.getElementById('produtoId').value = produto.id_produto;
            document.getElementById('nome').value = produto.nome;
            document.getElementById('fragrancia').value = produto.fragrancia || '';
            document.getElementById('volume').value = produto.volume || '';
            document.getElementById('tipo_embalagem').value = produto.tipo_embalagem || '';
            document.getElementById('aplicacao').value = produto.aplicacao || 'domestica';
            document.getElementById('estoque_minimo').value = produto.estoque_minimo;
            document.getElementById('lote_fabricacao').value = produto.lote_fabricacao || '';
            document.getElementById('data_validade').value = produto.data_validade || '';
            document.getElementById('composicao_quimica').value = produto.composicao_quimica || '';
            
            // Atualizar UI
            document.getElementById('formTitle').textContent = 'Editar Produto';
            document.getElementById('btnSalvar').textContent = 'Atualizar Produto';
            document.getElementById('btnCancelar').style.display = 'inline-block';
            
            // Scroll para o formulário
            document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
        }
    }

    cancelarEdicao() {
        this.produtoEditando = null;
        this.limparFormulario();
        document.getElementById('formTitle').textContent = 'Cadastrar Novo Produto';
        document.getElementById('btnSalvar').textContent = 'Cadastrar Produto';
        document.getElementById('btnCancelar').style.display = 'none';
    }

    async excluirProduto(id) {
        const produto = this.produtos.find(p => p.id_produto === id);
        if (!produto) return;
        
        if (confirm(`Tem certeza que deseja excluir o produto "${produto.nome}"?`)) {
            try {
                // Verificar se há estoque antes de excluir
                if (produto.quantidade_estoque > 0) {
                    if (!confirm(`Atenção! Este produto ainda possui ${produto.quantidade_estoque} unidades em estoque. Deseja realmente excluir?`)) {
                        return;
                    }
                }
                
                database.excluirProduto(id);
                this.mostrarMensagem('Produto excluído com sucesso!', 'sucesso');
                this.carregarProdutos();
            } catch (error) {
                console.error('Erro ao excluir produto:', error);
                this.mostrarMensagem('Erro ao excluir produto', 'erro');
            }
        }
    }

    buscarProdutos() {
        const termo = document.getElementById('searchInput').value.trim();
        const produtosFiltrados = database.buscarProdutos(termo);
        this.exibirProdutos(produtosFiltrados);
        
        if (termo && produtosFiltrados.length === 0) {
            this.mostrarMensagem('Nenhum produto encontrado para a busca realizada.', 'erro');
        }
    }

    limparBusca() {
        document.getElementById('searchInput').value = '';
        this.carregarProdutos();
    }

    limparFormulario() {
        document.getElementById('produtoForm').reset();
        document.getElementById('produtoId').value = '';
        this.produtoEditando = null;
        document.getElementById('formTitle').textContent = 'Cadastrar Novo Produto';
        document.getElementById('btnSalvar').textContent = 'Cadastrar Produto';
        document.getElementById('btnCancelar').style.display = 'none';
    }

    mostrarMensagem(mensagem, tipo) {
        // Criar elemento de mensagem se não existir
        let mensagemDiv = document.getElementById('mensagemGlobal');
        if (!mensagemDiv) {
            mensagemDiv = document.createElement('div');
            mensagemDiv.id = 'mensagemGlobal';
            document.body.appendChild(mensagemDiv);
        }

        mensagemDiv.innerHTML = mensagem;
        mensagemDiv.className = `mensagem ${tipo}`;
        mensagemDiv.style.display = 'block';

        // Scroll para a mensagem
        mensagemDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });

        setTimeout(() => {
            mensagemDiv.style.display = 'none';
        }, 5000);
    }
}

// Inicializar gerenciador de produtos quando a página carregar
document.addEventListener('DOMContentLoaded', function() {
    window.produtosManager = new ProdutosManager();
});