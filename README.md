# Confía en Mí (Edición Pass & Play)

Party game *mobile-first* de engaño social y estrategia psicológica basado en el Dilema del Prisionero iterado. Diseñado para **4 a 6 jugadores** en un solo dispositivo (100% frontend, sin servidor ni salas).

## Características principales

- **Negación plausible:** Sin tablas públicas por ronda ni fugas por puntaje privado. Al cierre de cada ronda solo se anuncia el clima global anónimo de la mesa.
- **Dirección de arte editorial:**
  - Tipografía **Fraunces** (serif display) + **DM Sans** (`tabular-nums`) sobre superficies de papel marfil y tinta cálida.
  - Iluminación ambiental suave y grano fino de papel que evoluciona sutilmente en cada ronda hasta abrir la bóveda del **Juicio Final** en modo obsidiana y champagne dorado.
  - Animaciones fluidas de entrada y controles flotantes de sonido + pantalla completa en la esquina superior derecha.
- **Blindaje Anti-Espías (visual y auditivo):**
  - Cortina neutral entre turnos (*"Pasa el teléfono a..."*).
  - Botones **CONFÍO** y **TRAICIONO** apilados verticalmente a la derecha de cada tarjeta para eliminar movimientos laterales delatores del pulgar.
  - Selección en tono oscuro neutro idéntico (`bg-stone-900 text-stone-50`) para evitar delación cromática por reflejo de pantalla.
  - Motor de sonido Web Audio táctil donde **CONFÍO** y **TRAICIONO** emiten exactamente el mismo clic neutro para impedir delación por oído.
  - Layout adaptado a `100dvh` sin scroll durante la votación (3 a 5 rivales).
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
