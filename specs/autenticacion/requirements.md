# SPEC — Módulo de Autenticación

## Descripción

Módulo que permite a un usuario crear una cuenta, verificarla, iniciar sesión y cambiar entre el rol comprador y vendedor dentro de la aplicación EconeXion.

---

## USUARIOS / ROLES

| Rol         | Descripción                                                           |
| ----------- | --------------------------------------------------------------------- |
| `comprador` | Rol por defecto al registrarse. Puede explorar y reservar materiales. |
| `vendedor`  | Rol alternativo. Requiere CI adicional al cambiar desde comprador.    |

> Un mismo usuario puede tener ambos roles alternando con `rol_activo` en su perfil. No se crean cuentas separadas.

---

## HISTORIAS DE USUARIO

- **H-01.** COMO usuario nuevo QUIERO poder crear una cuenta con mis datos personales y un correo y contraseña PARA poder ingresar al sistema.
- **H-02.** COMO usuario registrado QUIERO poder iniciar sesión con mi correo y contraseña PARA acceder a mi cuenta.
- **H-03.** COMO usuario registrado QUIERO poder cargar una foto de perfil de forma opcional PARA personalizar mi cuenta.
- **H-04.** COMO usuario registrado QUIERO poder cambiar entre el rol comprador y vendedor PARA poder tanto vender como comprar sin crear una cuenta nueva.
- **H-05.** COMO usuario registrado QUIERO ver una interfaz diferenciada según mi rol activo PARA saber claramente en qué modo estoy operando.

---

## REQUERIMIENTOS FUNCIONALES

### Registro

- **RF-01.** WHEN un usuario nuevo abre la app y selecciona "Crear cuenta" THE SYSTEM SHALL mostrar un formulario con los siguientes campos obligatorios: `nombre`, `apellido`, `username`, `celular`, `email`, `contraseña`.
- **RF-02.** WHEN el usuario envía el formulario de registro THE SYSTEM SHALL verificar en tiempo real que el `username` no esté ya registrado antes de permitir el envío.
- **RF-03.** WHEN el `username` ingresado ya existe THE SYSTEM SHALL mostrar un mensaje de error en el campo indicando que el nombre de usuario no está disponible.
- **RF-04.** WHEN el usuario completa el registro exitosamente THE SYSTEM SHALL enviar un correo de verificación a la dirección proporcionada y redirigir al usuario a una pantalla de confirmación que le indique que debe verificar su cuenta antes de continuar.
- **RF-05.** WHEN el usuario intenta iniciar sesión sin haber verificado su correo THE SYSTEM SHALL mostrar un mensaje indicando que debe confirmar su cuenta y ofrecer la opción de reenviar el correo de verificación.
- **RF-06.** WHEN un usuario intenta registrarse con un email ya existente THE SYSTEM SHALL mostrar un mensaje de error indicando que ya existe una cuenta con ese correo.

### Inicio de sesión

- **RF-07.** WHEN un usuario verificado ingresa su correo y contraseña correctos THE SYSTEM SHALL iniciar la sesión y redirigirlo a la pantalla principal correspondiente a su `rol_activo`.
- **RF-08.** WHEN el usuario ingresa credenciales incorrectas THE SYSTEM SHALL mostrar un mensaje de error genérico ("Correo o contraseña incorrectos") sin especificar cuál de los dos falló.
- **RF-09.** WHEN el token de sesión expira mientras el usuario tiene la app abierta THE SYSTEM SHALL redirigirlo automáticamente a la pantalla de inicio de sesión.
- **RF-10.** WHEN el usuario selecciona "Cerrar sesión" THE SYSTEM SHALL terminar la sesión activa y redirigirlo a la pantalla de inicio de sesión.

### Foto de perfil

- **RF-11.** WHEN el usuario está en el formulario de registro o en su perfil THE SYSTEM SHALL ofrecer la opción de cargar una foto de perfil desde la galería o la cámara.
- **RF-12.** WHEN el usuario no carga una foto de perfil THE SYSTEM SHALL continuar el flujo normalmente usando un avatar generado con las iniciales del usuario.

### Cambio de rol

- **RF-13.** WHEN un usuario con `rol_activo = 'comprador'` selecciona cambiar a vendedor THE SYSTEM SHALL mostrar un diálogo de confirmación preguntando si desea cambiar al modo vendedor.
- **RF-14.** WHEN el usuario confirma el cambio a vendedor y no tiene `ci` registrado THE SYSTEM SHALL mostrar un formulario solicitando el `ci` antes de completar el cambio.
- **RF-15.** WHEN el usuario confirma el cambio a vendedor y ya tiene `ci` registrado THE SYSTEM SHALL actualizar `rol_activo` a `'vendedor'` directamente y redirigir a la vista de vendedor.
- **RF-16.** WHEN un usuario con `rol_activo = 'vendedor'` selecciona cambiar a comprador THE SYSTEM SHALL mostrar un diálogo de confirmación y, al confirmar, actualizar `rol_activo` a `'comprador'` sin solicitar datos adicionales.
- **RF-17.** WHEN el `rol_activo` cambia THE SYSTEM SHALL reflejar el cambio visualmente de forma inmediata sin requerir que el usuario cierre y vuelva a abrir la app.

### Diferenciación visual por rol

- **RF-18.** WHEN el usuario tiene `rol_activo = 'comprador'` THE SYSTEM SHALL mostrar la navegación y pantalla principal orientada a explorar y reservar materiales.
- **RF-19.** WHEN el usuario tiene `rol_activo = 'vendedor'` THE SYSTEM SHALL mostrar la navegación y pantalla principal orientada a gestionar publicaciones y entregas.

---

## REQUERIMIENTOS NO FUNCIONALES

- **RNF-01.** La contraseña debe tener mínimo 8 caracteres.
- **RNF-02.** El `username` solo puede contener letras, números y guiones bajos (`_`). Sin espacios.
- **RNF-03.** La sesión debe persistir entre cierres de la app usando almacenamiento seguro (`expo-secure-store`).
- **RNF-04.** Ningún mensaje de error debe revelar si un email está o no registrado en el sistema (excepto en el flujo de registro donde es necesario para guiar al usuario).
- **RNF-05.** Los textos de la interfaz deben estar en español.

---

## CAMPOS REQUERIDOS POR ROL

| Campo         | Comprador       | Vendedor                                                           |
| ------------- | --------------- | ------------------------------------------------------------------ |
| `nombre`      | ✅ obligatorio  | ✅ obligatorio                                                     |
| `apellido`    | ✅ obligatorio  | ✅ obligatorio                                                     |
| `username`    | ✅ obligatorio  | ✅ obligatorio                                                     |
| `celular`     | ✅ obligatorio  | ✅ obligatorio                                                     |
| `email`       | ✅ obligatorio  | ✅ obligatorio                                                     |
| `contraseña`  | ✅ obligatorio  | ✅ obligatorio                                                     |
| `ci`          | ❌ no requerido | ✅ obligatorio (se solicita al cambiar de rol si no fue ingresado) |
| `foto_perfil` | ⬜ opcional     | ⬜ opcional                                                        |

---

## FLUJOS PRINCIPALES

### Flujo de registro

```
Pantalla bienvenida
  → Formulario registro (nombre, apellido, username, celular, email, contraseña, foto opcional)
    → Validaciones en tiempo real (username único, email no duplicado)
      → Registro exitoso → Pantalla "Verifica tu correo"
        → Usuario verifica email → Login → Home según rol_activo
```

### Flujo de inicio de sesión

```
Pantalla login (email + contraseña)
  → Credenciales correctas + cuenta verificada → Home según rol_activo
  → Credenciales incorrectas → Mensaje de error genérico
  → Cuenta no verificada → Mensaje + opción reenviar correo
```

### Flujo de cambio de rol (comprador → vendedor)

```
Botón cambiar rol
  → Diálogo de confirmación "¿Deseas cambiar a modo Vendedor?"
    → Confirmar
      → ¿Tiene CI? → Sí → actualiza rol_activo → Vista vendedor
                  → No  → Formulario CI → Guardar → actualiza rol_activo → Vista vendedor
    → Cancelar → sin cambios
```

### Flujo de cambio de rol (vendedor → comprador)

```
Botón cambiar rol
  → Diálogo de confirmación "¿Deseas cambiar a modo Comprador?"
    → Confirmar → actualiza rol_activo → Vista comprador
    → Cancelar → sin cambios
```

---

## FUERA DE SCOPE (hackathon)

- Recuperación de contraseña (visual únicamente, sin lógica implementada)
- Login con redes sociales (Google, Facebook)
- Bloqueo por intentos fallidos repetidos
- Autenticación de dos factores
