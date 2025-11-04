# SyntroJS Examples - Testing Guide

## 🧪 Script de Pruebas: `test-version.sh`

Script automatizado para probar los ejemplos con diferentes versiones de SyntroJS.

### Uso

```bash
# Probar con versión local (workspace)
./test-version.sh local

# Probar con versión de npm
./test-version.sh npm 0.4.0-alpha.1

# Probar ambas versiones
./test-version.sh both 0.4.0-alpha.1
```

### ¿Qué hace el script?

1. **Actualiza `package.json`** con la versión especificada
2. **Instala dependencias** (local desde workspace o npm)
3. **Ejecuta todos los tests** (`pnpm test`)
4. **Compila los ejemplos** (`pnpm build`)
5. **Muestra resultados** con colores y emojis

### Modos Disponibles

#### `local` - Versión Local del Workspace
```bash
./test-version.sh local
```
- Usa `"syntrojs": "workspace:*"`
- Enlaza con la versión en desarrollo
- Ideal para desarrollo y testing antes de publicar

#### `npm` - Versión Publicada en NPM
```bash
./test-version.sh npm 0.4.0-alpha.1
```
- Descarga desde npm registry
- Verifica que la versión publicada funciona correctamente
- Útil para validar después de `npm publish`

#### `both` - Ambas Versiones
```bash
./test-version.sh both 0.4.0-alpha.1
```
- Prueba primero la versión local
- Luego prueba la versión de npm
- Perfecto para validación completa antes de release

### Flujo de Trabajo Recomendado

#### Antes de Publicar
```bash
# 1. Probar versión local
./test-version.sh local

# 2. Si todo pasa, hacer build de syntrojs
cd ../syntrojs
pnpm build

# 3. Publicar a npm (cuando esté listo)
# npm publish --tag alpha
```

#### Después de Publicar
```bash
# Verificar que la versión publicada funciona
./test-version.sh npm 0.4.0-alpha.1

# O probar ambas para comparar
./test-version.sh both 0.4.0-alpha.1
```

### Salida del Script

El script muestra:
- ✅ **Verde**: Operaciones exitosas
- 📝 **Amarillo**: Operaciones en progreso
- 🔵 **Azul**: Información
- ❌ **Rojo**: Errores

### Ejemplos Incluidos

Los tests cubren:
- ✅ API básica (index.ts)
- ✅ Validación con Zod
- ✅ HTTP Exceptions
- ✅ Adaptadores (Fastify, UltraFast, etc.)
- ✅ Parámetros y Query params
- ✅ Ejemplos avanzados
- ✅ Plugins y seguridad
- ✅ Streaming

### Troubleshooting

**Error: "command not found: pnpm"**
```bash
npm install -g pnpm
```

**Error de permisos**
```bash
chmod +x test-version.sh
```

**Los tests fallan con versión local**
- Asegúrate de que `syntrojs` esté buildeado: `cd ../syntrojs && pnpm build`
- Verifica el workspace: `cd ../syntrojs && pnpm install`

**Los tests fallan con versión npm**
- Verifica que la versión existe: `npm view syntrojs versions`
- Usa `pnpm install --force` para limpiar cache

