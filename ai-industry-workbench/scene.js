(function () {
  'use strict';
  const parts = [
    { id: 'power', name: '电力分配', concept: 'pdu', label: 'POWER', x: -180, y: 145, z: 0, w: 105, h: 115, d: 110, color: '#67d6a0', summary: '为计算设备分配电力。可用容量、供电连续性与冗余设计共同约束系统部署。' },
    { id: 'cooling', name: '液冷分配', concept: 'liquid-cooling', label: 'COOLING', x: 180, y: 100, z: 0, w: 100, h: 190, d: 110, color: '#70c8e8', summary: '示意冷却液分配与机架冷却回路。实际部署需核对设施侧、机架侧与芯片端的接口条件。' },
    { id: 'switch', name: '网络交换', concept: 'ethernet', label: 'NETWORK', x: 0, y: -175, z: 0, w: 185, h: 44, d: 130, color: '#c4a0ed', summary: '把机架与集群中的节点连接起来。跨节点通信开销会影响系统扩展效率。' },
    { id: 'nvlink', name: '机内互联', concept: 'nvlink', label: 'INTERCONNECT', x: 0, y: -112, z: 0, w: 185, h: 35, d: 130, color: '#92a5ff', summary: '示意机架内的加速器互联。机内与跨机架网络需要区分技术边界。' },
    { id: 'cpu', name: 'CPU 与调度', concept: 'rack', label: 'CPU / CONTROL', x: 0, y: -55, z: 0, w: 185, h: 35, d: 130, color: '#e5ba74', summary: '示意主机控制、数据准备与任务调度。端到端效率还受软件和数据管线影响。' },
    { id: 'gpu', name: 'GPU 托盘', concept: 'gpu', label: 'ACCELERATOR', x: 0, y: 5, z: 0, w: 185, h: 42, d: 130, color: '#92a5ff', summary: '执行并行计算。比较性能时需固定任务、精度与质量标准，并观察实际利用率。' },
    { id: 'memory', name: 'HBM 存储', concept: 'hbm', label: 'MEMORY', x: 0, y: 70, z: 0, w: 185, h: 35, d: 130, color: '#e5ba74', summary: 'HBM 通常与加速器在封装中协同集成，此处单独分层便于观察。带宽、容量和良率均会影响系统供给。' },
    { id: 'storage', name: '数据与存储', concept: 'kv-cache', label: 'DATA / STORAGE', x: 0, y: 130, z: 0, w: 185, h: 35, d: 130, color: '#c4a0ed', summary: '数据读取与缓存影响处理吞吐。图中的存储层是功能示意，KV Cache 属于推理运行时内存管理。' },
    { id: 'base', name: '机架基础', concept: 'rack', label: 'RACK SYSTEM', x: 0, y: 195, z: 0, w: 205, h: 25, d: 150, color: '#70c8e8', summary: '整机设计需要同时满足电力、冷却、计算和网络约束，示意层数与设备数量由展示需要设定。' }
  ];
  let rx = -17, ry = -28, zoom = 1, exploded = false, auto = false, frame = 0, lastTime = 0;
  const world = document.getElementById('scene-world');
  const viewport = document.getElementById('scene');
  const nodes = new Map();
  let onSelect = () => {};
  function draw() {
    const fit = Math.min(1, (viewport.clientWidth || 620) / 620) * (exploded ? .66 : .82);
    world.style.transform = `scale(${zoom * fit}) rotateX(${rx}deg) rotateY(${ry}deg)`;
  }
  function positionParts() {
    parts.forEach(p => {
      const gap = exploded ? (p.y / 195) * 90 : 0;
      const x = exploded ? p.x * 1.18 : p.x;
      nodes.get(p.id).style.transform = `translate3d(${x - p.w / 2}px,${p.y - p.h / 2 + gap}px,${exploded && p.id === 'gpu' ? 100 : 0}px)`;
    });
  }
  function selectPart(id) {
    const p = parts.find(p => p.id === id);
    nodes.forEach((node, key) => { node.classList.toggle('selected', key === id); node.setAttribute('aria-pressed', String(key === id)); });
    document.querySelectorAll('[data-part]').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.part === id)));
    const info = document.getElementById('part-info');
    info.replaceChildren();
    const heading = document.createElement('h4'); heading.textContent = p.name;
    const text = document.createElement('p'); text.textContent = p.summary;
    const button = document.createElement('button'); button.textContent = '打开关联知识'; button.onclick = () => onSelect(p.concept);
    info.append(heading, text, button);
  }
  parts.forEach(p => {
    const element = document.createElement('button');
    element.className = 'part'; element.type = 'button'; element.style.width = `${p.w}px`; element.style.height = `${p.h}px`;
    element.style.setProperty('--part-color', p.color); element.setAttribute('aria-label', p.name);
    [
      ['front', p.w, p.h, `translateZ(${p.d / 2}px)`],
      ['back', p.w, p.h, `rotateY(180deg) translateZ(${p.d / 2}px)`],
      ['right', p.d, p.h, `translateX(${(p.w - p.d) / 2}px) rotateY(90deg) translateZ(${p.w / 2}px)`],
      ['left', p.d, p.h, `translateX(${(p.w - p.d) / 2}px) rotateY(-90deg) translateZ(${p.w / 2}px)`],
      ['top', p.w, p.d, `translateY(${(p.h - p.d) / 2}px) rotateX(90deg) translateZ(${p.h / 2}px)`],
      ['bottom', p.w, p.d, `translateY(${(p.h - p.d) / 2}px) rotateX(-90deg) translateZ(${p.h / 2}px)`]
    ].forEach(([name, w, h, transform]) => {
      const face = document.createElement('span'); face.className = `face ${name}`;
      face.style.width = `${w}px`; face.style.height = `${h}px`; face.style.transform = transform;
      if (name === 'front') face.textContent = p.label;
      face.setAttribute('aria-hidden', 'true'); element.append(face);
    });
    element.addEventListener('click', () => { if (!dragMoved) selectPart(p.id); });
    document.getElementById('scene-parts').append(element); nodes.set(p.id, element);
    const button = document.createElement('button'); button.textContent = p.name; button.dataset.part = p.id;
    button.onclick = () => selectPart(p.id); document.getElementById('part-list').append(button);
  });
  let pointer = null, dragMoved = false;
  viewport.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    pointer = { x: e.clientX, y: e.clientY, rx, ry }; dragMoved = false;
  });
  window.addEventListener('pointermove', e => {
    if (!pointer) return;
    const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) dragMoved = true;
    if (dragMoved) { ry = pointer.ry + dx * .35; rx = Math.max(-65, Math.min(45, pointer.rx - dy * .25)); draw(); }
  });
  window.addEventListener('pointerup', () => { pointer = null; });
  window.addEventListener('pointercancel', () => { pointer = null; });
  function setZoom(value) {
    zoom = Math.max(.65, Math.min(1.45, value)); document.getElementById('scene-zoom').value = String(Math.round(zoom * 100)); draw();
  }
  viewport.addEventListener('wheel', e => { e.preventDefault(); setZoom(zoom - Math.sign(e.deltaY) * .05); }, { passive: false });
  viewport.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'ArrowLeft') ry -= 7;
    if (e.key === 'ArrowRight') ry += 7;
    if (e.key === 'ArrowUp') rx = Math.max(-65, rx - 5);
    if (e.key === 'ArrowDown') rx = Math.min(45, rx + 5);
    if (e.key === '+' || e.key === '=') setZoom(zoom + .05);
    if (e.key === '-') setZoom(zoom - .05);
    draw();
  });
  function animate(time) {
    if (auto && !pointer && !document.hidden && document.getElementById('compute-view').hidden === false) { ry += Math.min(time - lastTime, 50) * .01; draw(); }
    lastTime = time;
    if (auto) frame = requestAnimationFrame(animate);
  }
  document.getElementById('scene-auto').onclick = () => {
    auto = !auto; document.getElementById('scene-auto').setAttribute('aria-pressed', String(auto));
    document.getElementById('scene-auto').textContent = auto ? '暂停旋转' : '自动旋转';
    if (auto) { lastTime = performance.now(); frame = requestAnimationFrame(animate); } else cancelAnimationFrame(frame);
  };
  document.getElementById('scene-zoom').oninput = e => setZoom(Number(e.target.value) / 100);
  document.getElementById('scene-explode').onclick = () => {
    exploded = !exploded; document.getElementById('scene-explode').setAttribute('aria-pressed', String(exploded));
    document.getElementById('scene-explode').textContent = exploded ? '合拢结构' : '拆解结构'; positionParts(); draw();
  };
  document.getElementById('scene-reset').onclick = () => { rx = -17; ry = -28; setZoom(1); };
  window.addEventListener('resize', draw);
  positionParts(); draw(); selectPart('gpu');
  window.ComputeScene = { setOnSelect(callback) { onSelect = callback; }, refresh: draw };
})();
