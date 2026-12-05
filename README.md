# OUR LIFE — versión conectada a Supabase

## Incluye
- Diseño romántico adaptable a Android y iPhone.
- Registro e inicio de sesión por email y contraseña.
- Creación del espacio OUR LIFE por la primera persona.
- Invitación de la segunda persona mediante código.
- Lista de tareas compartida y persistida en Supabase.
- Configuración PWA inicial.

## Antes de publicar
1. El archivo `config.js` contiene la Project URL y la Publishable key del proyecto del usuario. La Publishable key está pensada para uso público en navegador; no añadir nunca claves `secret` o `service_role`.
2. El SQL inicial debe haberse ejecutado correctamente en Supabase.
3. Revisar en Supabase Authentication > URL Configuration que Site URL y Redirect URLs correspondan al dominio HTTPS donde se publique.
4. Si está activada la confirmación de correo, cada persona debe confirmar su correo antes de iniciar sesión.
5. Probar primero con las dos cuentas y verificar que ambas pueden acceder al mismo espacio y tareas.
6. Activar Realtime para `tasks` si se desea actualización instantánea sin recargar; la app actual vuelve a consultar al guardar cambios.
7. Antes de guardar fotografías, crear un bucket privado y políticas de Storage específicas. La app actual todavía no sube imágenes.

## Publicación
Subir el contenido de esta carpeta a un hosting estático HTTPS compatible con módulos ES. No abrir `index.html` como archivo local: los módulos ES requieren servidor HTTPS/localhost.
