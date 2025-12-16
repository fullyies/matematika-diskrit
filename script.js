document.addEventListener('DOMContentLoaded', function() {
  // ---------- NAV active ----------
  const navLinks = document.querySelectorAll('nav ul li a');
  const currentPath = window.location.pathname.split('/').pop();
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === currentPath || (currentPath === '' && link.getAttribute('href') === 'index.html')) {
      link.classList.add('active');
    }
  });

  // ---------- utilities ----------
  function parseEdges(text) {
    // Accepts comma-separated edges. Recognize '->' (directed) and '-' (undirected)
    const raw = text.split(',').map(s => s.trim()).filter(s => s !== '');
    const edges = [];
    for (let r of raw) {
      if (r.includes('->')) {
        const [a,b] = r.split('->').map(x=>x.trim().toUpperCase());
        if (a && b) edges.push({a,b,directed:true,raw:r});
      } else if (r.includes('-')) {
        const [a,b] = r.split('-').map(x=>x.trim().toUpperCase());
        if (a && b) edges.push({a,b,directed:false,raw:r});
      }
    }
    return edges;
  }

  // ---------- MULTIGRAF ----------
  const mgInput = document.getElementById('mgInput');
  const mgBtn = document.getElementById('mgBtn');
  const mgClear = document.getElementById('mgClear');
  const mgResultText = document.getElementById('mgResultText');

  function hitungMultigraf() {
    const txt = mgInput.value.trim();
    if (!txt) { mgResultText.textContent = 'Masukkan daftar edge terlebih dahulu.'; return; }
    const edges = parseEdges(txt);
    let steps = 'Langkah Pengerjaan Multigraf:\n';
    steps += `Input: ${txt}\n\n`;

    const vertices = new Set();
    const degrees = {};
    const adj = {}; // undirected adjacency
    let hasDirected = false;
    const edgeCount = {};

    edges.forEach((e, i) => {
      steps += `Memproses sisi ${i+1}: "${e.raw}" (${e.directed? 'berarah':'tak berarah'})\n`;
      hasDirected = hasDirected || e.directed;
      const a = e.a, b = e.b;
      vertices.add(a); vertices.add(b);

      // degrees (handle loop: a-a counted as +2)
      degrees[a] = (degrees[a] || 0);
      degrees[b] = (degrees[b] || 0);
      if (a === b) {
        degrees[a] += 2;
        steps += `  -> Ini loop (${a}-${a}), derajat ${a} bertambah 2.\n`;
      } else {
        degrees[a] += 1;
        degrees[b] += 1;
        steps += `  -> Menghubungkan ${a} dan ${b}, derajat masing-masing +1.\n`;
      }

      // adjacency undirected (for connectivity/degree listing)
      if (!adj[a]) adj[a] = new Set();
      if (!adj[b]) adj[b] = new Set();
      adj[a].add(b); adj[b].add(a);

      const key = e.directed? `${a}->${b}` : `${a}-${b}`;
      edgeCount[key] = (edgeCount[key] || 0) + 1;
    });

    // detect multiedges
    let multiEdges = [];
    for (let k in edgeCount) if (edgeCount[k] > 1) multiEdges.push(`${k} (x${edgeCount[k]})`);

    let out = '--- Hasil Analisis Multigraf ---\n';
    out += `Vertex: ${Array.from(vertices).sort().join(', ')}\n`;
    out += `Jumlah sisi: ${edges.length}\n\n`;
    out += 'Derajat tiap vertex:\n';
    Array.from(vertices).sort().forEach(v => { out += `  Derajat(${v}) = ${degrees[v] || 0}\n`; });

    out += '\nDeteksi Multigraf:\n';
    out += `  Ada edge berarah? ${hasDirected ? 'Ya' : 'Tidak'}\n`;
    out += `  Ada loop? ${Object.keys(degrees).some(v => (degrees[v] || 0) % 2 === 0 && edges.some(e => e.a === e.b && e.a===v) ) ? 'Ya' : 'Tidak (cek daftar sisi)'}\n`;
    out += `  Ada edge ganda (parallel)? ${multiEdges.length ? 'Ya' : 'Tidak'}\n`;
    if (multiEdges.length) out += `    Daftar edge ganda: ${multiEdges.join(', ')}\n`;

    // conclusion type
    out += '\nKESIMPULAN: ';
    if (hasDirected && multiEdges.length) out += 'Directed Multigraph\n';
    else if (hasDirected) out += 'Directed Graph\n';
    else if (!hasDirected && multiEdges.length) out += 'Undirected Multigraph\n';
    else out += 'Undirected Graph\n';

    // connectivity basic (undirected)
    steps += '\nMengecek konektivitas (versi tak berarah) menggunakan BFS:\n';
    if (vertices.size > 0) {
      const start = Array.from(vertices)[0];
      steps += `  Mulai BFS dari ${start}\n`;
      const visited = new Set([start]);
      const q = [start];
      while (q.length) {
        const v = q.shift();
        (adj[v] || []).forEach(n => {
          if (!visited.has(n)) { visited.add(n); q.push(n); steps += `   Menemukan ${n}\n`; }
        });
      }
      steps += `  Tervisit: ${Array.from(visited).join(', ')}\n`;
      steps += `  Hasil: ${visited.size === vertices.size ? 'Graf terhubung' : 'Graf tidak terhubung'}\n`;
      out += `\nKonektivitas (abaikan arah): ${visited.size === vertices.size ? 'Connected' : 'Disconnected'}\n`;
    } else {
      steps += '  Tidak ada vertex. Graf kosong.\n';
      out += '\nGraf kosong.\n';
    }

    mgResultText.textContent = out + '\n\n' + steps;
  }

  mgBtn && mgBtn.addEventListener('click', hitungMultigraf);
  mgClear && mgClear.addEventListener('click', ()=>{ mgInput.value=''; mgResultText.textContent='Hasil akan tampil di sini...'; });

  // ---------- PATH ----------
  const pathInput = document.getElementById('pathInput');
  const pathBtn = document.getElementById('pathBtn');
  const pathClear = document.getElementById('pathClear');
  const pathResultText = document.getElementById('pathResultText');

  function hitungPath() {
    const txt = pathInput.value.trim();
    if (!txt) { pathResultText.textContent = 'Masukkan urutan edge terlebih dahulu.'; return; }
    const edges = parseEdges(txt);
    let steps = 'Langkah Pengerjaan Path:\n';
    steps += `Input: ${txt}\n\n`;

    // build node sequence from edges order: start = edges[0].a then push each b
    const nodeSeq = [];
    if (edges.length > 0) {
      nodeSeq.push(edges[0].a);
      edges.forEach(e => nodeSeq.push(e.b));
    }
    steps += `Urutan node: ${nodeSeq.join(' -> ')}\n`;

    // Walk: always yes if valid sequence
    const isWalk = nodeSeq.length > 0;

    // Trail: no repeated edge (treat undirected a-b same as b-a)
    const usedEdges = new Set();
    let isTrail = true;
    edges.forEach(e => {
      const key = e.directed ? `${e.a}->${e.b}` : [e.a,e.b].sort().join('-');
      if (usedEdges.has(key)) isTrail = false;
      usedEdges.add(key);
    });

    // Simple path: no repeated vertex (except maybe cycle end == start)
    const seen = new Set();
    let isSimple = true;
    for (let i=0;i<nodeSeq.length;i++){
      const v=nodeSeq[i];
      if (i !== nodeSeq.length-1 && seen.has(v)) { isSimple = false; break; } // allow last==first for cycle
      seen.add(v);
    }

    // Cycle: start == end and length >= 3
    const isCycle = nodeSeq.length >= 2 && nodeSeq[0] === nodeSeq[nodeSeq.length-1];

    let out = '--- Hasil Analisis Path ---\n';
    out += `Urutan node: ${nodeSeq.join(' -> ')}\n\n`;

    out += 'Klasifikasi:\n';
    out += `  Walk: ${isWalk ? 'Ya' : 'Tidak'}\n`;
    out += `  Trail: ${isTrail ? 'Ya' : 'Tidak'}\n`;
    out += `  Simple Path: ${isSimple && !isCycle ? 'Ya' : 'Tidak'}\n`;
    out += `  Cycle: ${isCycle ? 'Ya' : 'Tidak'}\n\n`;

    steps += 'Pemeriksaan:\n';
    steps += ` - Walk: ${isWalk ? 'Urutan node valid.' : 'Tidak valid.'}\n`;
    steps += ` - Trail: ${isTrail ? 'Tidak ada pengulangan edge.' : 'Terdapat pengulangan edge.'}\n`;
    steps += ` - Simple path: ${isSimple ? 'Tidak ada pengulangan node (kecuali mungkin start=end).' : 'Ada pengulangan node.'}\n`;
    steps += ` - Cycle: ${isCycle ? 'Start sama dengan end.' : 'Bukan cycle.'}\n`;

    pathResultText.textContent = out + '\n' + steps;
  }

  pathBtn && pathBtn.addEventListener('click', hitungPath);
  pathClear && pathClear.addEventListener('click', ()=>{ pathInput.value=''; pathResultText.textContent='Hasil akan tampil di sini...'; });

  // ---------- CONNECTIVITY ----------
  const connInput = document.getElementById('connInput');
  const connBtn = document.getElementById('connBtn');
  const connClear = document.getElementById('connClear');
  const connResultText = document.getElementById('connResultText');

  function bfs(start, graph) {
    const visited = new Set([start]); const q=[start];
    while (q.length) {
      const v=q.shift();
      (graph[v]||[]).forEach(n => { if (!visited.has(n)) { visited.add(n); q.push(n); }});
    }
    return visited;
  }

  function hitungKonektivitas() {
    const txt = connInput.value.trim();
    if (!txt) { connResultText.textContent = 'Masukkan daftar edge terlebih dahulu.'; return; }
    const edges = parseEdges(txt);
    let steps = 'Langkah Pengerjaan Konektivitas:\n';
    steps += `Input: ${txt}\n\n`;

    const nodes = new Set();
    const adjDir = {}; // directed
    const adjUnd = {}; // undirected

    edges.forEach((e,i) => {
      steps += `Memproses sisi ${i+1}: ${e.raw}\n`;
      nodes.add(e.a); nodes.add(e.b);
      // directed adjacency
      if (!adjDir[e.a]) adjDir[e.a]=[];
      adjDir[e.a].push(e.b);
      // undirected
      if (!adjUnd[e.a]) adjUnd[e.a]=[];
      if (!adjUnd[e.b]) adjUnd[e.b]=[];
      adjUnd[e.a].push(e.b); adjUnd[e.b].push(e.a);
    });

    const nodeList = Array.from(nodes);
    if (nodeList.length === 0) { connResultText.textContent = 'Graf kosong.'; return; }

    // Undirected connected?
    const undVisited = bfs(nodeList[0], adjUnd);
    const undConnected = undVisited.size === nodeList.length;
    steps += `\nCek connected (abaikan arah): visited ${Array.from(undVisited).join(', ')}\n`;

    // Strongly connected? (for directed graphs)
    let directedExists = edges.some(e=>e.directed);
    let strong = false;
    if (directedExists) {
      strong = true;
      for (let n of nodeList) {
        const visited = bfs(n, adjDir);
        steps += `Cek dari ${n} (arah): dapat menjangkau ${Array.from(visited).join(', ')}\n`;
        if (visited.size !== nodeList.length) { strong = false; break; }
      }
    } else {
      steps += 'Tidak ada edge berarah, strong connectivity tidak berlaku.\n';
    }

    const weak = directedExists && undConnected && !strong;

    let out = '--- Hasil Konektivitas ---\n';
    out += `Nodes: ${nodeList.join(', ')}\n`;
    out += `Directed edges present? ${directedExists ? 'Ya' : 'Tidak'}\n`;
    out += `Connected (undirected)? ${undConnected ? 'Ya' : 'Tidak'}\n`;
    out += `Strongly connected (directed)? ${strong ? 'Ya' : 'Tidak'}\n`;
    out += `Weakly connected? ${weak ? 'Ya' : 'Tidak'}\n\n`;
    out += 'KESIMPULAN: ';
    if (!directedExists && undConnected) out += 'Connected (undirected)\n';
    else if (directedExists && strong) out += 'Strongly connected (directed)\n';
    else if (directedExists && weak) out += 'Weakly connected (directed)\n';
    else out += 'Not connected\n';

    connResultText.textContent = out + '\n' + steps;
  }

  connBtn && connBtn.addEventListener('click', hitungKonektivitas);
  connClear && connClear.addEventListener('click', ()=>{ connInput.value=''; connResultText.textContent='Hasil akan tampil di sini...'; });

});
