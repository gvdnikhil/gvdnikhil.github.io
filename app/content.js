// All wording and facts live here. Source: Nikhil's resume, November 2026.
export const ME={first:'NIKHIL',name:'Nikhil Reddy',full:'Gangula Venkata Durga Nikhil Reddy',role:'GenAI and backend software engineer at HashedIn by Deloitte',place:'Hyderabad, India',email:'gvdnikhil@gmail.com'};

// Colours used by the 3D island. Page colours are at the top of style.css.
export const THEME={land:'#b3a8f2',hill:'#9b8fe6',sand:'#f3dcc4',road:'#252a5e',ink:'#191d4a',signal:'#e03a28',paper:'#ffffff',palm:'#2b7f86',sea:'#2f6fa3'};

export const JOBS=[
 {when:'Sep 2024 to present',what:'Software Engineer (Analyst), GenAI and backend',where:'HashedIn by Deloitte, Hyderabad',points:[
  'Led a proof of concept for a configurable, workflow-based form framework in 10 days, against an estimate of four sprints',
  'Designed an asynchronous invoice-ingestion workflow that keeps PDF and email results correctly matched, whatever order they arrive in',
  'Cut document-parsing costs by about 35% by replacing a pay-as-you-go cloud service with open-source tools and a fallback path',
  'Built conversational workflows, a memory agent and role-based access control for an enterprise AI platform with LangGraph, FastAPI and Redis',
  'Built a Kedro pipeline that generates clinical study reports for a global biopharma client',
  'Built hybrid vector and SQL retrieval for a financial assistant with Milvus, MySQL and NVIDIA reranking',
  'Developed RAG-backed FastAPI services that generate Terraform and pipeline code, reducing manual Terraform coding by at least 50%']},
 {when:'2025 to present',what:'Evaluator and mentor, GenAI training programs',where:'HashedIn by Deloitte, Hyderabad',points:[
  'Evaluated and mentored 20 participants across three GenAI and Python cohorts',
  'Onboarded new joiners on Git, Jira and engineering practices']},
 {when:'Jun to Sep 2024',what:'Full Stack Development Intern',where:'HashedIn by Deloitte, Hyderabad',points:[
  'Built a FastAPI and PostgreSQL backend for a hotel-management platform, with LangChain-powered activity recommendations',
  'Developed JWT-secured Spring Boot APIs and Angular modules for a ticket-booking system']}];
export const SCHOOL={when:'2020 to 2024',what:'B.Tech, Computer Science and Engineering',where:'Mohan Babu University (formerly Sree Vidyanikethan Engineering College), Tirupati',note:'GPA 8.6/10'};
export const SKILLS=[['Languages','Python, Java, C++, SQL'],['AI','LangGraph, LangChain, Deep Agents, RAG, prompt engineering, evaluations'],['Backend','FastAPI, Spring Boot, Redis, Kedro'],['Data and search','PostgreSQL, PGVector, Milvus, FAISS, MySQL'],['Frontend','Angular, React']];
export const AWARD={n:'Lead the Way Excellence Award',by:'HashedIn by Deloitte, September 2026',why:'Recognized for ownership, leadership and work contribution.'};
export const CERTS=[
 ['Google Cloud Professional Cloud Developer','Google Cloud, 2025',null],
 ['Claude Certified Architect – Foundations','Anthropic, 2026','https://verify.skilljar.com/c/jm9z3um2zuoy'],
 ['Gemini Enterprise Agent Development, Certified Partner Specialist','Google Cloud, 2026','https://www.credly.com/go/MxdAK66E'],
 ['Gemini Enterprise Deployment, Certified Partner Specialist','Google Cloud, 2026','https://www.credly.com/go/3z2zbGef'],
 ['Gemini Enterprise Forward Deployed Engineer Bootcamp','Google Cloud, 2026','https://www.credly.com/go/uE5mfh6U']];
export const PAPER={t:'Gesture Communicator: Empowering Deaf-Mute Communication using Deep Learning',by:'M. S. Rao, C. Sushama, D. R. Lanka, J. L. Prasad, G. Venkatesh, G. V. D. N. Reddy',where:'2024 1st ICAC2N, IEEE, December 2024',url:'https://doi.org/10.1109/ICAC2N63387.2024.10895319'};
export const RESUME='https://gvdnikhil.github.io/app/media/Nikhil-Reddy-Resume.pdf';
export const LINKS=[['Email','gvdnikhil@gmail.com','mailto:gvdnikhil@gmail.com'],['LinkedIn','gvdnikhil','https://www.linkedin.com/in/gvdnikhil'],['GitHub','gvdnikhil','https://github.com/gvdnikhil']];

// Everything in the Work view. `tags` drive the filter; `fig` is the large figure.
export const TAGS=['Agents','Search and RAG','Pipelines','Machine learning','Full stack'];
export const PROJECTS=[
 {id:'rag',group:'personal',t:'RAG Observability Agent',when:'September 2026',tags:['Agents','Search and RAG','Full stack'],tech:'LangGraph, FastAPI, FAISS, sentence-transformers, React',url:'https://github.com/gvdnikhil/rag-observability-agent',
  d:'Two AI agents that show their work. Every answer comes with what was retrieved, how well it matched, how long it took and whether a guardrail let it through.',points:[
  'The agent can search again when its first search isn’t enough',
  'A guardrail refuses to answer when the best match scores too low, instead of guessing',
  'Two services merged into one, so both agents share a single embedding model in memory',
  'Groq, OpenAI and Gemini swap with one environment variable']},
 {id:'ranking',group:'personal',t:'Candidate Ranking Engine',when:'June 2026, Redrob hackathon',tags:['Search and RAG','Machine learning'],tech:'Python, sentence-transformers, BM25, NumPy',url:'https://github.com/gvdnikhil/redrob-candidate-ranking',
  d:'Ranks 100,000 candidate profiles against a job description in under two minutes, on an ordinary CPU, and gives a factual reason for each of its top 100.',points:[
  'Blends meaning-based and exact-word search with reciprocal rank fusion',
  'Seven consistency checks catch profiles that don’t add up',
  'Reasons are assembled from facts in the profile, with no language model to invent any']},
 {id:'invoices',group:'job',t:'Invoice pipeline',fig:'35%',cap:'lower parsing costs, approximately',tags:['Pipelines'],tech:'Python, open-source document parsing',d:'Replaced a pay-as-you-go cloud document service with open-source tools and a fallback path. Trace IDs and a staging table keep PDF and email results matched, whatever order they arrive in.'},
 {id:'forms',group:'job',t:'Workflow-based forms',fig:'10 days',cap:'against an estimate of four sprints',tags:['Full stack'],tech:'YAML-based framework',d:'Led a proof of concept for a configurable form framework for a global data-storage client, trained two teammates on it and presented it to leadership.'},
 {id:'terraform',group:'job',t:'Infrastructure code generation',fig:'50%',cap:'less manual Terraform coding, at least',tags:['Search and RAG'],tech:'FastAPI, LangChain, PGVector, GPT-4/4o',d:'Services that write Terraform and pipeline code for DevOps teams, grounded with retrieval.'},
 {id:'agents',group:'job',t:'Enterprise agent platform',tags:['Agents','Full stack'],tech:'LangGraph, FastAPI, Redis, Deep Agents',d:'Conversational workflows, a memory agent, widget filtering and role-based access control, coordinated across frontend, backend, agent, QA and DevOps teams.'},
 {id:'clinical',group:'job',t:'Clinical study reports',tags:['Pipelines','Agents'],tech:'Kedro, Weave',d:'A pipeline that generates clinical study reports for a global biopharma client, with repeatable evaluations and a chat assistant for editing afterwards.'},
 {id:'finance',group:'job',t:'Financial assistant retrieval',tags:['Search and RAG'],tech:'Milvus, MySQL, NVIDIA reranking, Redis, FastAPI',d:'Hybrid vector and SQL search behind an enterprise assistant, with session memory for multi-turn conversations.'},
 {id:'gesture',group:'research',t:'Gesture Communicator',when:'September 2023 to May 2024',tags:['Machine learning'],tech:'OpenCV, CNN, Tkinter, Hunspell',url:'https://doi.org/10.1109/ICAC2N63387.2024.10895319',urlText:'Read the IEEE paper',
  d:'A webcam that turns American Sign Language fingerspelling into text, in real time. Nikhil led the team of four, and the work was published by IEEE.',points:[
  'Collected about 600 training and 150 test images per symbol with a custom capture tool',
  'A second classification layer untangles signs that look alike',
  'Held-out accuracy rose from 95.8% to 98.0%']},
 {id:'routemaster',group:'early',t:'Routemaster',tags:['Full stack'],tech:'JavaScript',url:'https://github.com/gvdnikhil/Routemaster',d:'Solves random travel networks with Dijkstra, BFS, DFS and Prim.'},
 {id:'uber',group:'early',t:'Uber rides analysis',tags:['Machine learning'],tech:'Python, pandas',url:'https://github.com/gvdnikhil/uber-data-analysis',d:'Explores a dataset of over 693,000 rides.'},
 {id:'autocorrect',group:'early',t:'Autocorrect',tags:['Machine learning'],tech:'Python',url:'https://github.com/gvdnikhil/Autocorrect-Feature-using-NLP-with-Python',d:'Suggests spellings from edit distance and word frequency.'},
 {id:'voice',group:'early',t:'Voice calculator',tags:['Full stack'],tech:'JavaScript',url:'https://github.com/gvdnikhil/voice-calculator',d:'Does sums you say out loud.'}];

// How this site is made, shown at the end of the Work view.
export const BUILT=[
 ['Interface','React 18 with htm templates, so there is no build or bundling step in the browser'],
 ['3D island','Three.js on WebGL: instanced palms and blocks, a day and night lighting cycle, and hand-written block physics'],
 ['Routes','Dijkstra’s shortest path, recalculated whenever a road closes'],
 ['Sound','Web Audio API. Every sound is generated live, with no audio files'],
 ['Loading','Plain HTML arrives first. The 3D code downloads only on devices that can run it, with real progress'],
 ['Performance','Picture quality steps down by itself if frames drop, and Lite uses no 3D or React at all'],
 ['Quality','Playwright browser tests run in GitHub Actions on every change. GitHub Pages hosts it']];

// Stops on the island: position is [x, z]; lm is where its landmark stands.
export const STOPS=[
 {id:'start',n:'Start',at:[-25,5],lm:null},
 {id:'about',n:'About',at:[-19,-8],lm:[-22,-12.5]},
 {id:'resume',n:'Resume',at:[-10,11],lm:[-14,15]},
 {id:'work',n:'Work',at:[1,0],lm:[-3.5,3.6]},
 {id:'invoices',n:'Invoice pipeline',at:[14,-11],lm:[16,-16]},
 {id:'agents',n:'Agent workflows',at:[14,3],lm:[18.6,-1.4]},
 {id:'gesture',n:'Gesture Communicator',at:[28,-5],lm:[31,-9]},
 {id:'awards',n:'Awards',at:[5,14],lm:[9.5,18]},
 {id:'contact',n:'Contact',at:[22,13],lm:[27,12.5]},
 {id:'rag',n:'RAG observability',at:[-3,17],lm:[-6,20.8]},
 {id:'ranking',n:'Candidate ranking',at:[28.5,4.5],lm:[33,4]}];
export const ROADS=[[0,1,-2],[0,2,3],[1,2,3],[1,3,-1],[2,3,-3],[2,7,-3],[3,4,-3],[3,5,2],[3,7,-2],[4,5,2],[4,6,-4],[5,6,-2],[5,8,-2],[7,8,-3],[6,8,5],[2,9,2],[9,7,2],[6,10,-1],[10,8,1]];
