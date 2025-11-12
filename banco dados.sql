-- Criar e usar o banco de dados
CREATE DATABASE IF NOT EXISTS seap_db;
USE seap_db;

-- Tabela de usuários
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    login VARCHAR(50) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    nivel_acesso ENUM('admin', 'operador') DEFAULT 'operador',
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de produtos
CREATE TABLE produtos (
    id_produto INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    composicao_quimica TEXT,
    fragrancia VARCHAR(50),
    volume DECIMAL(10,2),
    tipo_embalagem VARCHAR(50),
    aplicacao ENUM('domestica', 'industrial', 'hospitalar'),
    estoque_minimo INT DEFAULT 0,
    quantidade_estoque INT DEFAULT 0,
    data_validade DATE,
    lote_fabricacao VARCHAR(50),
    ativo BOOLEAN DEFAULT TRUE,
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de movimentações
CREATE TABLE movimentacoes (
    id_movimentacao INT AUTO_INCREMENT PRIMARY KEY,
    id_produto INT,
    id_usuario INT,
    tipo ENUM('entrada', 'saida') NOT NULL,
    quantidade INT NOT NULL,
    data_movimentacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    observacao TEXT,
    FOREIGN KEY (id_produto) REFERENCES produtos(id_produto),
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);

-- Inserir dados de exemplo
INSERT INTO usuarios (nome, login, senha, nivel_acesso) VALUES 
('Administrador', 'admin', '123456', 'admin'),
('João Silva', 'joao', '123456', 'operador'),
('Maria Santos', 'maria', '123456', 'operador');

INSERT INTO produtos (nome, composicao_quimica, fragrancia, volume, tipo_embalagem, aplicacao, estoque_minimo, quantidade_estoque, data_validade, lote_fabricacao) VALUES 
('Detergente Neutro', 'Lauril Éter Sulfato de Sódio', 'Limão', 500.00, 'Plástico', 'domestica', 10, 25, '2024-12-31', 'LOTE001'),
('Desinfetante', 'Cloreto de Benzalcônio', 'Pinho', 1000.00, 'Spray', 'hospitalar', 5, 8, '2024-10-15', 'LOTE002'),
('Sabão em Pó', 'Carbonato de Sódio', 'Lavanda', 2000.00, 'Papel', 'industrial', 15, 30, '2025-03-20', 'LOTE003'),
('Álcool em Gel', 'Etanol 70%', 'Sem fragrância', 1000.00, 'Plástico', 'hospitalar', 8, 12, '2024-11-30', 'LOTE004'),
('Esponja Multiuso', 'Poliuretano', 'Sem fragrância', NULL, 'Unitário', 'domestica', 20, 35, NULL, 'LOTE005');

INSERT INTO movimentacoes (id_produto, id_usuario, tipo, quantidade, observacao) VALUES 
(1, 1, 'entrada', 50, 'Compra inicial'),
(2, 2, 'entrada', 20, 'Estoque inicial'),
(3, 3, 'entrada', 40, 'Compra mensal'),
(4, 1, 'entrada', 25, 'Estoque hospitalar'),
(5, 2, 'entrada', 50, 'Compra trimestral');
