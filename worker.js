/* Relógio em segundo plano: abas ocultas no PC desaceleram setInterval, workers não. */
setInterval(() => postMessage(0), 100);
