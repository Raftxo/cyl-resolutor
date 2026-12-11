let diccionario = []; // Array de objetos: { orig: "CAMIÓN", base: "CAMION" }

const casillas = Array.from(document.querySelectorAll('.casilla'));
const btnBuscar = document.getElementById('btn-buscar');
const btnLimpiar = document.getElementById('btn-limpiar');
const estado = document.getElementById('estado');
const contResultados = document.getElementById('resultados');
const selectorDiccionario = document.getElementById('selector-diccionario');

const longitudMinima = 5;
const sufijosEncliticos = ['ME', 'TE', 'SE', 'NOS', 'OS', 'LO', 'LA', 'LOS', 'LAS', 'LE', 'LES'];

// Quita tildes/diéresis pero protege la Ñ
function normalizar(texto) {
  return texto
    .toUpperCase()
    .replace(/Ñ/g, '#')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/#/g, 'Ñ');
}

function actualizarEstadoBusqueda() {
  const letrasCompletas = casillas.every(casilla => casilla.value.length === 1);
  btnBuscar.disabled = diccionario.length === 0 || !letrasCompletas;
}

function posibleEnclitico(palabra) {
  return sufijosEncliticos.some(sufijo => palabra.endsWith(sufijo));
}

// 1. Cargar el diccionario seleccionado
let cargaDiccionario = 0;

async function cargarDiccionario() {
  const solicitud = ++cargaDiccionario;
  const archivo = selectorDiccionario.value;
  const archivoComplementario = selectorDiccionario.selectedOptions[0].dataset.complemento;
  diccionario = [];
  btnBuscar.disabled = true;
  contResultados.innerHTML = '';
  estado.textContent = `Cargando ${selectorDiccionario.selectedOptions[0].textContent}...`;

  try {
    const archivos = [archivo, archivoComplementario].filter(Boolean);
    const textos = await Promise.all(archivos.map(async ruta => {
      const respuesta = await fetch(ruta);
      if (!respuesta.ok) {
        throw new Error(`${ruta}: HTTP ${respuesta.status}`);
      }
      return respuesta.text();
    }));
    if (solicitud !== cargaDiccionario) return;

    const palabrasUnicas = new Set();
    for (const texto of textos) {
      for (const linea of texto.split(/\r?\n/)) {
        const palabra = linea.trim().toUpperCase();
        const base = normalizar(palabra);
        if (
          base.length >= longitudMinima &&
          base.length <= 10 &&
          /^[A-ZÑ]+$/.test(base) &&
          !palabrasUnicas.has(palabra)
        ) {
          palabrasUnicas.add(palabra);
          diccionario.push({ orig: palabra, base });
        }
      }
    }

    if (diccionario.length === 0) {
      throw new Error('el archivo no contiene palabras válidas de 5 a 10 letras');
    }

    estado.textContent = `Diccionario listo (${diccionario.length.toLocaleString('es-ES')} palabras)`;
    actualizarEstadoBusqueda();
  } catch (error) {
    if (solicitud !== cargaDiccionario) return;
    console.error('Error al cargar los diccionarios:', error);
    estado.textContent = `No se pudo cargar el diccionario: ${error.message}. Usa un servidor local y comprueba que los archivos existan.`;
  }
}

selectorDiccionario.addEventListener('change', cargarDiccionario);
cargarDiccionario();

// 2. Comportamiento cómodo en las 10 casillas (avance automático, retroceso y pegado rápido)
casillas.forEach((input, idx) => {
  input.addEventListener('input', (e) => {
    const val = normalizar(e.target.value).replace(/[^A-ZÑ]/g, '');
    e.target.value = val;
    actualizarEstadoBusqueda();
    if (val && idx < casillas.length - 1) casillas[idx + 1].focus();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace' && !input.value && idx > 0) {
      casillas[idx - 1].focus();
    } else if (e.key === 'Enter') {
      buscarSoluciones();
    }
  });

  // Permite pegar las 10 letras de golpe en la primera casilla
  input.addEventListener('paste', (e) => {
    e.preventDefault();
    const pegado = normalizar(e.clipboardData.getData('text')).replace(/[^A-ZÑ]/g, '');
    casillas.forEach((casilla, i) => {
      casilla.value = pegado[i] || '';
    });
    actualizarEstadoBusqueda();
    if (pegado.length === casillas.length) buscarSoluciones();
  });
});

// 3. Motor de búsqueda por conteo de letras
function buscarSoluciones() {
  const letrasPanel = casillas.map(c => c.value);
  if (
    diccionario.length === 0 ||
    letrasPanel.length !== casillas.length ||
    letrasPanel.some(letra => !letra)
  ) return;

  const disponibles = {};
  for (const l of letrasPanel) {
    disponibles[l] = (disponibles[l] || 0) + 1;
  }

  const encontradas = [];
  const maxLen = letrasPanel.length;

  for (let i = 0; i < diccionario.length; i++) {
    const item = diccionario[i];
    if (item.base.length > maxLen) continue;

    const conteo = {};
    let valida = true;

    for (let j = 0; j < item.base.length; j++) {
      const char = item.base[j];
      if (!disponibles[char]) { valida = false; break; }
      conteo[char] = (conteo[char] || 0) + 1;
      if (conteo[char] > disponibles[char]) { valida = false; break; }
    }

    if (valida) encontradas.push(item.orig);
  }

  mostrarResultados(encontradas);
}

// 4. Agrupar y pintar de mayor a menor longitud
function mostrarResultados(palabras) {
  contResultados.innerHTML = '';
  if (palabras.length === 0) {
    contResultados.innerHTML = '<p>No se encontraron palabras válidas.</p>';
    return;
  }

  if (palabras.some(posibleEnclitico)) {
    const aviso = document.createElement('p');
    aviso.id = 'aviso-encliticos';
    aviso.className = 'nota-encliticos';
    aviso.textContent = '* Marca orientativa: algunas palabras solo coinciden por su terminación. Si llevan un pronombre enclítico, solo son válidas las formas de verbos pronominales reflexivos.';
    contResultados.appendChild(aviso);
  }

  const grupos = {};
  palabras.forEach(p => {
    const len = p.length;
    if (!grupos[len]) grupos[len] = [];
    grupos[len].push(p);
  });

  const longitudes = Object.keys(grupos).map(Number).sort((a, b) => b - a);

  longitudes.forEach(len => {
    const lista = grupos[len].sort((a, b) => a.localeCompare(b, 'es'));
    const div = document.createElement('div');
    div.className = 'grupo-longitud';
    const titulo = document.createElement('h2');
    titulo.textContent = `${len} letras (${lista.length})`;
    const listaPalabras = document.createElement('div');
    listaPalabras.className = 'lista-palabras';
    lista.forEach(palabra => {
      const elementoPalabra = document.createElement('span');
      elementoPalabra.className = 'palabra';
      elementoPalabra.textContent = palabra;
      if (posibleEnclitico(palabra)) {
        elementoPalabra.title = 'Solo válida si es un verbo pronominal reflexivo.';
        elementoPalabra.setAttribute('aria-describedby', 'aviso-encliticos');
        const marca = document.createElement('sup');
        marca.className = 'marca-enclitico';
        marca.setAttribute('aria-hidden', 'true');
        marca.textContent = '*';
        elementoPalabra.appendChild(marca);
      }
      listaPalabras.appendChild(elementoPalabra);
    });
    div.append(titulo, listaPalabras);
    contResultados.appendChild(div);
  });
}

btnBuscar.addEventListener('click', buscarSoluciones);
btnLimpiar.addEventListener('click', () => {
  casillas.forEach(c => c.value = '');
  contResultados.innerHTML = '';
  actualizarEstadoBusqueda();
  casillas[0].focus();
});
