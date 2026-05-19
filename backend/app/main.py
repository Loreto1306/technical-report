from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import rotas_extracao

app = FastAPI(
    title="API de Extração Dinâmica",
    description="Backend para extração de dados técnicos de PDFs usando Gemini e Pydantic dinâmico.",
    version="1.0.0"
)

# 1. Configuração do CORS
origens_permitidas = [
    "http://localhost:5173",  # Porta padrão do React com Vite
    "http://localhost:3000",  # Porta padrão antiga (Create React App)
    # Futuramente, adicione aqui a URL do seu frontend hospedado (ex: Vercel)
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origens_permitidas,
    allow_credentials=True,
    allow_methods=["*"],  # Permite POST, GET, PUT, etc.
    allow_headers=["*"],  # Permite o envio de arquivos e JSON
)

# 2. Inclusão das Rotas
# O prefixo /api organiza suas URLs (ex: http://localhost:8000/api/processar)
app.include_router(rotas_extracao.router, prefix="/api")

# 3. Rota de checagem de saúde (Health Check)
@app.get("/")
def checar_status():
    return {"status": "Serviço de Extração Online e Operacional"}