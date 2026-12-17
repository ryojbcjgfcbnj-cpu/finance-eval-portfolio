(function (root) {
  'use strict';
  const layers = [
    { id: 'energy', name: '电力与散热', short: 'POWER', color: '#67d6a0', question: '算力扩张能否获得稳定的电力与散热容量？', metrics: ['可用电力', '交付周期', 'PUE', '液冷渗透'] },
    { id: 'silicon', name: '半导体制造', short: 'SILICON', color: '#e5ba74', question: '制程、封装与存储的瓶颈在哪里？', metrics: ['产能利用', '封装良率', '存储带宽', '资本开支'] },
    { id: 'compute', name: '计算与互联', short: 'COMPUTE', color: '#92a5ff', question: '整机性能如何转化为可交付的有效算力？', metrics: ['集群利用率', '通信效率', '整机交付', '单位能耗'] },
    { id: 'platform', name: '云与模型', short: 'PLATFORM', color: '#70c8e8', question: '基础设施投入如何转成持续的模型与云需求？', metrics: ['云业务增速', '推理吞吐', '资本回报', '服务可靠性'] },
    { id: 'tooling', name: '开发与数据', short: 'TOOLING', color: '#c4a0ed', question: '开发工具如何降低部署、检索与评估成本？', metrics: ['检索质量', '部署效率', '可观测性', '用户留存'] },
    { id: 'application', name: '应用与工作流', short: 'APPLICATION', color: '#ee9f9e', question: '使用增长是否带来了可验证的客户价值？', metrics: ['付费转化', '净收入留存', '任务成功率', '服务毛利'] }
  ];
  const sources = [
    ['nvidia', 'NVIDIA · GB200 NVL72', 'https://www.nvidia.com/en-us/data-center/gb200-nvl72/'],
    ['amd', 'AMD · Instinct accelerators', 'https://www.amd.com/en/products/accelerators/instinct.html'],
    ['tsmc', 'TSMC · CoWoS', 'https://3dfabric.tsmc.com/english/dedicatedFoundry/technology/cowos.htm'],
    ['asml', 'ASML · Lithography principles', 'https://www.asml.com/en/technology/lithography-principles'],
    ['micron', 'Micron · High bandwidth memory', 'https://www.micron.com/products/memory/hbm'],
    ['vertiv', 'Vertiv · AI infrastructure', 'https://www.vertiv.com/en-us/solutions/ai-hub/'],
    ['eaton', 'Eaton · Data centers', 'https://www.eaton.com/us/en-us/markets/data-centers.html'],
    ['broadcom', 'Broadcom · Ethernet switching', 'https://www.broadcom.com/products/ethernet-connectivity/switching'],
    ['arista', 'Arista · Network infrastructure', 'https://www.arista.com/en/products'],
    ['supermicro', 'Supermicro · GB200 rack system', 'https://www.supermicro.com/en/products/rack/srs-gb200-nvl72'],
    ['microsoft', 'Microsoft · 2025 annual report', 'https://www.microsoft.com/investor/reports/ar25/index.html'],
    ['aws', 'AWS · AI', 'https://aws.amazon.com/ai/'],
    ['google', 'Google Cloud · AI platform', 'https://cloud.google.com/gemini/platform'],
    ['alibaba', 'Alibaba Cloud · Model Studio', 'https://www.alibabacloud.com/en/product/modelstudio'],
    ['anthropic', 'Anthropic · Claude', 'https://claude.com/product/overview'],
    ['salesforce', 'Salesforce · Agentforce', 'https://www.salesforce.com/agentforce/'],
    ['adobe', 'Adobe · Firefly', 'https://www.adobe.com/products/firefly.html'],
    ['langchain', 'LangChain · Agent platform', 'https://www.langchain.com/'],
    ['pinecone', 'Pinecone · Knowledge retrieval', 'https://www.pinecone.io/'],
    ['vllm', 'vLLM · Paged Attention', 'https://docs.vllm.ai/en/latest/design/paged_attention/'],
    ['transformer', 'Attention Is All You Need · 2017', 'https://arxiv.org/abs/1706.03762'],
    ['rag', 'Retrieval-Augmented Generation · 2020', 'https://arxiv.org/abs/2005.11401'],
    ['lora', 'LoRA · 2021', 'https://arxiv.org/abs/2106.09685'],
    ['moe', 'Switch Transformers · 2021', 'https://arxiv.org/abs/2101.03961'],
    ['inspur', '浪潮信息 · 产品中心', 'https://www.ieisystem.com/'],
    ['innolight', '中际旭创 · 2026 半年度报告', 'https://static.cninfo.com.cn/finalpage/2026-08-22/1225491753.PDF'],
    ['envicool', '英维克 · 解决方案', 'https://www.envicool.com/solution.html'],
    ['hygon', '海光信息 · 2025 年度报告', 'https://static.cninfo.com.cn/finalpage/2026-04-08/1225083088.PDF']
  ].map(([id, title, url]) => ({ id, title, url, accessed: '2026-12-17', type: 'primary' }));
  const records = [];
  function add(id, kind, name, layer, summary, source, tags, questions, related, extra = {}) {
    records.push({ id, kind, name, layer, summary, sources: [source], tags, questions, related, ...extra });
  }
  add('vertiv', 'company', 'Vertiv', 'energy', '提供数据中心电力和热管理基础设施。', 'vertiv', ['电力', '液冷'], ['订单增长是否转化为现金流？', '交付节奏与客户机房建设是否匹配？'], ['liquid-cooling', 'pue', 'eaton'], { market: '美股', ticker: 'VRT' });
  add('eaton', 'company', 'Eaton', 'energy', '数据中心配电、备用电力与电气系统供应商。', 'eaton', ['配电', '电力'], ['新增产能和订单交付周期如何变化？'], ['vertiv', 'pdu', 'ups'], { market: '美股', ticker: 'ETN' });
  add('tsmc', 'company', 'TSMC', 'silicon', '晶圆代工与先进封装服务商，CoWoS 用于高性能计算器件集成。', 'tsmc', ['晶圆代工', '先进封装'], ['先进封装供给能否跟上客户需求？', '资本开支与产能利用是否匹配？'], ['cowos', 'hbm', 'asml'], { market: '其他', ticker: '2330 / TSM' });
  add('asml', 'company', 'ASML', 'silicon', '提供用于半导体制造的光刻系统。', 'asml', ['半导体设备', '光刻'], ['订单与客户晶圆厂扩产周期如何对应？'], ['lithography', 'tsmc'], { market: '其他', ticker: 'ASML' });
  add('micron', 'company', 'Micron', 'silicon', '提供存储产品，HBM 面向高带宽计算需求。', 'micron', ['HBM', '存储'], ['HBM 增长如何影响产品组合和资本投入？'], ['hbm', 'cowos', 'nvidia'], { market: '美股', ticker: 'MU' });
  add('nvidia', 'company', 'NVIDIA', 'compute', '提供加速计算、GPU 互联和机架级 AI 系统。', 'nvidia', ['GPU', '机架', 'NVLink'], ['整机交付与客户利用率是否同步？', '性能提升能否改善实际任务成本？'], ['gpu', 'nvlink', 'rack', 'micron'], { market: '美股', ticker: 'NVDA' });
  add('amd', 'company', 'AMD', 'compute', 'Instinct 加速器面向 AI 与高性能计算工作负载。', 'amd', ['GPU', '加速计算'], ['软件兼容性与整机部署是否支撑客户采用？'], ['gpu', 'hbm'], { market: '美股', ticker: 'AMD' });
  add('broadcom', 'company', 'Broadcom', 'compute', '提供以太网交换芯片与交换架构产品。', 'broadcom', ['以太网', '交换芯片'], ['集群规模增长对交换容量和端口需求有何影响？'], ['ethernet', 'arista', 'scale-out'], { market: '美股', ticker: 'AVGO' });
  add('arista', 'company', 'Arista Networks', 'compute', '提供数据中心与云网络交换设备和网络软件。', 'arista', ['网络设备', '以太网'], ['网络需求是新建集群还是存量升级驱动？'], ['ethernet', 'broadcom', 'scale-out'], { market: '美股', ticker: 'ANET' });
  add('supermicro', 'company', 'Supermicro', 'compute', '提供 AI 服务器和机架集成方案，包括液冷系统集成。', 'supermicro', ['服务器', '液冷'], ['整机销售增长与营运资金占用是否匹配？'], ['rack', 'liquid-cooling', 'nvidia'], { market: '美股', ticker: 'SMCI' });
  add('microsoft', 'company', 'Microsoft', 'platform', 'Azure 与企业软件业务将云基础设施、模型服务和应用连接。', 'microsoft', ['云计算', '企业软件'], ['资本开支如何传导到折旧、收入与自由现金流？'], ['capex', 'inference', 'agent'], { market: '美股', ticker: 'MSFT' });
  add('amazon', 'company', 'Amazon / AWS', 'platform', 'AWS 提供云端 AI 基础设施、模型和开发服务。', 'aws', ['云计算', '模型服务'], ['算力供给、使用增长和服务效率如何相互约束？'], ['inference', 'capex'], { market: '美股', ticker: 'AMZN' });
  add('alphabet', 'company', 'Alphabet / Google Cloud', 'platform', 'Google Cloud 为企业提供模型、数据和 AI 开发平台。', 'google', ['云计算', '模型'], ['企业应用需求是否带来持续工作负载？'], ['training', 'inference', 'agent'], { market: '美股', ticker: 'GOOGL' });
  add('alibaba', 'company', '阿里巴巴 / 阿里云', 'platform', 'Model Studio 提供模型开发和应用构建服务。', 'alibaba', ['云计算', '模型服务'], ['模型服务使用增长如何转化为业务价值？'], ['inference', 'agent'], { market: '港股', ticker: '9988 / BABA' });
  add('anthropic', 'company', 'Anthropic', 'platform', 'Claude 系列面向对话、编码与企业工作任务。', 'anthropic', ['基础模型', '企业应用'], ['模型能力如何通过任务成功率和可靠性验证？'], ['agent', 'evaluation'], { market: '未上市', ticker: '' });
  add('langchain', 'company', 'LangChain', 'tooling', '提供 Agent 开发、追踪与评估工具。', 'langchain', ['Agent', '开发工具'], ['开发效率与生产环境可靠性如何同时衡量？'], ['agent', 'rag', 'evaluation'], { market: '未上市', ticker: '' });
  add('pinecone', 'company', 'Pinecone', 'tooling', '提供面向检索的向量与知识基础设施。', 'pinecone', ['检索', '向量数据库'], ['召回效果、延迟和数据更新成本如何权衡？'], ['rag', 'embedding'], { market: '未上市', ticker: '' });
  add('salesforce', 'company', 'Salesforce', 'application', 'Agentforce 将 AI Agent 接入企业客户服务和业务流程。', 'salesforce', ['企业应用', 'Agent'], ['客户是否愿意为可验证的业务结果持续付费？'], ['agent', 'evaluation', 'inference'], { market: '美股', ticker: 'CRM' });
  add('adobe', 'company', 'Adobe', 'application', 'Firefly 将生成式 AI 能力用于创意内容工作流。', 'adobe', ['内容生成', '创意软件'], ['AI 功能如何影响用户留存、使用量和服务成本？'], ['inference', 'evaluation'], { market: '美股', ticker: 'ADBE' });
  add('inspur', 'company', '浪潮信息', 'compute', '提供服务器、人工智能计算平台与数据中心基础设施。', 'inspur', ['服务器', '算力管理'], ['整机交付、库存与应收账款如何共同变化？'], ['rack', 'gpu', 'training'], { market: 'A股', ticker: '000977' });
  add('innolight', 'company', '中际旭创', 'compute', '提供用于云与数据中心通信的光互连产品。', 'innolight', ['光模块', '光互联'], ['带宽升级对产品结构、良率与产能投入有何影响？'], ['ethernet', 'scale-out'], { market: 'A股', ticker: '300308' });
  add('envicool', 'company', '英维克', 'energy', '提供数据中心温控、液冷和电子散热方案。', 'envicool', ['液冷', '热管理'], ['项目交付与客户机房改造进度是否一致？'], ['liquid-cooling', 'pue', 'rack'], { market: 'A股', ticker: '002837' });
  add('hygon', 'company', '海光信息', 'compute', '设计 CPU 与 DCU 处理器，制造与封装测试采用委外方式。', 'hygon', ['CPU', 'DCU'], ['软件适配、实际任务性能与客户部署如何验证？'], ['gpu', 'training', 'inference'], { market: 'A股', ticker: '688041' });
  const concepts = [
    ['gpu', 'GPU 加速计算', 'compute', '以并行计算单元处理大规模张量运算，实际性能还取决于软件、数据与通信。', 'nvidia', ['nvidia', 'amd', 'hbm'], '比较任务吞吐、精度与利用率，避免只比较峰值算力。'],
    ['hbm', 'HBM 高带宽存储', 'silicon', '通过堆叠与宽接口提高存储带宽，与逻辑芯片的封装和互联协同。', 'micron', ['micron', 'cowos', 'gpu'], '区分容量、带宽、良率与产能。'],
    ['cowos', 'CoWoS 先进封装', 'silicon', '台积电的先进封装技术，将逻辑与存储等器件集成到高性能系统。', 'tsmc', ['tsmc', 'hbm'], '观察封装产能与器件供给是否共同匹配。'],
    ['lithography', '光刻', 'silicon', '以光学方式把图形转移至晶圆制造过程的关键技术。', 'asml', ['asml', 'tsmc'], '将设备订单、交付与客户产线建设联系起来。'],
    ['nvlink', 'NVLink 互联', 'compute', '用于加速器之间通信的互联技术，机架内互联能力影响协同计算效率。', 'nvidia', ['nvidia', 'scale-out'], '区分机架内扩展和跨机架网络。'],
    ['ethernet', '以太网交换', 'compute', '通过交换网络连接节点，集群规模和通信模式影响网络设计。', 'broadcom', ['broadcom', 'arista', 'scale-out'], '关注拥塞、有效带宽和通信开销。'],
    ['scale-out', 'Scale-out 集群扩展', 'compute', '通过网络扩展到更多节点，通信、调度与故障恢复会影响扩展效率。', 'arista', ['ethernet', 'nvlink'], '增加卡数后的吞吐能否近似同比增加？'],
    ['liquid-cooling', '液冷与 CDU', 'energy', '液体回路把芯片热量带走，CDU 在相关回路之间管理冷却液交换。', 'vertiv', ['vertiv', 'rack', 'gpu'], '验证机房、机架与芯片端的冷却边界。'],
    ['pdu', '配电单元 PDU', 'energy', '将供电分配至机架或设备，是数据中心电气系统中的一个环节。', 'eaton', ['eaton', 'ups'], '额定供电能力与实际可用容量需要分别核对。'],
    ['ups', '不间断电源 UPS', 'energy', '在供电异常期间维持电力连续性，参与设施可靠性设计。', 'eaton', ['eaton', 'pdu'], '关注冗余设计、效率与负载特征。'],
    ['pue', 'PUE 能源效率', 'energy', '总设施能耗与 IT 设备能耗之比，比较时需统一测量范围与期间。', 'vertiv', ['liquid-cooling', 'rack'], 'PUE 不能直接替代单位任务的能耗指标。'],
    ['rack', '机架级系统', 'compute', '把计算、交换、供电和冷却作为系统协同设计，GB200 NVL72 是公开实例。', 'nvidia', ['gpu', 'nvlink', 'liquid-cooling'], '本页 3D 为通用结构示意，尺寸与设备数量由展示需要设定。'],
    ['training', '模型训练', 'platform', '利用数据优化模型参数，训练效率依赖计算、内存和分布式通信。', 'transformer', ['transformer', 'gpu', 'moe'], '关注数据质量、训练稳定性与有效计算量。'],
    ['inference', '模型推理', 'platform', '使用已训练模型处理输入并生成输出，延迟、吞吐和内存共同约束服务。', 'vllm', ['kv-cache', 'training'], '在相同任务与质量门槛下比较单位输出成本。'],
    ['transformer', 'Transformer', 'platform', '通过注意力等结构处理序列，是许多语言模型的基础架构。', 'transformer', ['training', 'kv-cache'], '序列长度、注意力实现和精度会改变资源需求。'],
    ['kv-cache', 'KV Cache', 'tooling', '缓存生成过程中注意力计算所需的键和值，减少重复计算并占用内存。', 'vllm', ['inference', 'hbm'], '并发和上下文长度变化如何影响显存占用？'],
    ['rag', '检索增强生成 RAG', 'tooling', '先检索外部资料再支持生成，检索正确性与回答忠实性需要分别评估。', 'rag', ['embedding', 'pinecone', 'evaluation'], '找到相关文档后，结论是否仍能回到证据？'],
    ['embedding', 'Embedding 表示', 'tooling', '把文本等对象映射为向量，支持相似度检索与相关任务。', 'pinecone', ['rag', 'pinecone'], '比较召回率、语料分布与更新策略。'],
    ['agent', 'Agent 工具工作流', 'application', '模型结合工具调用和状态管理完成多步任务，需要管理权限与失败恢复。', 'langchain', ['langchain', 'salesforce', 'evaluation'], '工具返回成功是否足以证明业务任务完成？'],
    ['evaluation', '任务评估', 'tooling', '在固定数据、时点和任务标准下核验质量，并保留可追溯的过程。', 'langchain', ['agent', 'rag'], '测试集和实际使用场景是否匹配？'],
    ['capex', '资本开支与折旧', 'platform', '基础设施投入会影响现金流，资产投用后还会通过折旧影响盈利。', 'microsoft', ['microsoft', 'amazon'], '投资扩张、资产使用寿命和需求兑现如何连接？'],
    ['lora', 'LoRA 参数高效微调', 'tooling', '以低秩更新减少微调中需要训练的参数量。', 'lora', ['training', 'gpu'], '在相同任务上检验质量与训练资源变化。'],
    ['moe', 'MoE 专家混合', 'platform', '由路由机制选择部分专家参与计算，总参数量与激活参数量需要区分。', 'moe', ['training', 'inference'], '路由负载和节点通信会怎样影响有效效率？']
  ];
  concepts.forEach(([id, name, layer, summary, source, related, question]) => add(id, 'concept', name, layer, summary, source, [], [question], related));
  [
    ['power-sector', '数据中心电力', 'energy', '围绕配电与供电连续性研究电气基础设施。', 'eaton', ['eaton', 'vertiv', 'pdu']],
    ['cooling-sector', '热管理与液冷', 'energy', '跟踪高密度计算机房的热量输运与设施改造。', 'vertiv', ['vertiv', 'liquid-cooling']],
    ['foundry-sector', '晶圆与封装', 'silicon', '研究制程、封装和系统集成的供给约束。', 'tsmc', ['tsmc', 'asml', 'cowos']],
    ['memory-sector', '高带宽存储', 'silicon', '研究数据供给速度与加速器算力的配合。', 'micron', ['micron', 'hbm']],
    ['accelerator-sector', '计算加速器', 'compute', '从芯片、软件和整机系统共同评估有效算力。', 'nvidia', ['nvidia', 'amd', 'gpu']],
    ['network-sector', '集群互联', 'compute', '研究节点间通信对训练和推理规模扩展的影响。', 'broadcom', ['broadcom', 'arista', 'ethernet']],
    ['cloud-sector', '云与模型服务', 'platform', '连接基础设施投入、工作负载与客户需求。', 'microsoft', ['microsoft', 'amazon', 'alphabet', 'alibaba']],
    ['dev-sector', '开发与检索工具', 'tooling', '为应用提供编排、检索、追踪与评估组件。', 'langchain', ['langchain', 'pinecone', 'rag']],
    ['workflow-sector', '企业 AI 应用', 'application', '在具体工作流中检验任务效果与商业价值。', 'salesforce', ['salesforce', 'adobe', 'agent']]
  ].forEach(([id, name, layer, summary, source, related]) => add(id, 'sector', name, layer, summary, source, [], ['哪些供给、需求和竞争变化会改变本环节判断？'], related));
  [
    ['paper-transformer', '2017 · Transformer 论文', '2017-06-12', 'transformer', 'platform', '原论文提出以注意力为基础的序列模型架构。', ['transformer', 'training']],
    ['paper-rag', '2020 · RAG 论文', '2020-05-22', 'rag', 'tooling', '原论文研究将检索与生成结合的知识密集型任务。', ['rag', 'embedding']],
    ['paper-lora', '2021 · LoRA 论文', '2021-06-17', 'lora', 'tooling', '原论文研究大模型低秩适配方法。', ['lora', 'training']],
    ['report-ms', '2025 · Microsoft 年报', '2025', 'microsoft', 'platform', '用年度报告追踪云业务、基础设施投资和现金流披露。', ['microsoft', 'capex']]
  ].forEach(([id, name, date, source, layer, summary, related]) => add(id, 'event', name, layer, summary, source, [], ['回到原始材料核对定义、范围与时点。'], related, { date }));
  [
    ['vaswani', 'Ashish Vaswani', 'transformer', 'Transformer 原论文作者之一。', 'platform', ['transformer']],
    ['lewis', 'Patrick Lewis', 'rag', 'RAG 原论文作者之一。', 'tooling', ['rag']],
    ['hu', 'Edward J. Hu', 'lora', 'LoRA 原论文作者之一。', 'tooling', ['lora']],
    ['fedus', 'William Fedus', 'moe', 'Switch Transformers 原论文作者之一。', 'platform', ['moe']]
  ].forEach(([id, name, source, summary, layer, related]) => add(id, 'person', name, layer, summary, source, [], ['以原论文的署名与贡献说明作为研究入口。'], related));
  root.INDUSTRY_DATA = { schemaVersion: 1, title: '嘉乐 · AI 产业研究', updated: '2026-12-17', layers, sources, records,
    reference: { title: 'AIChainMap · 模块构想参考', url: 'https://aichainmap.com/atlas', note: '产业地图、3D 展示与知识检索的产品构想参考。本站界面、结构示意和条目说明重新实现；条目事实引用公开原始资料。' } };
  if (typeof module !== 'undefined') module.exports = root.INDUSTRY_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
