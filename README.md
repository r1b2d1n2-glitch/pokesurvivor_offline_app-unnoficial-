# PokéSurvivor Offline

Edición de escritorio basada en la copia offline de [botgm/PokeSurvivor](https://github.com/botgm/PokeSurvivor), derivada de PokéSurvivor de JPTER78. El código y los recursos de la edición web están en [game](game).

## Jugar

- **Linux x64.** Descarga el AppImage desde Releases y dale permiso de ejecución. Si tu sistema carece de FUSE, ejecútalo con `--appimage-extract-and-run`.
- **Windows x64.** Descarga el EXE portátil desde Releases y ábrelo con doble clic. El ejecutable no está firmado.
- **Navegador.** Abre `game/index.html` desde una copia local del repositorio.

La partida se guarda en el dispositivo. Para llevarla a otro equipo, expórtala desde **Ajustes → Partida** e impórtala en el otro equipo.

## Compilar

Con Node.js 24 y npm, ejecuta desde la raíz en Linux x64:

```sh
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
CSC_IDENTITY_AUTO_DISCOVERY=false npx electron-builder --linux AppImage --win portable --x64
```

La compilación descarga Electron y las herramientas de empaquetado. Los ejecutables aparecen en `release/` y funcionan sin conexión. Al subir una etiqueta `v*` a GitHub, el flujo de Releases compila y adjunta los dos ejecutables.

## Licencias y créditos

Consulta la [licencia del juego](game/LICENSE), la [licencia PolyForm Noncommercial](game/LICENSE-NONCOMMERCIAL.md) y los [créditos de los recursos](game/CREDITS.md). Se conservan las licencias y atribuciones del proyecto de origen.

## Mando

Conecta el mando, pulsa un botón y abre **Ajustes → Controles → Mando** para
comprobar la detección. Si aparece **Configurar botones**, puedes asignar confirmar,
volver, ataque anterior, ataque siguiente y pausa. Usa el stick izquierdo o la
cruceta para moverte y navegar cuando el dispositivo los exponga.

Con el mapeo estándar, A (Xbox) o × (PlayStation) confirma, B o ○ vuelve,
LB/RB o L1/R1 cambia de ataque y Start u Options pausa o reanuda.
En Flatpak, el acceso a los mandos requiere Flatpak 1.15.6 o posterior.

## Monedas y tickets

En **Ajustes → Partida → Monedas y tickets** puedes añadir monedas, tickets ×1 y tickets ×10 a tu partida local. Las cantidades quedan guardadas y están disponibles en Mejoras y Gacha.
