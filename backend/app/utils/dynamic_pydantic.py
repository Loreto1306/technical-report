from pydantic import create_model, Field
from typing import Any, Dict, Type

def gerar_modelo_dinamico(schema_do_front: list[dict]) -> Type:
    campos_pydantic: Dict[str, Any] = {}

    # Dicionário de tradução: Front -> Python
    mapeamento_tipos = {
        "string": str,
        "number": float,
        "list_string": list[str]  # Adicionamos o suporte nativo a listas planas
    }

    for campo in schema_do_front:
        nome_campo = campo["nome"]
        descricao = campo["descricao"]
        # Puxa o tipo enviado pelo frontend (se não vier, assume 'string')
        tipo_frontend = campo.get("tipo", "string")
        
        tipo_python = mapeamento_tipos.get(tipo_frontend, str)
        
        # Um "cheat code": se for lista, injetamos uma dica a mais no prompt
        # do Field para garantir que o LLM não se perca.
        if tipo_frontend == "list_string":
            descricao += " (Extraia todos os itens encontrados e retorne como uma lista de textos)."

        campos_pydantic[nome_campo] = (tipo_python, Field(..., description=descricao))

    return create_model('SchemaDinamico', **campos_pydantic)