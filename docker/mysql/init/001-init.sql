CREATE DATABASE tradynamics_main;
CREATE DATABASE source_database;
CREATE DATABASE client_a_db;
CREATE DATABASE client_b_db;

USE tradynamics_main;

CREATE TABLE database_config (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_name VARCHAR(255) NOT NULL,
  host VARCHAR(255) NOT NULL,
  port INT DEFAULT 3306,
  database_name VARCHAR(255) NOT NULL,
  username VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  is_active TINYINT(1) DEFAULT 1
);

INSERT INTO database_config
(client_name, host, port, database_name, username, password, is_active)
VALUES
('Client A', 'mysql-dev', 3306, 'client_a_db', 'root', 'root', 1),
('Client B', 'mysql-dev', 3306, 'client_b_db', 'root', 'root', 1);

USE source_database;

CREATE TABLE orders (
  id INT PRIMARY KEY,
  customer_id INT,
  status VARCHAR(50),
  total DECIMAL(10,2)
);

CREATE TABLE customers (
  id INT PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255)
);

USE client_a_db;

CREATE TABLE orders (
  id INT PRIMARY KEY,
  customer_id INT,
  status VARCHAR(50),
  total DECIMAL(10,2)
);

CREATE TABLE customers (
  id INT PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255)
);

USE client_b_db;

CREATE TABLE orders (
  id INT PRIMARY KEY,
  customer_id INT,
  total DECIMAL(10,2)
);

CREATE TABLE customers (
  id INT PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255)
);