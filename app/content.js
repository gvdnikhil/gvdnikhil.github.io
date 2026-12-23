// All wording and facts live here. Source: resume details supplied by Nikhil, November 2026.
export const ME={first:'NIKHIL',name:'Nikhil Reddy',full:'Gangula Venkata Durga Nikhil Reddy',role:'GenAI and backend software engineer at HashedIn by Deloitte'};

// Colours used by the 3D island. Page colours are at the top of style.css.
export const THEME={land:'#b3a8f2',hill:'#9b8fe6',sand:'#f3dcc4',road:'#252a5e',ink:'#191d4a',signal:'#e03a28',paper:'#ffffff',palm:'#2b7f86',sea:'#2f6fa3'};

export const JOBS=[
 {when:'Sep 2024 to present',what:'GenAI and backend software engineer',where:'HashedIn by Deloitte',points:[
  'Workflow-based forms',
  'Asynchronous invoice ingestion, with a parser that cut costs by about 35%',
  'Agent workflows with LangGraph, FastAPI and Redis',
  'Clinical-report pipelines with Kedro',
  'Retrieval-augmented generation and hybrid retrieval',
  'Mentored 20 GenAI and Python trainees']},
 {when:'Jun to Sep 2024',what:'Full-stack intern',where:'HashedIn by Deloitte',points:[]}];
export const SCHOOL={when:'2020 to 2024',what:'B.Tech, Computer Science and Engineering',where:'Mohan Babu University (formerly SVEC)',note:'GPA 8.6/10'};
export const AWARDS=['Lead the Way Excellence Award, HashedIn, September 2026'];
export const CERTS=['Google Cloud Professional Cloud Developer','Claude Certified Architect – Foundations','Two Gemini Enterprise credentials'];
export const LINKS=[['GitHub','gvdnikhil','https://github.com/gvdnikhil']];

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
