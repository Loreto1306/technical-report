import json
import os
from dotenv import load_dotenv
from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from google import genai
from google.genai import types

from app.utils.dynamic_pydantic import gerar_modelo_dinamico
from app.services.excel_service import gerar_excel_simples

load_dotenv()
router = APIRouter()
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY_AURIA"))

BASE_PROMPT = """Você é um especialista em análise de documentos técnicos.
Extraia os dados solicitados e retorne ESTRITAMENTE o JSON de acordo com o schema fornecido.
Se a informação não existir, retorne 'não informado'."""

@router.post("/processar")
async def processar_documento(
    file: UploadFile = File(...),
    schema_json: str = Form(...) 
):
    # 1. Cria o Pydantic dinâmico
    campos_frontend = json.loads(schema_json)
    ModeloDinamico = gerar_modelo_dinamico(campos_frontend)
    
    # 2. Prepara o conteúdo para o Gemini
    pdf_bytes = await file.read()
    contents = [
        types.Part.from_bytes(data=pdf_bytes, mime_type="application/pdf"),
        BASE_PROMPT
    ]
    
    # 3. Faz a chamada ao LLM (substitua pelo seu loop de retry se preferir)
    response = client.models.generate_content(
        model="gemini-3.1-flash-lite-preview",
        contents=contents,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_json_schema=ModeloDinamico.model_json_schema(),
            temperature=0.1,
        )
    )
    
    # 4. Transforma o texto de resposta em um dicionário
    json_extraido = json.loads(response.text)
    
    # 5. Gera o Excel em memória
    excel_buffer = gerar_excel_simples(json_extraido)
    
    # 6. Retorna o arquivo diretamente para download
    return StreamingResponse(
        excel_buffer,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename=extracao_{file.filename}.xlsx"}
    )