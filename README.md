# Pydantic Builder — AI-Powered Technical Extractor

O **Pydantic Builder** é um Produto de Dados (Data Product) Full-Stack projetado para resolver uma das dores mais latentes da engenharia de dados moderna: a transformação de documentos técnicos altamente não estruturados (como manuais industriais, pareceres técnicos e faturas em PDF) em dados tabulares prontos para análise.

Diferente de soluções tradicionais engessadas baseadas em Regex ou templates fixos, este projeto fornece ao usuário um **Construtor de Schemas Dinâmico** via interface visual com arrasto (Drag and Drop). O usuário define quais chaves deseja extrair, instrui a IA através de descrições dinâmicas e recebe um relatório estruturado em formato Excel (`.xlsx`) em segundos.

---

## 🛠️ Stack Tecnológica & Arquitetura

O ecossistema foi projetado de forma totalmente desacoplada e modular, simulando um ambiente de produção escalável:

* **Frontend:** React (JSX), Tailwind CSS (Design Flat/Minimalista com paleta terrosa), Lucide React (Ícones), `@dnd-kit` (Mecanismo robusto de Drag and Drop).
* **Backend:** FastAPI (Python), Uvicorn (Servidor ASGI assíncrono), Pydantic v2 (Validação e geração dinâmica de schemas).
* **Engine de IA:** SDK oficial `google-genai` (integração nativa com a família de modelos Gemini 1.5 / 2.5 Pro).
* **Processamento de Dados:** Pandas & OpenPyxl (Manipulação de DataFrames em memória e streaming de arquivos binários).

---

## 🚀 Diferenciais Técnicos (Destaques para Vitrine de Conhecimento)

Se você é um recrutador ou engenheiro avaliando este repositório, aqui estão os pontos de maior complexidade e maturidade técnica implementados:

### 1. Meta-Programação e Pydantic Dinâmico
Em cenários comuns, desenvolvedores criam classes herdadas de `BaseModel` estaticamente no código. Neste projeto, o backend consome uma estrutura arbitrária em JSON enviada pelo React e utiliza a função fábrica `pydantic.create_model` para instanciar classes de validação diretamente na memória do servidor em tempo de execução.

### 2. Casamento de Tipos Estrito com LLMs (Structured Outputs)
Para mitigar alucinações e garantir que a IA devolva dados utilizáveis por sistemas automatizados, o modelo dinâmico gerado tem seu esquema JSON exportado via `.model_json_schema()` e injetado diretamente na configuração do cliente do Gemini (`response_json_schema`). O modelo é forçado matematicamente a respeitar o contrato de tipos.

### 3. Sistema Avançado de Tipagem Plana
O motor de extração suporta não apenas tipos primitivos (`string` mapeado para `str`, `number` mapeado para `float`), mas também coleções dinâmicas (`list_string` mapeado para `list[str]`). O backend reescreve as descrições dos campos dinamicamente para orientar o modelo a preencher arrays JSON perfeitamente limpos.

### 4. UI/UX Customizada (Flat & Earthy Aesthetic)
A interface rompe o padrão "Dashboard SaaS" azul e branco. Utiliza uma paleta de cores terrosa/barrosa (`#F7F5F2` como plano de fundo, tons terracota e marrom profundo) com design flat puro, livre de sombras pesadas ou contêineres segregados. Os blocos do Pydantic utilizam comportamento *cropped* (borda tracejada e fundos translúcidos), oferecendo edição contextual rápida in-place.

---

## 📁 Estrutura de Organização do Projeto

```text
technical-extractor/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── rotas_extracao.py    # Endpoint multipart de processamento de documentos
│   │   ├── services/
│   │   │   └── excel_service.py     # Lógica do Pandas para streaming do Excel em memória
│   │   ├── utils/
│   │   │   └── dynamic_pydantic.py  # Instanciação dinâmica com pydantic.create_model
│   │   └── main.py                  # Configuração do ciclo de vida da API e regras de CORS
│   ├── .env                         # Armazenamento seguro de credenciais (Chave Gemini)
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── SchemaBlock.jsx      # Bloco funcional cropped com hooks de useSortable
    │   ├── services/
    │   │   └── api.js               # Cliente Axios configurado para recebimento de Blobs
    │   ├── App.jsx                  # Estado mestre, Contexto Dnd e layout de tela cheia
    │   ├── index.css                # Configuração do Tailwind e injeção do tema terroso
    │   └── main.jsx
    ├── package.json
    └── tailwind.config.js
```

---

## 🔧 Instruções de Instalação e Execução

### Backend (FastAPI)

1. Navegue até o diretório do backend e configure o ambiente virtual:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # No Windows use: venv\Scripts\activate
   ```

2. Instale as dependências:
   ```bash
   pip install fastapi uvicorn pydantic google-genai pandas openpyxl python-multipart python-dotenv
   ```

3. Crie um arquivo `.env` na raiz do backend e insira seu token:
   ```env
   GEMINI_API_KEY_GNE2=seu_token_api_aqui
   ```

4. Suba o serviço:
   ```bash
   uvicorn app.main:app --reload
   ```
   A API estará disponível para inspeção interativa em `http://localhost:8000/docs`.

### Frontend (React)

1. Navegue até o diretório do frontend:
   ```bash
   cd ../frontend
   ```

2. Instale os pacotes:
   ```bash
   npm install
   ```

3. Execute o servidor de desenvolvimento (Vite):
   ```bash
   npm run dev
   ```
   Acesse a aplicação no seu navegador através do endereço indicado pelo terminal (geralmente `http://localhost:5173`).

---

## 💡 Como Testar a Extração Inteligente

1. **Insira um PDF:** Arraste ou selecione qualquer relatório ou especificação técnica na coluna esquerda.
2. **Ajuste o Prompt Base:** Altere as instruções gerais se desejar mudar o comportamento analítico da IA.
3. **Configure o Pydantic Schema:** Clique em "Adicionar", digite a chave exata em formato de variável (ex: `vazao_nominal`), defina o tipo esperado e adicione uma descrição minuciosa (ex: *"A vazão máxima indicada no gráfico de performance do equipamento"*).
4. **Reordene se Necessário:** Utilize a alça lateral texturizada para arrastar e reordenar a prioridade dos blocos.
5. **Processe:** Clique em "Gerar Planilha" e salve o documento estruturado gerado em tempo real pelo Pandas.
```