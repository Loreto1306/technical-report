import pandas as pd
import io

def gerar_excel_simples(json_data: dict) -> io.BytesIO:
    """
    Converte o dicionário extraído em um arquivo Excel em memória.
    Chaves viram colunas, Valores viram a primeira linha.
    """
    # Se o LLM retornar algo aninhado, garantimos que pegamos o dicionário principal
    if "proposta" in json_data and isinstance(json_data["proposta"], list):
        dados_plano = json_data["proposta"][0]
    else:
        dados_plano = json_data

    # Cria o DataFrame e salva em um buffer de memória (evita gravar no disco do servidor)
    df = pd.DataFrame([dados_plano])
    buffer = io.BytesIO()
    
    with pd.ExcelWriter(buffer, engine='openpyxl') as writer:
        df.to_excel(writer, index=False, sheet_name='Dados Extraídos')
    
    buffer.seek(0)
    return buffer