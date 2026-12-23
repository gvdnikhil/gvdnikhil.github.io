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
export const SKILLS=[['Languages','Python, Java, C++, SQL'],['AI','LangGraph, LangChain, Deep Agents, RAG, prompt engineering, evaluations'],['Backend','FastAPI, Spring Boot, Redis, Kedro'],['Data and search','PostgreSQL, PGVector, Milvus, MySQL'],['Frontend','Angular']];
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

// Stops on the island: position is [x, z]; lm is where its landmark stands.
export const STOPS=[
 {id:'start',n:'Start',at:[-25,5],lm:null},
 {id:'about',n:'About',at:[-19,-8],lm:[-22,-12.5]},
 {id:'resume',n:'Resume',at:[-10,11],lm:[-14,15]},
 {id:'work',n:'Work',at:[1,0],lm:[-3.5,3.6]},
 {id:'invoices',n:'Invoice pipeline',at:[14,-11],lm:[16,-16]},
 {id:'agents',n:'Agent workflows',at:[14,3],lm:[18.6,-1.4]},
 {id:'gesture',n:'Gesture Communicator',at:[28,-5],lm:[31,-9]},
 {id:'awards',n:'Awards',at:[5,14],lm:[1,17.6]},
 {id:'contact',n:'Contact',at:[22,13],lm:[27,12]}];
export const ROADS=[[0,1,-2],[0,2,3],[1,2,3],[1,3,-1],[2,3,-3],[2,7,3],[3,4,-3],[3,5,2],[3,7,-2],[4,5,2],[4,6,-4],[5,6,-2],[5,8,-2],[7,8,3],[6,8,5]];
