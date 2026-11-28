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
   DATABASE_URL="postgresql://username:password@host:5432/database?sslmode=require"
   ```

   Reemplazar los datos de conexión con las credenciales de tu base de datos PostgreSQL.

## Configuración de Prisma ORM 8

El proyecto utiliza Prisma ORM 8 para gestionar la conexión y las operaciones con PostgreSQL.

### Primera configuración

Una vez configurada la conexión a la base de datos:

1. Generar el contrato de Prisma:

   ```bash
   npx prisma contract emit
   ```

2. Inicializar la base de datos y crear las tablas definidas en el contrato:

   ```bash
   npx prisma db init
   ```

### Actualizar el modelo de datos

Cuando realices cambios en los modelos de Prisma, debes generar nuevamente el contrato y crear una migración:

1. Generar el contrato actualizado:

   ```bash
   npx prisma contract emit
   ```

2. Planificar la migración:

   ```bash
   npx prisma migration plan --name nombre_migracion
   ```

3. Aplicar los cambios a la base de datos:

   ```bash
   npx prisma db migrate
   ```

### Verificar las migraciones

Para comprobar el estado de las migraciones:

```bash
npx prisma migration status
```

**Importante:** Los archivos generados por Prisma y las migraciones deben mantenerse en el repositorio. No subir el archivo `.env`, ya que contiene las credenciales de conexión.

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