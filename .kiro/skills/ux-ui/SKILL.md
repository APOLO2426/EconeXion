---
name: ux-ui
description: usala siempre que diseñes o crees interfaces 
---

# Guía de Estándares y Fundamentos UX/UI (Eficiencia, Fluidez y Jerarquía)

Esta guía establece los principios rectores de diseño de experiencia e interfaz para construir productos digitales intuitivos, de alta velocidad de adopción y que minimicen la fricción operativa del usuario.

---

## 1. Arquitectura de Interacción y Eficiencia (Menos Clics)

* **Ley de Fitts y Proximidad:** Coloca las acciones primarias y los controles más utilizados en zonas de fácil alcance visual y motor, agrupando elementos relacionados para reducir el tiempo de movimiento del cursor.
* **Principio de Cero Redundancia (Flujos Planos):** Elimina modales anidados (*modals inside modals*) y pantallas emergentes innecesarias. Prefiere la navegación lateral o vistas de una sola página con paneles deslizantes (*drawers*) para mantener el contexto del usuario.
* **Autocompletado y Pre-llenado Inteligente:** Minimiza la carga de escritura manual utilizando valores por defecto lógicos, historiales recientes y motores de búsqueda predictiva en tiempo real.
* **Progresión por Demuestra (Progressive Disclosure):** Muestra únicamente la información y opciones esenciales para el paso actual; oculta opciones secundarias o avanzadas hasta que el usuario realmente las requiera.

---

## 2. Jerarquía Visual y Claridad Informativa

* **Escala Tipográfica Estricta y Modular:** Define una jerarquía de textos clara (Títulos, Subtítulos, Cuerpo, Metadatos) basada en proporciones matemáticas (como la escala modular de 1.25 o 1.333). El ojo humano debe escanear la pantalla en forma de "F" o "Z" reconociendo el nivel de importancia de inmediato.
* **Contraste y Peso Visual:** Utiliza el peso tipográfico (*font-weight*) y el contraste de color antes que el tamaño exagerado para diferenciar la información principal de la secundaria. Lo más importante debe tener mayor opacidad y peso.
* **Agrupación Gestalt (Cajas y Tarjetas):** Utiliza contenedores sutiles (*cards*), líneas divisorias tenues o espacios en blanco generosos (*whitespace*) para seccionar la información sin saturar visualmente al usuario.

---

## 3. Fluidez y Continuidad Cognitiva

* **Feedback Inmediato y Nativo:** Cada acción del usuario (clic, guardado, error, carga) debe tener una respuesta visual instantánea (cambio de estado en el botón, barras de progreso sutiles o micro-interacciones de confirmación).
* **Transiciones de Estado Predecibles:** Las animaciones y cambios de vista deben ser rápidos (entre 150ms y 300ms) y naturales, guiando la atención del usuario sin generar retrasos perceptuales en la interfaz.
* **Resiliencia ante Errores de Flujo:** Diseña interfaces tolerantes a interrupciones. Implementa guardados automáticos en segundo plano y estados vacíos (*empty states*) útiles que guíen al usuario sobre qué hacer a continuación en lugar de mostrar pantallas en blanco.

---

## 4. Fundamentos de Diseño Visual (UI System)

* **Sistemas de Retícula Basados en Múltiplos:** Construye toda la interfaz utilizando un sistema de espaciado estricto basado en múltiplos de 4px u 8px (ej. 4, 8, 16, 24, 32px) para asegurar alineación milimétrica y armonía visual.
* **Semántica de Color Restringida:** 
  * Utiliza un color base neutro para la estructura y lectura.
  * Un color primario/acento sólido para guiar la interacción principal.
  * Colores de estado (éxito, advertencia, error) utilizados con suma moderación y exclusivamente para comunicar alertas reales, nunca con fines decorativos.
* **Consistencia de Componentes (Design Tokens):** Mantén un comportamiento estandarizado para cada elemento interactivo (botones, inputs, toggles, pestañas). Si un botón primario se comporta de una manera en el módulo A, debe hacer exactamente lo mismo en el módulo B.