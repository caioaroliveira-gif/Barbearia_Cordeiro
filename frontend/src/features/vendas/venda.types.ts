export interface ItemVendaInput {
  id_produto: string;
  quantidade: number;
}

export interface ItemVendaDetalhe {
  id_produto: string;
  nome: string;
  quantidade: number;
}

export interface Venda {
  id: string;
  id_cliente: string;
  data_hora: string;
  valor_total: number;
  itens: ItemVendaDetalhe[];
}

export interface NovaVenda {
  id_cliente: string;
  itens: ItemVendaInput[];
}