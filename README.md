# 🔴⚪ PokeTracker

O **PokeTracker** é uma aplicação Full-Stack desenvolvida para entusiastas de Pokémon TCG. Ela permite que usuários criem contas, pesquisem cartas (utilizando a API oficial do Pokémon TCG) e gerenciem sua própria coleção pessoal digital.

## 🛠️ Tecnologias Utilizadas

O projeto é dividido em dois módulos principais: `poketracker` (Back-end) e `poketracker-front` (Front-end).

### Back-end (API)

* **Java 21** & **Spring Boot 3.5.6**
* **Spring Security** + **JWT (JJWT)**: Autenticação e Autorização (Access Token + Refresh Token).
* **Spring Data JPA**: Persistência de dados.
* **MySQL**: Banco de dados relacional.
* **Lombok**: Redução de boilerplate code.
* **RestTemplate**: Integração com a API externa do Pokémon TCG.

### Front-end (Web)

* **React 19** & **TypeScript**
* **Vite/CRA (Craco)**: Build tool.
* **Tailwind CSS**: Estilização utilitária.
* **Shadcn/ui** & **Radix UI**: Componentes de interface modernos e acessíveis.
* **React Query (@tanstack/react-query)**: Gerenciamento de estado e cache de requisições.
* **Axios**: Cliente HTTP (configurado com interceptors para Refresh Token automático).
* **Context API**: Gerenciamento de estado global (Auth e Theme).

---

## ✨ Funcionalidades

* **Autenticação Completa**:
* Registro e Login de usuários.
* Sistema seguro com JWT (JSON Web Tokens).
* Renovação automática de sessão (Refresh Token).


* **Busca de Cartas**:
* Integração direta com a [Pokémon TCG API](https://pokemontcg.io/).
* Busca por nome de carta com visualização de imagens.


* **Gerenciamento de Coleção**:
* Adicionar cartas à coleção pessoal.
* Definir quantidade e preço (valor de mercado) da carta.
* Remover cartas da coleção.
* Visualização detalhada da coleção do usuário logado.


* **Interface Moderna**:
* Suporte a **Dark Mode** / Light Mode.
* Design responsivo para desktop e mobile.



---

## 🚀 Como Rodar o Projeto

### Pré-requisitos

* **Java JDK 21** instalado.
* **Node.js** (versão 18 ou superior).
* **MySQL** instalado e rodando.

### 1. Configuração do Banco de Dados

Crie um banco de dados MySQL para o projeto. Por padrão, a aplicação espera um banco chamado `poketracker` (verifique seu `application.properties` para confirmar usuário/senha):

```sql
CREATE DATABASE poketracker;

```

### 2. Rodando o Back-end

Navegue até a pasta do servidor:

```bash
cd poketracker

```

Instale as dependências e execute o projeto com Maven:

```bash
./mvnw spring-boot:run
# Ou no Windows:
mvnw.cmd spring-boot:run

```

O servidor iniciará na porta `8080`.

### 3. Rodando o Front-end

Navegue até a pasta do cliente:

```bash
cd poketracker-front

```

Instale as dependências:

```bash
npm install
# ou
yarn install

```

Inicie o servidor de desenvolvimento:

```bash
npm start

```

A aplicação abrirá no seu navegador em `http://localhost:3000`.

---

## 📂 Estrutura do Projeto

### Back-end (`/src/main/java/com/poketracker/poketracker`)

* `controller`: Endpoints da API (`AuthController`, `CollectionController`, `PokemonTcgController`).
* `model`: Entidades JPA (`User`, `UserCard`).
* `repository`: Interfaces de acesso a dados.
* `service`: Lógica de negócios e integração com API externa.
* `security`: Configuração do filtro JWT e Spring Security.

### Front-end (`/src`)

* `components`: Componentes reutilizáveis (UI do Shadcn, Cards, Modais).
* `contexts`: Contextos de Autenticação e Tema.
* `hooks`: Hooks customizados (`use-toast`, `use-debounce`).
* `pages`: Páginas da aplicação (Login, Dashboard, Search, Collection).
* `services`: Configuração do Axios (`api.ts`) e chamadas à API.

---

## 📝 Licença

Este projeto é desenvolvido para fins de aprendizado e portfólio.
Dados das cartas fornecidos pela [Pokémon TCG API](https://pokemontcg.io/).
