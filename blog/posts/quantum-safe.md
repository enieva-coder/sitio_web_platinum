Existe una tentación natural de tratar la computación cuántica como un problema del futuro: «cuando exista una máquina capaz de romper RSA, migraremos». El razonamiento tiene una falla. Los atacantes ya están **recolectando hoy** tráfico cifrado para almacenarlo y descifrarlo cuando la tecnología lo permita. Es la estrategia conocida como *harvest now, decrypt later*.

## Por qué importa ahora

La pregunta correcta no es «¿cuándo llegará el ordenador cuántico?», sino «¿durante cuántos años necesitan permanecer confidenciales mis datos?». Si un expediente médico, un secreto industrial o un contrato debe seguir protegido durante diez años, y la capacidad de descifrado llega antes de ese plazo, entonces cifrarlo hoy con algoritmos clásicos ya no garantiza nada.

> El día Q no es la fecha en que su cifrado se rompe. Es la fecha en que se rompe todo lo que alguien guardó años atrás.

## La transición no es un interruptor

Migrar a **criptografía post-cuántica (PQC)** no consiste en cambiar una librería de un día para otro. Es un proceso que se construye sobre tres pilares:

### 1. Inventario criptográfico (CBOM)

No se puede proteger lo que no se conoce. El *Cryptography Bill of Materials* identifica dónde y cómo se usa cada algoritmo en la organización: qué protege, qué es vulnerable y qué tiene prioridad.

### 2. Adopción de estándares NIST

Algoritmos ya estandarizados como `Kyber` (para intercambio de claves) y `Dilithium` (para firmas) se incorporan primero en las comunicaciones más críticas, a menudo en esquemas híbridos que combinan lo clásico y lo post-cuántico.

### 3. Cripto-agilidad

El objetivo final no es un algoritmo concreto, sino la **capacidad de cambiarlo**. Una arquitectura cripto-ágil permite rotar algoritmos ante nuevas amenazas sin rediseñar sistemas ni interrumpir el negocio.

## Empezar es la mitad del trabajo

Las organizaciones que esperen a que la amenaza sea evidente migrarán bajo presión y con datos ya comprometidos. Las que empiecen hoy por su inventario tendrán años de ventaja —y la tranquilidad de que lo que protegen ahora seguirá protegido cuando llegue el día Q.
