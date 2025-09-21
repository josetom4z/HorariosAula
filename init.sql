-- Script de inicialização do MySQL
-- Este arquivo é executado automaticamente quando o container MySQL é criado

CREATE DATABASE IF NOT EXISTS horarios_aula CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE horarios_aula;

-- Criar usuário específico para a aplicação
CREATE USER IF NOT EXISTS 'app_user'@'%' IDENTIFIED BY 'app_password';
GRANT ALL PRIVILEGES ON horarios_aula.* TO 'app_user'@'%';
FLUSH PRIVILEGES;

-- Criar tabela de departamentos
CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Criar tabela de títulos
CREATE TABLE IF NOT EXISTS titles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Criar tabela de prédios
CREATE TABLE IF NOT EXISTS buildings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Criar tabela de salas
CREATE TABLE IF NOT EXISTS rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  building_id INT NOT NULL,
  capacity INT DEFAULT 30,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Criar tabela de disciplinas
CREATE TABLE IF NOT EXISTS subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subject_code VARCHAR(50) NOT NULL UNIQUE,
  code VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  credits INT DEFAULT 4,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Criar tabela de pré-requisitos de disciplinas
CREATE TABLE IF NOT EXISTS subject_prerequisites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subject_id INT NOT NULL,
  prerequisite_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
  FOREIGN KEY (prerequisite_id) REFERENCES subjects(id) ON DELETE CASCADE,
  UNIQUE KEY unique_prerequisite (subject_id, prerequisite_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Criar tabela de professores
CREATE TABLE IF NOT EXISTS professors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  department_id INT NOT NULL,
  title_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE,
  FOREIGN KEY (title_id) REFERENCES titles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Criar tabela de turmas
CREATE TABLE IF NOT EXISTS classes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subject_id INT NOT NULL,
  professor_id INT NOT NULL,
  year INT NOT NULL,
  semester VARCHAR(20) NOT NULL,
  code VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
  FOREIGN KEY (professor_id) REFERENCES professors(id) ON DELETE CASCADE,
  UNIQUE KEY unique_class (subject_id, year, semester, code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Criar tabela de horários das turmas
CREATE TABLE IF NOT EXISTS class_schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  class_id INT NOT NULL,
  room_id INT NOT NULL,
  day_of_week ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday') NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
  UNIQUE KEY unique_schedule (room_id, day_of_week, start_time, end_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inserir dados de exemplo
INSERT INTO departments (name) VALUES 
('Matematica'),
('Fisica'),
('Quimica'),
('Biologia'),
('Historia'),
('Geografia');

INSERT INTO titles (name) VALUES 
('Professor Doutor'),
('Professor Mestre'),
('Professor Especialista'),
('Professor Graduado');

INSERT INTO buildings (name) VALUES 
('Predio A - Ciencias Exatas'),
('Predio B - Ciencias Humanas'),
('Predio C - Laboratorios'),
('Predio D - Administracao');

INSERT INTO rooms (name, building_id, capacity) VALUES 
('A101', 1, 40),
('A102', 1, 35),
('A201', 1, 30),
('A202', 1, 45),
('B101', 2, 50),
('B102', 2, 40),
('C101', 3, 25),
('C102', 3, 30);

INSERT INTO subjects (subject_code, code, name, credits) VALUES 
('MAT001', 'MAT001', 'Calculo I', 6),
('MAT002', 'MAT002', 'Calculo II', 6),
('FIS001', 'FIS001', 'Fisica I', 4),
('FIS002', 'FIS002', 'Fisica II', 4),
('QUI001', 'QUI001', 'Quimica Geral', 4),
('BIO001', 'BIO001', 'Biologia Geral', 4),
('HIS001', 'HIS001', 'Historia do Brasil', 4),
('GEO001', 'GEO001', 'Geografia Fisica', 4);

INSERT INTO professors (name, department_id, title_id) VALUES 
('Professor Girafales', 1, 1),
('Professor Jirafales', 1, 2),
('Professor Fisica', 2, 1),
('Professor Quimica', 3, 2),
('Professor Biologia', 4, 1),
('Professor Historia', 5, 2),
('Professor Geografia', 6, 1);

INSERT INTO subject_prerequisites (subject_id, prerequisite_id) VALUES 
(2, 1), -- Calculo II requires Calculo I
(4, 3); -- Fisica II requires Fisica I

INSERT INTO classes (subject_id, professor_id, year, semester, code) VALUES 
(1, 1, 2024, '1', 'MAT001-A'),
(2, 1, 2024, '2', 'MAT002-A'),
(3, 3, 2024, '1', 'FIS001-A'),
(4, 3, 2024, '2', 'FIS002-A'),
(5, 4, 2024, '1', 'QUI001-A'),
(6, 5, 2024, '1', 'BIO001-A'),
(7, 6, 2024, '1', 'HIS001-A'),
(8, 7, 2024, '1', 'GEO001-A');

INSERT INTO class_schedules (class_id, room_id, day_of_week, start_time, end_time) VALUES 
(1, 1, 'monday', '08:00:00', '10:00:00'),
(1, 1, 'wednesday', '08:00:00', '10:00:00'),
(2, 2, 'tuesday', '10:00:00', '12:00:00'),
(2, 2, 'thursday', '10:00:00', '12:00:00'),
(3, 3, 'monday', '14:00:00', '16:00:00'),
(3, 3, 'friday', '14:00:00', '16:00:00'),
(4, 4, 'tuesday', '16:00:00', '18:00:00'),
(4, 4, 'thursday', '16:00:00', '18:00:00'),
(5, 5, 'monday', '19:00:00', '21:00:00'),
(5, 5, 'wednesday', '19:00:00', '21:00:00'),
(6, 6, 'tuesday', '19:00:00', '21:00:00'),
(6, 6, 'thursday', '19:00:00', '21:00:00'),
(7, 7, 'friday', '08:00:00', '10:00:00'),
(8, 8, 'saturday', '08:00:00', '10:00:00');