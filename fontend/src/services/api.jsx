import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api', // A porta do seu FastAPI
});

export const processarDocumento = async (file, schema) => {
  const formData = new FormData();
  formData.append('file', file);
  // Transformamos o array do construtor visual em uma string JSON
  formData.append('schema_json', JSON.stringify(schema));

  const response = await api.post('/processar', formData, {
    responseType: 'blob', // Avisa o Axios que vamos receber um arquivo
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};