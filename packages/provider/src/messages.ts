/** Textos que os componentes mostram ou dizem ao leitor de tela. Padrão em pt-BR; o app troca pelo provider. */
export interface CountifyMessages {
  close: string;
  loading: string;
  /** Spoiler fechado */
  showMore: string;
  /** Spoiler aberto */
  showLess: string;
  /** botão do PasswordInput */
  showPassword: string;
  hidePassword: string;
  /** botões do NumberInput */
  increment: string;
  decrement: string;
  /** botão de limpar (FileInput, Select…) */
  clear: string;
  /** erro do JsonInput */
  invalidJson: string;
  /** marca de campo obrigatório, para o leitor de tela */
  required: string;
  /** partes do ColorPicker, para o leitor de tela */
  saturation: string;
  hue: string;
  alpha: string;
  /** botões do Tour */
  next: string;
  back: string;
  /** Começo do nome do "?" de ajuda ("Ajuda: Fluxo de pessoas"). */
  help: string;
  done: string;
  /** "1 de 4" no Tour e no Stepper */
  stepOf: (atual: number, total: number) => string;
  /** busca dos campos de escolha e nome padrão do SearchInput */
  search: string;
  /** botão de limpar do SearchInput */
  clearSearch: string;
  /** lista vazia da busca */
  nothingFound: string;
  /** a lista de um campo de escolha enquanto o app busca as opções, e quando a busca falha (o botão é `retry`) */
  searching: string;
  searchFailed: string;
  /** FilterSelect: a opção que não filtra */
  all: string;
  /** botão de tirar uma etiqueta (Pill) */
  remove: (rotulo: string) => string;
  /** TagsInput com sortable ou editable: o tipo da etiqueta que recebe o foco, o aviso de que ela mudou de lugar e o nome do campo que a renomeia */
  tag: string;
  tagMoved: (rotulo: string, posicao: number, total: number) => string;
  renameTag: (rotulo: string) => string;
  /** Pagination: nome da navegação, setas e cada página */
  pagination: string;
  previousPage: string;
  nextPage: string;
  firstPage: string;
  lastPage: string;
  page: (n: number) => string;
  /** nome da navegação dos Breadcrumbs */
  breadcrumbs: string;
  /** Burger fechado e aberto */
  openMenu: string;
  /** o menu lateral do AppShell aberto (recolhido, vale openMenu) */
  collapseMenu: string;
  /** nome do PageTabs */
  openPages: string;
  closeMenu: string;
  /** nome do TableOfContents */
  tableOfContents: string;
  /** setas do Scroller */
  scrollBackward: string;
  scrollForward: string;
  /** nome do menu do AppShell (cabeçalho e abas embaixo) */
  sections: string;
  /** a última aba do celular, que abre o resto do menu (AppShell.More) */
  moreMenu: string;
  /** O ⋯ do PageHeader.More. */
  moreActions: string;
  /** O grupo [ Salvar | ⋯ ] do PageHeader.More. */
  pageActions: string;
  /** rótulo do OneTimeCodeInput */
  oneTimeCode: string;
  /** alça do Splitter */
  resizePanels: string;
  /** botões da confirmação (modals.openConfirmModal) */
  confirm: string;
  cancel: string;
  /** calendário e campos de data */
  previousMonth: string;
  nextMonth: string;
  today: string;
  apply: string;
  shortcuts: string;
  time: string;
  chooseDate: string;
  /** DateInput: o dia que não existe, o que falta completar e o que o excludeDate recusa */
  invalidDate: string;
  incompleteDate: string;
  unavailableDate: string;
  /** TimeInput: a hora que não existe e a que falta completar */
  invalidTime: string;
  incompleteTime: string;
  /** Calendar: o título que sobe de nível (dias → meses → anos) e as setas das grades de mês e de ano */
  chooseMonth: string;
  chooseYear: string;
  previousYear: string;
  nextYear: string;
  previousYears: string;
  nextYears: string;
  /** gráficos: a hora atual, a legenda do mapa de calor e a tabela de dados escondida */
  now: string;
  less: string;
  more: string;
  closed: string;
  /** nomes padrão das séries da linha */
  actual: string;
  forecast: string;
  normalRange: string;
  /** gráficos: o nome do controle que percorre os pontos (setas) e mostra a dica */
  chartPoint: string;
  /** cabeçalhos da tabela do Sankey (cada linha é um fluxo) e o nome do controle que percorre os fluxos */
  flowSource: string;
  flowTarget: string;
  flowValue: string;
  chartFlow: string;
  /** link de copiar do CodeHighlight */
  copy: string;
  copied: string;
  /** texto padrão do Dropzone */
  dropFiles: string;
  /** Attachment: o envio em andamento ("enviando, 60%") e os nomes dos botões, com o nome do arquivo (o de tirar é `remove`) */
  uploading: (percent: string) => string;
  downloadFile: (nome: string) => string;
  cancelUpload: (nome: string) => string;
  /** ImageInput: o quadrado vazio ("+ Foto"), o texto dos botões da foto escolhida, o nome do Trocar com o do campo (o do Remover é `remove`) e o erro de envio sem texto do app */
  addPhoto: string;
  replaceImage: string;
  removeImage: string;
  replace: (rotulo: string) => string;
  uploadFailed: string;
  /** ImageInput compact: o nome da miniatura com foto, que abre a foto grande ("Ver Foto do produto") */
  viewImage: (rotulo: string) => string;
  /** Carousel: o tipo da região e de cada item, para o leitor de tela */
  carousel: string;
  slide: string;
  /** variação do StatCard e do Meter, para o leitor de tela ("alta de 12%", "queda de 3%", "sem variação") */
  increase: (valor: string) => string;
  decrease: (valor: string) => string;
  noChange: string;
  /** DataTable: caixa de cada linha ("Selecionar Lume Jardins"), a do cabeçalho, a contagem e o nome da barra de ações */
  selectRow: (rotulo: string) => string;
  selectPageRows: string;
  selectedCount: (n: number) => string;
  /** DataTable: o botão da barra que tira todas as marcas, também as de outras páginas */
  clearSelection: string;
  selectionActions: string;
  /** DataTable em lista (narrowLayout): o campo de ordenar e cada opção dele */
  sortBy: string;
  sortOption: (coluna: string, direction: "ascending" | "descending") => string;
  /** DataTable: o botão da seta que abre a linha ("Detalhes de NF 48.392") e o nome da coluna dela */
  expandRow: (rotulo: string) => string;
  rowDetails: string;
  /** DataTable: o seletor de linhas por página e a contagem ("1–25 de 412", com os números já formatados) */
  rowsPerPage: string;
  pageRange: (primeira: string, ultima: string, total: string) => string;
  /** FilterBar: o botão e o título da folha (0: sem a contagem) */
  filters: (n: number) => string;
  /** FormFooter */
  unsavedChanges: string;
  /** DataTable sem linhas */
  emptyTable: string;
  /** EmptyState variant="error" e DataTable com error: a parte da tela que não carregou */
  loadFailed: string;
  /** NotificationList: grupo de ontem (o de hoje é `today`), aviso não lido e lista vazia */
  yesterday: string;
  unread: string;
  noNotifications: string;
  /** DataGrid: erro de número inválido na célula e avisos ao leitor de tela (copiar, colar, desfazer) */
  invalidNumber: string;
  cellsCopied: (n: number) => string;
  cellsPasted: (n: number) => string;
  cellsRejected: (n: number) => string;
  undone: string;
  redone: string;
  /** Announcement: nome do botão × que dispensa a novidade */
  dismiss: string;
  /** EventCalendar: quantos eventos o dia tem ("2 eventos"), o nome do "+N mais" e o dia sem eventos */
  eventCount: (n: number) => string;
  moreEvents: (n: number, dia: string) => string;
  noEvents: string;
  /** DateLanes: setas do período e o período de uma barra aberta de um lado ("a partir de 20/12/2026", "até 24/12/2026") */
  previousPeriod: string;
  nextPeriod: string;
  fromDate: (dia: string) => string;
  untilDate: (dia: string) => string;
  /** ChangeList: cabeçalhos da tabela (Valor: o de um cadastro novo, sem antes), valor vazio, botão de abrir e recolher e o resumo ("Ana Lima alterou 3 campos") */
  changeField: string;
  changeBefore: string;
  changeAfter: string;
  changeValue: string;
  emptyValue: string;
  showChanges: string;
  hideChanges: string;
  changedFields: (autor: string, n: number) => string;
  /** conversa com o assistente: a caixa de perguntar (ChatComposer), os botões dela e a mensagem que não foi (Bubble) */
  chatPlaceholder: string;
  send: string;
  attach: string;
  stop: string;
  notSent: string;
  retry: string;
  /** MessageScroller: o botão que aparece quando a pessoa rolou para cima */
  scrollToLatest: string;
  /** Trace: o resumo ("Feito em 3 passos", "Pensando…", "Parou com um erro") e o estado de cada passo, para o leitor de tela */
  traceDone: (n: number) => string;
  thinking: string;
  traceError: string;
  stepDone: string;
  stepRunning: string;
  stepError: string;
}

export const defaultMessages: CountifyMessages = {
  close: "Fechar",
  loading: "Carregando",
  showMore: "Mostrar mais",
  showLess: "Mostrar menos",
  showPassword: "Mostrar senha",
  hidePassword: "Ocultar senha",
  increment: "Aumentar",
  decrement: "Diminuir",
  clear: "Limpar",
  invalidJson: "JSON inválido",
  required: "obrigatório",
  saturation: "Saturação e brilho",
  hue: "Matiz",
  alpha: "Transparência",
  next: "Próximo",
  back: "Voltar",
  help: "Ajuda",
  done: "Concluir",
  stepOf: (atual, total) => `${atual} de ${total}`,
  search: "Buscar",
  clearSearch: "Limpar busca",
  nothingFound: "Nada encontrado",
  searching: "Buscando…",
  searchFailed: "Não foi possível buscar",
  all: "Todos",
  remove: (rotulo) => `Remover ${rotulo}`,
  tag: "etiqueta",
  tagMoved: (rotulo, posicao, total) => `${rotulo}: posição ${posicao} de ${total}`,
  renameTag: (rotulo) => `Renomear ${rotulo}`,
  pagination: "Páginas",
  previousPage: "Página anterior",
  nextPage: "Próxima página",
  firstPage: "Primeira página",
  lastPage: "Última página",
  page: (n) => `Página ${n}`,
  breadcrumbs: "Caminho",
  openMenu: "Abrir menu",
  collapseMenu: "Recolher menu",
  openPages: "Telas abertas",
  closeMenu: "Fechar menu",
  tableOfContents: "Nesta página",
  scrollBackward: "Rolar para trás",
  scrollForward: "Rolar para a frente",
  sections: "Seções",
  moreMenu: "Mais",
  moreActions: "Mais ações",
  pageActions: "Ações da página",
  oneTimeCode: "Código",
  resizePanels: "Redimensionar painéis",
  confirm: "Confirmar",
  cancel: "Cancelar",
  previousMonth: "Mês anterior",
  nextMonth: "Próximo mês",
  today: "hoje",
  apply: "Aplicar",
  shortcuts: "Atalhos",
  time: "Horário",
  chooseDate: "Escolher data",
  invalidDate: "Data inválida",
  incompleteDate: "Use dd/mm/aaaa",
  unavailableDate: "Este dia não pode ser escolhido",
  invalidTime: "Hora inválida",
  incompleteTime: "Use hh:mm",
  chooseMonth: "Escolher o mês",
  chooseYear: "Escolher o ano",
  previousYear: "Ano anterior",
  nextYear: "Próximo ano",
  previousYears: "Anos anteriores",
  nextYears: "Próximos anos",
  now: "agora",
  less: "menos",
  more: "mais",
  closed: "fechado",
  actual: "Real",
  forecast: "Previsto",
  normalRange: "Faixa normal",
  chartPoint: "Ponto do gráfico",
  flowSource: "Origem",
  flowTarget: "Destino",
  flowValue: "Valor",
  chartFlow: "Fluxo do gráfico",
  copy: "Copiar",
  copied: "Copiado",
  dropFiles: "Arraste os arquivos ou clique para escolher",
  uploading: (percent) => `enviando, ${percent}`,
  downloadFile: (nome) => `Baixar ${nome}`,
  cancelUpload: (nome) => `Cancelar o envio de ${nome}`,
  addPhoto: "Foto",
  replaceImage: "Trocar",
  removeImage: "Remover",
  replace: (rotulo) => `Trocar ${rotulo}`,
  uploadFailed: "Não foi possível enviar",
  viewImage: (rotulo) => `Ver ${rotulo}`,
  carousel: "carrossel",
  slide: "item",
  increase: (valor) => `alta de ${valor}`,
  decrease: (valor) => `queda de ${valor}`,
  noChange: "sem variação",
  selectRow: (rotulo) => `Selecionar ${rotulo}`,
  selectPageRows: "Selecionar todas desta página",
  clearSelection: "Desmarcar",
  selectedCount: (n) => (n === 1 ? "1 selecionada" : `${n} selecionadas`),
  selectionActions: "Ações das linhas selecionadas",
  sortBy: "Ordenar por",
  sortOption: (coluna, direction) => `${coluna} (${direction === "ascending" ? "crescente" : "decrescente"})`,
  expandRow: (rotulo) => `Detalhes de ${rotulo}`,
  rowDetails: "Detalhes",
  rowsPerPage: "Linhas por página",
  pageRange: (primeira, ultima, total) => `${primeira}–${ultima} de ${total}`,
  filters: (n) => (n > 0 ? `Filtros (${n})` : "Filtros"),
  unsavedChanges: "Alterações não salvas",
  emptyTable: "Nada para mostrar",
  loadFailed: "Esta parte não carregou",
  yesterday: "ontem",
  unread: "não lido",
  noNotifications: "Nenhum aviso",
  invalidNumber: "Digite um número",
  cellsCopied: (n) => (n === 1 ? "1 célula copiada" : `${n} células copiadas`),
  cellsPasted: (n) => (n === 1 ? "1 célula colada" : `${n} células coladas`),
  cellsRejected: (n) => (n === 1 ? "1 valor recusado" : `${n} valores recusados`),
  undone: "Edição desfeita",
  redone: "Edição refeita",
  dismiss: "Dispensar",
  eventCount: (n) => (n === 1 ? "1 evento" : `${n} eventos`),
  moreEvents: (n, dia) => (n === 1 ? `mais 1 evento em ${dia}` : `mais ${n} eventos em ${dia}`),
  noEvents: "Nenhum evento",
  previousPeriod: "Período anterior",
  nextPeriod: "Próximo período",
  fromDate: (dia) => `a partir de ${dia}`,
  untilDate: (dia) => `até ${dia}`,
  changeField: "Campo",
  changeBefore: "Antes",
  changeAfter: "Depois",
  changeValue: "Valor",
  emptyValue: "—",
  showChanges: "Ver campos",
  hideChanges: "Ocultar campos",
  changedFields: (autor, n) => (n === 1 ? `${autor} alterou 1 campo` : `${autor} alterou ${n} campos`),
  chatPlaceholder: "Pergunte sobre vendas, estoque ou notas…",
  send: "Enviar",
  attach: "Anexar",
  stop: "Parar",
  notSent: "Não enviada",
  retry: "Tentar de novo",
  scrollToLatest: "Ir para a mensagem mais nova",
  traceDone: (n) => (n === 1 ? "Feito em 1 passo" : `Feito em ${n} passos`),
  thinking: "Pensando…",
  traceError: "Parou com um erro",
  stepDone: "feito",
  stepRunning: "em andamento",
  stepError: "erro",
};
