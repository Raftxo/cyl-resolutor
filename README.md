# Resolutor de Letras

Aplicación web para resolver la prueba de Letras de Cifras y Letras. Busca
palabras que puedan formarse con las letras disponibles.

## Uso

Introduce las 10 letras del juego. Los resultados incluyen palabras de 5 a 10
letras y se muestran de mayor a menor longitud. Las tildes no afectan a la
búsqueda; la `Ñ` se considera distinta de la `N`.

Las palabras terminadas en `-me`, `-te`, `-se`, `-nos`, `-os`, `-lo`, `-la`,
`-los`, `-las`, `-le` o `-les` se marcan con un asterisco. La marca solo señala
una terminación posible y puede incluir coincidencias casuales. Si la palabra
lleva un pronombre enclítico, solo son válidas las formas de verbos pronominales
reflexivos.

La aplicación es estática y se ejecuta en el navegador. Para cargar los
diccionarios, inicia un servidor local desde esta carpeta, por ejemplo:

```sh
python -m http.server 8000
```

Abre `http://localhost:8000` en el navegador. El resolutor de cifras no está
implementado.

## Diccionarios

El selector ofrece tres fuentes:

- **RLA-ES** es el diccionario predeterminado. `diccionario-rla-es.txt` se
  generó a partir de `es_ES.dic` y `es_ES.aff` de
  [RLA-ES v2.9](https://github.com/sbosio/rla-es/releases/tag/v2.9). Incluye
  formas flexionadas, tildes, diéresis y `Ñ`. Se distribuye bajo MPL 1.1 o
  posterior; la atribución y el texto de la licencia están en
  [`licenses/rla-es/`](licenses/rla-es/).
  También carga `formas-adicionales-cyl.txt`, un complemento mantenido por
  este proyecto para formas pronominales ausentes de la lista base. Incluye
  `ÁTESE` (imperativo reflexivo de usted de `atarse`) y otras formas verbales
  con enclítico.
- **Clásico (Scrabble)** carga `diccionario.txt` si está presente localmente.
  El archivo no se incluye en este repositorio porque su fuente no declara
  condiciones de redistribución.
- **RAE raspado** carga `0_palabras_todas.txt` si está presente localmente.
  Corresponde al archivo
  [`data/archive/2024-05-22/0_palabras_todas.txt`](https://github.com/JorgeDuenasLerin/diccionario-espanol-txt/blob/master/data/archive/2024-05-22/0_palabras_todas.txt)
  del proyecto
  [diccionario-espanol-txt](https://github.com/JorgeDuenasLerin/diccionario-espanol-txt).
  Se reserva para pruebas locales; el archivo no se incluye en este
  repositorio.
