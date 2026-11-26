# CAP Style RD

## Instalación

1. Clonar el repositorio:

   ```bash
   git clone <repository-url>
   ```

2. Entrar al directorio del proyecto:

   ```bash
   cd cap_style_rd
   ```

3. Instalar las dependencias:

   ```bash
   npm install
   ```

4. Crear el archivo `.env` a partir de la plantilla:

   ```bash
   cp .env.template .env
   ```

   En Windows también puedes copiar manualmente `.env.template` y renombrarlo a `.env`.

5. Configurar las variables de entorno en `.env`:

   ```env
   PORT=3000
   ```

## Ejecución

Iniciar el servidor en modo desarrollo:

```bash
npm run dev
```

Compilar el proyecto:

```bash
npm run build
```

Iniciar el servidor:

```bash
npm start
```