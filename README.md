# Confía en Mí (Edición Pass & Play)

Party game *mobile-first* de engaño social y estrategia psicológica basado en el Dilema del Prisionero iterado. Diseñado para **3 a 6 jugadores** en un solo dispositivo (100% frontend, sin servidor ni salas).

## Características principales

- **Negación plausible:** Sin tablas públicas por ronda ni fugas por puntaje privado. Al cierre de cada ronda solo se anuncia el clima global anónimo de la mesa.
- **Diseño móvil lúdico y pulido:**
  - Tipografía **Fredoka** + **Nunito**, tarjetas elevadas, botones 3D táctiles, avatares con emojis únicos y paleta vibrante pero equilibrada que evoluciona por ronda.
  - Animaciones fluidas, contador regresivo de traiciones, confeti y podio en el **Juicio Final**.
  - Controles flotantes de sonido y pantalla completa en la esquina superior derecha.
- **Blindaje Anti-Espías (visual y auditivo):**
  - Cortina neutral entre turnos (*"Pasa el teléfono a..."*).
  - Botones **CONFÍO** y **TRAICIONO** apilados verticalmente a la derecha de cada tarjeta para eliminar movimientos laterales delatores del pulgar.
  - Selección en tono oscuro neutro idéntico (`bg-ink text-white` hundido) para evitar delación cromática por reflejo de pantalla.
  - Motor de sonido Web Audio sintetizado donde **CONFÍO** y **TRAICIONO** emiten exactamente el mismo sonido y vibración neutra.
  - Layout adaptado a `100dvh` sin scroll durante la votación (2 a 5 rivales).
- **Economía en 5 rondas:**
  - **Rondas 1–4 (Dilema Clásico):** Confianza mutua `+3/+3`, Traición solitaria `+5/-3`, Traición mutua `-1/-1`.
  - **Ronda 5 (La Conciliación):** Confianza mutua `+5/+5`, Traición solitaria `+3/-3`, Traición mutua `-1/-1`.
- **Juicio Final:** Podio con manejo de empates, títulos automáticos (*Mente Maestra*, *El Judas*, *Alma Noble*, *Imán de Puñaladas*) y **Matriz de la Verdad** interactiva ronda por ronda (`R1–R5`).

## Stack

- React + Vite
- Tailwind CSS v4
- Web Audio API (sonidos táctiles sintetizados sin archivos externos)
- Lucide React

## Desarrollo local

```bash
npm install
npm run dev
```

## Pruebas y build

```bash
npm test
npm run build
```
