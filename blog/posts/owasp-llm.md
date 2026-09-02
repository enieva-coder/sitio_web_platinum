Los modelos de lenguaje ya están dentro de la empresa, con o sin permiso del área de seguridad. El fenómeno del **Shadow AI** —empleados pegando información sensible en herramientas públicas— abrió una superficie de ataque que pocos controles tradicionales contemplan. La comunidad OWASP respondió con un Top 10 específico para aplicaciones basadas en LLMs. Estos son los riesgos que más vemos en proyectos reales.

## Los riesgos que más importan

### Prompt injection

El equivalente a la inyección SQL en la era de la IA. Un atacante introduce instrucciones —en el prompt directo o en contenido que el modelo procesa, como una página web o un PDF— para secuestrar su comportamiento: revelar datos, ignorar políticas o ejecutar acciones no autorizadas.

### Fuga de información sensible

El modelo puede devolver datos confidenciales que recibió en el contexto, o que un empleado incluyó en un prompt. Sin una capa de redacción automática de `PII` y `PHI`, la información sale de la organización sin dejar rastro.

### Envenenamiento de datos y del modelo

Si los datos de entrenamiento o de *fine-tuning* se manipulan, el modelo aprende sesgos o puertas traseras. El riesgo se traslada a toda la cadena de suministro de la IA.

### Consumo no controlado

Sin límites de cuota y tokens, un uso abusivo —deliberado o accidental— puede generar un **DoS económico**: facturas desbordadas o degradación del servicio para todos.

> El objetivo no es prohibir la IA, sino habilitarla con trazabilidad, control y gobernanza.

## Cómo aplicarlo en la práctica

Llevar el Top 10 del papel a la operación se apoya en tres componentes:

- **Un gateway empresarial.** Una puerta de enlace única para todos los LLMs, con observabilidad completa y gestión centralizada de llaves API. Nada de claves dispersas en scripts.
- **Una capa de protección de prompts.** Inspección y redacción automática de datos sensibles, más mitigación de inyección de instrucciones siguiendo los lineamientos OWASP.
- **Gobernanza y evidencia.** Políticas de uso por rol, flujos de aprobación y registros para auditoría. Si no se puede demostrar, no se puede cumplir.

## El punto de partida

La pregunta clave no es *si* su organización usará IA generativa, sino si lo hará de forma gobernada. Empezar por mapear los riesgos del Top 10 contra los flujos reales de su empresa convierte una preocupación difusa en un plan de acción concreto.
