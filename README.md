# 💕 Plan Pareja - Aplicación para Parejas

Una aplicación web completa para parejas que planifican citas, almacenan ideas y evitan el aburrimiento.

## 📋 Instrucciones de Configuración de Firebase

Antes de usar la aplicación, necesitas configurar Firebase. Sigue estos pasos:

### Paso 1: Crear un Proyecto en Firebase
1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Inicia sesión con tu cuenta de Google
3. Haz clic en "Agregar proyecto" o "Create a project"
4. Nombre tu proyecto (ej: "plan-pareja")
5. Sigue las instrucciones de configuración (puedes desactivar Google Analytics si lo deseas)
6. Haz clic en "Crear proyecto"

### Paso 2: Configurar Firestore Database
1. En tu proyecto de Firebase, ve a "Firestore Database" en el menú izquierdo
2. Haz clic en "Crear base de datos"
3. Selecciona una ubicación (elige la más cercana a tu ubicación)
4. Elige "Modo de prueba" para desarrollo (luego puedes cambiar a modo producción)
5. Haz clic en "Habilitar"

### Paso 3: Obtener las Credenciales de Configuración
1. En Firebase Console, haz clic en el ícono de engranaje (⚙️) junto a "Project Overview"
2. Selecciona "Configuración del proyecto" (Project Settings)
3. Desplázate hacia abajo hasta la sección "Tus apps" (Your apps)
4. Haz clic en el icono `</>` (Web)
5. Ingresa un nombre para tu app (ej: "Plan Pareja Web")
6. NO marques "Hosting de Firebase" (ya usaremos Vercel)
7. Haz clic en "Registrar app"
8. **COPIA** el objeto de configuración que aparece (se ve así):

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto-id",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

### Paso 4: Pegar las Credenciales en el Código
1. Abre el archivo `config.js` en tu proyecto
2. Reemplaza los valores de marcador de posición con tus credenciales reales:
   - `YOUR_API_KEY_HERE` → Tu apiKey
   - `YOUR_PROJECT_ID` → Tu projectId (aparece en authDomain y projectId)
   - `YOUR_MESSAGING_SENDER_ID` → Tu messagingSenderId
   - `YOUR_APP_ID` → Tu appId

**NOTA:** No necesitas configurar `storageBucket` ya que la aplicación solo usa Firestore Database.
3. Guarda el archivo `config.js`

**IMPORTANTE:** Nunca compartas tus credenciales de Firebase públicamente. El archivo `config.js` contiene información sensible.

---

## 🚀 Guía de Despliegue en GitHub y Vercel

### Paso 1: Subir a GitHub

#### Opción A: Usando Git en la Terminal
1. Abre una terminal en tu carpeta del proyecto
2. Inicializa Git:
   ```bash
   git init
   ```
3. Crea un archivo `.gitignore` para ignorar archivos innecesarios:
   ```bash
   echo "node_modules/" > .gitignore
   echo ".DS_Store" >> .gitignore
   ```
4. Agrega todos los archivos:
   ```bash
   git add .
   ```
5. Haz el primer commit:
   ```bash
   git commit -m "Initial commit - Plan Pareja app"
   ```
6. Ve a [GitHub](https://github.com/) e inicia sesión
7. Crea un nuevo repositorio (haz clic en el "+" → "New repository")
8. Dale un nombre (ej: "plan-pareja") y haz clic en "Create repository"
9. Copia los comandos que GitHub te muestra para subir tu repositorio local:
   ```bash
   git remote add origin https://github.com/TU_USUARIO/plan-pareja.git
   git branch -M main
   git push -u origin main
   ```

#### Opción B: Usando GitHub Desktop (Más Fácil)
1. Descarga e instala [GitHub Desktop](https://desktop.github.com/)
2. Inicia sesión con tu cuenta de GitHub
3. Haz clic en "File" → "Add Local Repository"
4. Selecciona tu carpeta del proyecto
5. Escribe un mensaje de commit (ej: "Initial commit")
6. Haz clic en "Commit to main"
7. Haz clic en "Publish repository"
8. Dale un nombre y descripción, luego publica

### Paso 2: Desplegar en Vercel

1. Ve a [Vercel](https://vercel.com/) e inicia sesión (puedes usar tu cuenta de GitHub)
2. Haz clic en "Add New..." → "Project"
3. Vercel te mostrará tus repositorios de GitHub
4. Busca y selecciona tu repositorio "plan-pareja"
5. Configura el proyecto:
   - **Framework Preset**: "Other"
   - **Root Directory**: Dejar en blanco (o "./")
   - **Build Command**: Dejar en blanco
   - **Output Directory**: Dejar en blanco
6. Haz clic en "Deploy"
7. Espera unos segundos mientras Vercel despliega tu aplicación
8. ¡Listo! Vercel te dará una URL (ej: `https://plan-pareja.vercel.app`)

### Paso 3: Configurar Dominio Personal (Opcional)

Si quieres usar tu propio dominio:
1. En el dashboard de Vercel, ve a tu proyecto
2. Haz clic en "Settings" → "Domains"
3. Ingresa tu dominio (ej: `plan.pareja.com`)
4. Sigue las instrucciones para configurar los DNS de tu dominio

---

## 📱 Características de la Aplicación

### ✨ Entrada de Datos Inteligente
- Escribe texto con prefijos de categoría automáticos (ej: "Comida: Pizza")
- Sube imágenes a cada categoría
- Sistema inteligente que detecta la categoría automáticamente

### 📂 9 Categorías Organizadas
- 🍔 Comida (Recetas, restaurantes)
- 🎮 Juegos (Juegos de mesa, videojuegos)
- 🌳 Al Aire Libre (Parques, picnics)
- 📈 Trends (Desafíos virales)
- 🤫 Charlas Incómodas (Temas serios)
- 🧠 Charlas Profundas (Metas futuras)
- 🎬 Videos (Enlaces de YouTube/TikTok)
- 🔥 Intimidad (Ideas románticas)
- 🔮 Planes a Futuro (Viajes grandes)

### 📅 Planificador Semanal
- Planifica cada día de la semana
- Horarios flexibles
- Selección dinámica de lugares, comida y actividades
- Guarda planes persistentes en la nube

---

## 🔧 Estructura del Proyecto

```
plan-pareja/
├── index.html          # Estructura HTML principal
├── config.js           # Configuración de Firebase (¡EDITAR ESTE!)
├── app.js              # Lógica de la aplicación
├── styles.css          # Estilos personalizados
└── README.md           # Este archivo
```

---

## 🎨 Tecnologías Utilizadas

- **Frontend**: HTML5, Tailwind CSS (CDN), Vanilla JavaScript (ES6+)
- **Backend**: Firebase Firestore (base de datos)
- **Despliegue**: Vercel
- **Control de Versiones**: Git + GitHub

---

## 📝 Notas Importantes

- La aplicación es **totalmente serverless** - no necesitas instalar bases de datos localmente
- Todos los datos se almacenan en Firestore Database (plan gratuito de Firebase)
- La aplicación está optimizada para **dispositivos móviles**
- El diseño usa tonos oscuros/pastel para una experiencia acogedora
- **No requiere el plan Blaze de Firebase** - funciona completamente con el plan gratuito

---

## 🐛 Solución de Problemas

### La aplicación no carga los datos
- Verifica que las credenciales en `config.js` sean correctas
- Asegúrate de que Firestore esté habilitado en Firebase Console
- Revisa las reglas de seguridad de Firebase (deben permitir lectura/escritura)

### Error de CORS
- Este error puede ocurrir si las reglas de seguridad de Firebase son muy estrictas
- Para desarrollo, usa las reglas de modo prueba

---

## 💡 Sugerencias de Uso

1. **Comienza añadiendo ideas**: Usa la entrada inteligente para añadir tus primeras ideas a cada categoría
2. **Planifica tu semana**: Usa el planificador semanal para organizar sus citas
3. **Revisa juntos**: Ambos pueden ver y añadir ideas desde sus teléfonos
4. **Mantén actualizado**: Añade nuevas ideas regularmente para mantener la frescura

---

## 📄 Licencia

Este proyecto es de uso personal para parejas. Siéntete libre de modificarlo según tus necesidades.

---

## 🤝 Contribuciones

Si encuentras bugs o tienes sugerencias de mejora, siéntete libre de abrir un issue en GitHub.

---

**¡Disfruten planificando sus momentos juntos! 💕**
