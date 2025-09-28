/**
 * Validación de formulario de contacto
 */
document.addEventListener('DOMContentLoaded', function() {
    // Elementos del formulario
    const form = document.getElementById('contactForm');
    const nombreInput = document.getElementById('nombre');
    const telefonoInput = document.getElementById('telefono');
    const correoInput = document.getElementById('correo');
    const direccionInput = document.getElementById('direccion');
    const notificacionSwitch = document.getElementById('notificaciones');
    const notificacionLabel = document.querySelector('label[for="notificaciones"]');
    
    // Expresiones regulares para validación
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[+]?[\d\s-]{8,15}$/;
    
    // Función para mostrar mensaje de error
    function showError(input, message) {
        const formGroup = input.closest('.form-group');
        const errorElement = formGroup.querySelector('.invalid-feedback');
        
        input.classList.add('is-invalid');
        
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
        
        return false;
    }
    
    // Función para limpiar mensajes de error
    function clearError(input) {
        const formGroup = input.closest('.form-group');
        const errorElement = formGroup.querySelector('.invalid-feedback');
        
        input.classList.remove('is-invalid');
        
        if (errorElement) {
            errorElement.style.display = 'none';
        }
        
        return true;
    }
    
    // Validación de campo requerido
    function validateRequired(input) {
        if (!input.value.trim()) {
            return showError(input, 'Este campo es obligatorio');
        }
        return clearError(input);
    }
    
    // Validación de correo electrónico
    function validateEmail(input) {
        if (!input.value) return clearError(input);
        
        if (!emailRegex.test(input.value.trim())) {
            return showError(input, 'Por favor ingresa un correo electrónico válido');
        }
        return clearError(input);
    }
    
    // Validación de teléfono
    function validatePhone(input) {
        if (!input.value) return clearError(input);
        
        if (!phoneRegex.test(input.value.trim())) {
            return showError(input, 'Por favor ingresa un número de teléfono válido');
        }
        return clearError(input);
    }
    
    // Manejar el evento de cambio en los campos
    function setupInputValidation(input, validator) {
        input.addEventListener('blur', () => validator(input));
        input.addEventListener('input', () => {
            if (input.classList.contains('is-invalid')) {
                validator(input);
            }
        });
    }
    
    // Configurar validaciones
    if (nombreInput) setupInputValidation(nombreInput, validateRequired);
    if (telefonoInput) setupInputValidation(telefonoInput, validatePhone);
    if (correoInput) setupInputValidation(correoInput, validateEmail);
    
    // Manejar el switch de notificaciones
    if (notificacionSwitch && notificacionLabel) {
        notificacionSwitch.addEventListener('change', function() {
            notificacionLabel.textContent = this.checked ? 
                'Sí, deseo recibir notificaciones' : 
                'No, no deseo recibir notificaciones';
        });
    }
    
    // Manejar el envío del formulario
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Validar todos los campos
            const isNombreValid = validateRequired(nombreInput);
            const isTelefonoValid = telefonoInput ? validatePhone(telefonoInput) : true;
            const isCorreoValid = correoInput ? validateEmail(correoInput) : true;
            
            // Si hay errores de validación, detener el envío
            if (!isNombreValid || !isTelefonoValid || !isCorreoValid) {
                return;
            }
            
            // Mostrar indicador de carga
            const submitButton = form.querySelector('button[type="submit"]');
            const originalButtonText = submitButton.innerHTML;
            submitButton.disabled = true;
            submitButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Procesando...';
            
            try {
                // Preparar los datos del formulario
                const formData = {
                    nombre: nombreInput.value.trim(),
                    telefono: telefonoInput ? telefonoInput.value.trim() : '',
                    correo: correoInput ? correoInput.value.trim() : '',
                    direccion: direccionInput ? direccionInput.value.trim() : '',
                    notificaciones: notificacionSwitch ? notificacionSwitch.checked : false,
                    fechaCreacion: new Date().toISOString(),
                    fechaActualizacion: new Date().toISOString()
                };
                
                // Determinar la URL y el método HTTP según si es creación o edición
                const urlParams = new URLSearchParams(window.location.search);
                const id = urlParams.get('id');
                const url = id ? `/api/contactos/${id}` : '/api/contactos';
                const method = id ? 'PUT' : 'POST';
                
                // Enviar los datos al servidor
                const response = await fetch(url, {
                    method: method,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });
                
                const data = await response.json();
                
                if (!response.ok) {
                    // Mostrar errores de validación del backend
                    if (data.detalles && Array.isArray(data.detalles)) {
                        // Mostrar el primer error en el campo correspondiente
                        const errorMessage = data.detalles[0];
                        
                        // Mapear mensajes de error a los campos correspondientes
                        if (errorMessage.includes('nombre')) {
                            showError(nombreInput, errorMessage);
                        } else if (errorMessage.includes('teléfono') || errorMessage.includes('telefono')) {
                            showError(telefonoInput, errorMessage);
                        } else if (errorMessage.includes('correo')) {
                            showError(correoInput, errorMessage);
                        } else {
                            // Si no se puede mapear a un campo específico, mostrar alerta
                            alert(`Error: ${errorMessage}`);
                        }
                    } else {
                        // Mostrar mensaje de error genérico
                        alert(data.error || 'Error al guardar el contacto');
                    }
                    return;
                }
                
                // Mostrar mensaje de éxito
                alert('¡Contacto guardado exitosamente!');
                
                // Redirigir a la lista de contactos después de 1 segundo
                setTimeout(() => {
                    window.location.href = '/';
                }, 1000);
                
            } catch (error) {
                console.error('Error:', error);
                alert(`Error al guardar el contacto: ${error.message}`);
            } finally {
                // Restaurar el botón
                submitButton.disabled = false;
                submitButton.innerHTML = originalButtonText;
            }
        });
    }
    
    // Cargar datos del contacto si estamos en modo edición
    async function loadContactData() {
        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');
        
        if (!id) return;
        
        try {
            const response = await fetch(`/api/contactos/${id}`);
            
            if (!response.ok) {
                throw new Error('Error al cargar el contacto');
            }
            
            const contact = await response.json();
            
            // Rellenar el formulario con los datos del contacto
            if (nombreInput) nombreInput.value = contact.nombre || '';
            if (telefonoInput) telefonoInput.value = contact.telefono || '';
            if (correoInput) correoInput.value = contact.correo || '';
            if (direccionInput) direccionInput.value = contact.direccion || '';
            if (notificacionSwitch) {
                notificacionSwitch.checked = contact.notificaciones || false;
                notificacionLabel.textContent = notificacionSwitch.checked ? 
                    'Sí, deseo recibir notificaciones' : 
                    'No, no deseo recibir notificaciones';
            }
            
            // Cambiar el título del formulario
            const formTitle = document.querySelector('h1');
            if (formTitle) {
                formTitle.textContent = 'Editar Contacto';
            }
            
        } catch (error) {
            console.error('Error al cargar el contacto:', error);
            alert('No se pudo cargar la información del contacto');
            window.location.href = '/';
        }
    }
    
    // Cargar datos del contacto si estamos en modo edición
    loadContactData();
});
