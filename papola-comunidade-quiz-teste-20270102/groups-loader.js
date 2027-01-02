(async () => {
  const root = document.getElementById('groupsSheet');
  if (!root) return;
  try {
    const files = ["groups-code-01.txt", "groups-code-02.txt", "groups-code-03.txt", "groups-code-04.txt", "groups-code-05.txt"];
    const pieces = await Promise.all(files.map(async file => {
      const response = await fetch('./' + file, {cache:'no-store'});
      if (!response.ok) throw new Error(file + ' (' + response.status + ')');
      return response.text();
    }));
    new Function(pieces.join('\n'))();
  } catch (error) {
    root.innerHTML = '<div style="padding:20px;color:#7b254d">A prévia de Comunidades não carregou. Atualize a página e tente de novo.</div>';
    console.error('Falha ao carregar Comunidades Papola:', error);
  }
})();
