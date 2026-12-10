export interface ItemVenda {
  id_produto: string;
  quantidade: number;
}

export interface Venda {
  id: string;
  id_cliente: string;
  data_hora: string;
  valor_total: number;
  itens?: ItemVenda[];
}

export interface NovaVenda {
  id_cliente: string;
  itens: ItemVenda[];
}