// js/estoque.js - Gerenciador de Estoque
class EstoqueManager {
    constructor() {
        this.produtos = [];
        this.init();
    }

    init() {
        this.carregarProdutos();
        this.configurarEventos();
    }

    configurarEventos() {
        document.getElementById('movimentacaoForm').addEventListener('submit', (e) => this.registrarMovimentacao(e));
        document.getElementById('tipoMovimentacao').addEventListener('change', (e) => this.atualizarInterfaceMovimentacao(e));
    }

    carregarProdutos() {
        try {
            this.produtos = database.getProdutos();
            this.preencherSelectProdutos();
            this.exibirProdutosOrdenados();
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
            this.mostrarMensagem('Erro ao carregar produtos', 'erro');
        }
    }

    preencherSelectProdutos() {
        const select = document.getElementById('produtoSelect');
        select.innerHTML = '<option value="">Selecione um produto</option>';
        
        this.produtos.forEach(produto => {
            const option = document.createElement('option');
            option.value = produto.id_produto;
            option.textContent = `${produto.nome} (Estoque: ${produto.quantidade_estoque})`;
            option.dataset.estoque = produto.quantidade_estoque;
            select.appendChild(option);
        });
    }

    exibirProdutosOrdenados() {
        // Ordenação alfabética usando Bubble Sort
        const produtosOrdenados = this.bubbleSort([...this.produtos], 'nome');
        
        const tbody = document.getElementById('estoqueBody');
        tbody.innerHTML = '';

        if (produtosOrdenados.length === 0) {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="4" style="text-align: center; color: #666;">Nenhum produto cadastrado</td>`;
            tbody.appendChild(tr);
            return;
        }

        produtosOrdenados.forEach(produto => {
            const tr = document.createElement('tr');
            const status = produto.quantidade_estoque <= produto.estoque_minimo ? 
                '<span class="status-alerta">⬤ ALERTA</span>' : 
                '<span class="status-ok">⬤ OK</span>';
            
            tr.innerHTML = `
                <td>${produto.nome}</td>
                <td>${produto.quantidade_estoque}</td>
                <td>${produto.estoque_minimo}</td>
                <td>${status}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    // Algoritmo de ordenação Bubble Sort
    bubbleSort(array, key) {
        const n = array.length;
        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - i - 1; j++) {
                if (array[j][key].localeCompare(array[j + 1][key]) > 0) {
                    // Troca os elementos
                    [array[j], array[j + 1]] = [array[j + 1], array[j]];
                }
            }
        }
        return array;
    }

    async registrarMovimentacao(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const movimentacao = Object.fromEntries(formData);
        
        // Converter tipos
        movimentacao.id_produto = parseInt(movimentacao.id_produto);
        movimentacao.quantidade = parseInt(movimentacao.quantidade);
        movimentacao.id_usuario = parseInt(localStorage.getItem('userId') || '1');

        // Validações
        const erros = this.validarMovimentacao(movimentacao);
        if (erros.length > 0) {
            this.mostrarMensagem(erros.join('<br>'), 'erro');
            return;
        }

        try {
            const produto = this.produtos.find(p => p.id_produto == movimentacao.id_produto);
            
            if (!produto) {
                this.mostrarMensagem('Produto não encontrado.', 'erro');
                return;
            }

            // Verificar se é saída e se há estoque suficiente
            if (movimentacao.tipo === 'saida') {
                if (produto.quantidade_estoque < movimentacao.quantidade) {
                    this.mostrarMensagem(`Estoque insuficiente! Disponível: ${produto.quantidade_estoque} unidades`, 'erro');
                    return;
                }
                
                // Atualizar estoque para saída
                produto.quantidade_estoque -= movimentacao.quantidade;
            } else {
                // Atualizar estoque para entrada
                produto.quantidade_estoque += movimentacao.quantidade;
            }

            // Salvar produto atualizado
            database.salvarProduto(produto);
            
            // Registrar movimentação
            database.salvarMovimentacao(movimentacao);
            
            this.mostrarMensagem(`Movimentação de ${movimentacao.tipo} registrada com sucesso!`, 'sucesso');
            
            // Verificar alerta de estoque mínimo após saída
            if (movimentacao.tipo === 'saida' && produto.quantidade_estoque <= produto.estoque_minimo) {
                setTimeout(() => {
                    this.mostrarAlertaEstoque(produto);
                }, 1000);
            }
            
            // Limpar formulário e recarregar dados
            e.target.reset();
            document.getElementById('data_movimentacao').valueAsDate = new Date();
            document.getElementById('observacao').value = '';
            
            this.carregarProdutos();
        } catch (error) {
            console.error('Erro ao registrar movimentação:', error);
            this.mostrarMensagem('Erro ao registrar movimentação', 'erro');
        }
    }

    validarMovimentacao(movimentacao) {
        const erros = [];
        
        if (!movimentacao.id_produto) {
            erros.push('Selecione um produto');
        }
        
        if (!movimentacao.quantidade || movimentacao.quantidade <= 0) {
            erros.push('Quantidade deve ser maior que zero');
        }
        
        if (!movimentacao.data_movimentacao) {
            erros.push('Data da movimentação é obrigatória');
        }
        
        // Verificar data futura
        const dataMovimentacao = new Date(movimentacao.data_movimentacao);
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        
        if (dataMovimentacao > hoje) {
            erros.push('Data da movimentação não pode ser futura');
        }
        
        return erros;
    }

    atualizarInterfaceMovimentacao(e) {
        const tipo = e.target.value;
        const produtoSelect = document.getElementById('produtoSelect');
        const selectedOption = produtoSelect.options[produtoSelect.selectedIndex];
        
        if (tipo === 'saida' && selectedOption && selectedOption.value) {
            const estoqueAtual = parseInt(selectedOption.dataset.estoque || 0);
            if (estoqueAtual === 0) {
                this.mostrarMensagem('Este produto está com estoque zerado!', 'erro');
            }
        }
    }

    mostrarAlertaEstoque(produto) {
        const alerta = `
            ⚠️ ALERTA DE ESTOQUE BAIXO ⚠️
            Produto: ${produto.nome}
            Estoque atual: ${produto.quantidade_estoque} unidades
            Estoque mínimo: ${produto.estoque_minimo} unidades
            Status: ${produto.quantidade_estoque === 0 ? 'ESTOQUE ZERADO' : 'ABAIXO DO MÍNIMO'}
        `;
        
        alert(alerta);
        
        // Também mostrar como mensagem no sistema
        this.mostrarMensagem(`ALERTA: ${produto.nome} está com estoque baixo!`, 'erro');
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

// Inicializar gerenciador de estoque quando a página carregar
document.addEventListener('DOMContentLoaded', function() {
    window.estoqueManager = new EstoqueManager();
});