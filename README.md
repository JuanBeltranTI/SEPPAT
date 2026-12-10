# Web corporativa de SEPPAT

El sitio estático se edita en `site/`. La base inicial se recuperó del [despliegue activo de Cloudflare Pages](https://84bf92e8.seppatweb.pages.dev/) y se conservó byte por byte para los quince archivos públicos identificados. El historial de Git contiene los archivos originales y el ZIP del repositorio.

## Hacer un cambio

1. Crear una rama desde `develop` para el cambio. Editar los HTML, CSS o JavaScript en `site/`.
2. Ejecutar `npm ci`, después `npm run check` y `npm run dev`. Abrir [la web local](http://localhost:8788/) y verificar las páginas afectadas en escritorio y móvil, navegación, enlaces y consola. En Windows se puede usar `npm.cmd` si PowerShell bloquea `npm.ps1`.
3. Abrir un pull request hacia `develop`. Describir el cambio y las pruebas realizadas. GitHub valida páginas, referencias locales y sintaxis JavaScript en cada PR, sin credenciales de Cloudflare. Resolver los fallos y revisar el diff antes de integrar.
4. Integrar el PR. GitHub Actions publica `develop` como vista previa de Pages y compara la respuesta HTTP de los HTML, CSS y JS con los archivos versionados. Probar de nuevo en [desarrollo](https://develop.seppatweb.pages.dev/). Si hay observaciones, corregirlas mediante otro PR.
5. Cuando se apruebe la vista previa, abrir un PR de `develop` hacia `main`. Registrar qué se probó y usar **Create a merge commit** para conservar el historial compartido entre ramas. Si llegan cambios nuevos a `develop` antes de publicar, probar la nueva versión y promoverla también.
6. En **Actions → Publicar producción → Run workflow**, seleccionar `main`, confirmar que se aprobó la vista previa y aprobar el entorno **production** en la ejecución. El flujo comprueba que la última versión de `develop` se desplegó con éxito y que su carpeta `site/` coincide con `main`. Verifica la vista previa otra vez antes de publicar y comprueba los cuatro dominios después de publicar. Revisar en el navegador el cambio y los recorridos afectados.

## Si una publicación falla

- Si falla una validación o la vista previa, corregir el cambio en `develop` y volver a probar.
- Si el error ocurre después de publicar en producción, identificar el último despliegue válido en **Cloudflare → Workers & Pages → seppatweb → Deployments**. Usar **Rollback** si hay que restaurarlo y verificar los dominios públicos. Revertir o corregir el cambio en Git con un PR a `develop`, promover la corrección y publicar de nuevo cuando esté validada. El historial de Cloudflare indica qué versión está sirviendo.

## Accesos y configuración inicial

- El repositorio es público. Guardar las credenciales únicamente como secretos de GitHub. Los PR ejecutan comprobaciones con permisos de lectura. Usar las ramas autorizadas de los entornos `development` y `production` para acceder a los secretos de despliegue.
- En ambos entornos, configurar la variable `CLOUDFLARE_ACCOUNT_ID` y un secreto `CLOUDFLARE_API_TOKEN` por entorno. Los tokens necesitan **Account → Cloudflare Pages → Edit** para la cuenta de SEPPAT. Este permiso es de cuenta. Usar tokens separados para poder rotar o revocar cada credencial de forma independiente. [Guía de credenciales](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)
- La vista previa inicial se debe ejecutar antes de la primera publicación automatizada. En la vista previa, comprobar el comportamiento visual, enlaces externos y recursos de Azure. La validación registra las referencias heredadas sin una copia local. Registrar en el PR los hallazgos que requieran un cambio posterior.
