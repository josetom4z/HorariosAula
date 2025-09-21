# 🎓 API da Escola do Chavito - Professor Girafales

API desenvolvida para gerenciar horários de aula da escola do Chavito, atendendo às necessidades do Professor Girafales como novo diretor.

## 🚀 Tecnologias Utilizadas

- **Node.js** com **Express**
- **TypeScript** para tipagem estática
- **MySQL** como banco de dados
- **Docker** para containerização
- **Inicialização automática do banco** via Docker
- **Consultas SQL puras** para performance

## 📋 Funcionalidades

### 1. Horas dos Professores
- Consulta que retorna a quantidade de horas que cada professor tem comprometido em aulas
- Inclui informações do professor, título, departamento e total de horas

### 2. Horários das Salas
- Lista de salas com horários livres e ocupados
- Visualização completa da ocupação das salas por dia da semana
- Informações sobre as aulas ocupando cada horário

## 🛠️ Instalação e Execução

### Pré-requisitos
- Node.js 18+
- Docker e Docker Compose
- MySQL 8.0+

### 1. Clone o repositório
```bash
git clone <repository-url>
cd horarios-aula
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure as variáveis de ambiente
```bash
cp env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=horarios_aula
PORT=3000
NODE_ENV=development
```

### 4. Execute com Docker (Recomendado)
```bash
docker-compose up -d
```

### 5. Ou execute localmente
```bash
# Configure o banco MySQL localmente primeiro
# Depois inicie o servidor em desenvolvimento
npm run dev

# Ou em produção
npm run build
npm start
```

## 📊 Endpoints da API

### Base URL
```
http://localhost:3000
```

### 1. Horas dos Professores
```http
GET /api/professors/hours
```

**Resposta:**
```json
{
  "success": true,
  "data": [
    {
      "professor_id": 1,
      "professor_name": "Professor Girafales",
      "title_name": "Professor Doutor",
      "department_name": "Matemática",
      "total_hours": 8.0,
      "total_classes": 2
    }
  ],
  "message": "Horas dos professores recuperadas com sucesso"
}
```

### 2. Horários das Salas (Ocupados)
```http
GET /api/professors/rooms/schedules
```

**Resposta:**
```json
{
  "success": true,
  "data": [
    {
      "room_id": 1,
      "room_name": "A101",
      "building_name": "Prédio A - Ciências Exatas",
      "day_of_week": "monday",
      "start_time": "08:00:00",
      "end_time": "10:00:00",
      "class_name": "Cálculo I - MAT001-A",
      "professor_name": "Professor Girafales",
      "subject_name": "Cálculo I",
      "status": "occupied"
    }
  ],
  "message": "Horários das salas recuperados com sucesso"
}
```

### 3. Horários Disponíveis das Salas
```http
GET /api/professors/rooms/available
```

**Resposta:**
```json
{
  "success": true,
  "data": [
    {
      "room_id": 1,
      "room_name": "A101",
      "building_name": "Prédio A - Ciências Exatas",
      "schedules": [
        {
          "day_of_week": "monday",
          "start_time": "08:00:00",
          "end_time": "10:00:00",
          "status": "occupied",
          "class_name": "Cálculo I - MAT001-A",
          "professor_name": "Professor Girafales",
          "subject_name": "Cálculo I"
        },
        {
          "day_of_week": "monday",
          "start_time": "10:00:00",
          "end_time": "12:00:00",
          "status": "free",
          "class_name": null,
          "professor_name": null,
          "subject_name": null
        }
      ]
    }
  ],
  "message": "Horários disponíveis das salas recuperados com sucesso"
}
```

## 🗄️ Estrutura do Banco de Dados

O banco de dados foi criado baseado no ERD fornecido com as seguintes tabelas:

- **departments** - Departamentos da escola
- **titles** - Títulos dos professores
- **professors** - Professores
- **buildings** - Prédios
- **rooms** - Salas de aula
- **subjects** - Disciplinas
- **subject_prerequisites** - Pré-requisitos das disciplinas
- **classes** - Turmas
- **class_schedules** - Horários das aulas

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Executar em produção
npm start

# O banco é inicializado automaticamente via Docker
```

## 🐳 Docker

### Executar com Docker Compose
```bash
docker-compose up -d
```

### Parar os containers
```bash
docker-compose down
```

### Ver logs
```bash
docker-compose logs -f api
docker-compose logs -f mysql
```

## 📝 Consultas SQL Principais

### 1. Horas dos Professores
```sql
SELECT 
  p.id as professor_id,
  p.name as professor_name,
  t.name as title_name,
  d.name as department_name,
  COALESCE(SUM(TIME_TO_SEC(TIMEDIFF(cs.end_time, cs.start_time))) / 3600, 0) as total_hours,
  COUNT(DISTINCT c.id) as total_classes
FROM professors p
LEFT JOIN titles t ON p.title_id = t.id
LEFT JOIN departments d ON p.department_id = d.id
LEFT JOIN classes c ON p.id = c.professor_id
LEFT JOIN class_schedules cs ON c.id = cs.class_id
GROUP BY p.id, p.name, t.name, d.name
ORDER BY total_hours DESC, p.name ASC;
```

### 2. Horários das Salas
```sql
SELECT 
  r.id as room_id,
  r.name as room_name,
  b.name as building_name,
  cs.day_of_week,
  cs.start_time,
  cs.end_time,
  CONCAT(s.name, ' - ', c.code) as class_name,
  p.name as professor_name,
  s.name as subject_name,
  'occupied' as status
FROM rooms r
INNER JOIN buildings b ON r.building_id = b.id
LEFT JOIN class_schedules cs ON r.id = cs.room_id
LEFT JOIN classes c ON cs.class_id = c.id
LEFT JOIN subjects s ON c.subject_id = s.id
LEFT JOIN professors p ON c.professor_id = p.id
ORDER BY r.name, cs.day_of_week, cs.start_time;
```

## 🎯 Objetivos Atendidos

✅ **Quantidade de horas que cada professor tem comprometido em aulas**
- Endpoint: `GET /api/professors/hours`
- Consulta SQL otimizada com cálculo automático de horas

✅ **Lista de salas com horários livres e ocupados**
- Endpoint: `GET /api/professors/rooms/schedules` (apenas ocupados)
- Endpoint: `GET /api/professors/rooms/available` (livres e ocupados)

## 👨‍🏫 Professor Girafales

Agora o Professor Girafales tem acesso a todas as informações necessárias para gerenciar a escola do Chavito de forma eficiente!

---
