export interface Produto {
  id: string;
  nome: string;
  preco: number;
  quantidade_estoque: number;
  estoque_minimo: number;
}

export interface NovoProduto {
  nome: string;
  preco: number;
  quantidade_estoque?: number;
  estoque_minimo?: number;
}

export interface AtualizarProduto {
  nome?: string;
  preco?: number;
  quantidade_estoque?: number;
  estoque_minimo?: number;
}