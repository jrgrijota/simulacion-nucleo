# El núcleo atómico — Radiactividad y energía nuclear

Simulación para **4.º de ESO y 2.º de Bachillerato**, de [simulaciencia.es](https://simulaciencia.es). Cuatro modos con la misma pantalla: el modelo a la izquierda, una gráfica a escala en el centro y «La cuenta» y «Piensa y comprueba» a la derecha.

- **Desintegraciones**: α, β⁻, β⁺ y γ; la ecuación nuclear se completa sola, cada emisión es un salto en el mapa de núcleos, serie del uranio-238 hasta el plomo-206, franja «¿Qué la detiene?» y reto «Completa la ecuación».
- **Semivida**: una muestra de 16 a 10 000 núcleos sorteados de verdad frente a la ley, tentativas repetidas, actividad, muestra real de 1 µg en becquerelios y «Datar una muestra».
- **Energía de enlace**: balanza del defecto de masa, curva de energía de enlace por nucleón (también como valle), fusión y fisión calculadas por masas y por energías de enlace.
- **Reacción en cadena**: una fisión de cerca, núcleo del reactor con barras de control y moderador, factor k y fisiones por generación.

Enlace con el estado inicial: `?modo=semivida&iso=C14&n=400&t=1.4`, `?modo=enlace&A=56&ver=fision&valle=1`, `?modo=cadena&sit=arrancar&barras=30`, `?modo=desint&nuc=C14&nivel=eso`.

## Archivos

- `index.html`, `css/nucleo.css`
- `js/datos.js`: masas atómicas (AME2020) y semividas y modos de desintegración (NUBASE2020) de 3557 núclidos. **Se genera** con `python3 herramientas/gen.py` (necesita `pip install mendeleev`); no se edita a mano.
- `js/base.js`: utilidades, dibujo y armazón común. `js/desint.js`, `js/semivida.js`, `js/enlace.js`, `js/cadena.js`: un archivo por modo. `js/arranque.js`: parámetros, eventos y bucle.
- `js/sello.js`, `js/estadisticas.js`: comunes a todas las simulaciones.

De momento solo en español.

## Licencia

Código: MIT (`LICENSE`). Contenidos didácticos: ver `LICENSE-CONTENT.md`.
