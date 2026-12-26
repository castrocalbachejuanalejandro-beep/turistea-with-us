# Turistea With Us
Recorrido web interactivo desde la Plaza Fundacional de Suba, Bogotá. La página combina una escena en Three.js con efectos de cámara, tráfico, ciclo de luz y gestos opcionales.

- [Recorrido completo](./index.html)
- [Plaza y vistas del barrio](./plaza.html)
- [Presentación por gestos](./index.html?presentar)
- [Prueba local del detector sin cámara](./index.html?diagnostico)
- [Presentación en modo compatible](./index.html?presentar&compatible)

## Uso local

Usa Node.js 20 o posterior. Desde la raíz del proyecto ejecuta `node presentar.cjs` y abre http://127.0.0.1:8056/?presentar en Chrome o Edge. En Windows también puedes usar el iniciador incluido. En un servidor público utiliza HTTPS. La publicación con GitHub Pages se hace desde la raíz de la rama main, sin compilación.

## Cámara

El botón **Probar detector** carga el modelo y procesa una imagen de prueba sin pedir acceso a dispositivos. Para controlar el recorrido, activa la cámara y calibra las cuatro esquinas con la palma abierta. Mueve la mano lentamente para llevar el punto a un botón. Cuando cambie a verde, levanta el pulgar con los demás dedos recogidos. Sube el brazo con rapidez para avanzar y bájalo para retroceder. Esc apaga la cámara.

La imagen se procesa en el navegador. El código de la página no guarda ni envía video ni solicita micrófono. El formulario abre un borrador de correo en el dispositivo.

## Mantenimiento

La escena está en `app.js`, el control de la cámara en `gestos.js` y los estilos en `style.css`. Conserva el modelo, el motor de visión y los archivos de fuentes e imágenes junto a index.html. Ejecuta los cuatro archivos verificar-*.cjs con Node.js para probar la lógica.

## Créditos

Prototipo de estudio. El portafolio contiene material y nombres de muestra de Fave. Las proporciones del barrio y la altitud son ilustrativas. Ver LEEME.txt y los avisos de licencia de Three.js, MediaPipe y las tipografías. Los materiales de terceros pertenecen a sus titulares.
