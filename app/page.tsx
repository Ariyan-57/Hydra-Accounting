'use client';

import { useEffect, useMemo, useState } from 'react';
import { syllabus, topicQuestions, type Topic } from '@/lib/syllabus';
import { BookOpen, Calculator, FileText, GraduationCap, LayoutDashboard, Search, ChevronRight, CheckCircle2, AlertCircle, ArrowUpRight, Menu, X, BookMarked, ClipboardList, Scale, Users, Landmark, NotebookPen, ListChecks, Plus, Trash2, RotateCcw, CircleHelp, Download } from 'lucide-react';

type Page = 'home'|'syllabus'|'notes'|'topicals'|'workspace'|'papers'|'progress';
type AccountType = 'sole'|'partnership-income'|'partnership-appropriation'|'company'|'company-equity'|'manufacturing'|'club'|'incomplete'|'sofp-sole'|'sofp-partnership'|'sofp-company';
type Entry = { id:number; label:string; debit:string; credit:string };
type Line = { id:number; label:string; amount:string; group:string; side:'add'|'subtract' };
type Adjustment = { id:number; label:string; amount:string; treatment:'other-income'|'expense'|'cost-of-sales'|'expense-reduction' };
type WorkspaceTab = 'final'|'trial'|'ledgers'|'double';
type SofpRow = { id:number; details:string; cost:string; accDep:string };
const SOFP_SECTIONS = ['Non-current assets','Current assets','Non-current liabilities','Current liabilities','Capital/Equity'] as const;
const blankSofpRows = ():Record<string,SofpRow[]> => Object.fromEntries(SOFP_SECTIONS.map(section=>[section,Array.from({length:5},()=>({id:id(),details:'',cost:'',accDep:''}))]));

const money = (n:number) => Number.isFinite(n) ? n.toLocaleString('en-PK',{minimumFractionDigits:2,maximumFractionDigits:2}) : '0.00';
const n = (v:string) => Math.max(0, Number(v)||0);
const id = () => Math.floor(Math.random()*1_000_000_000);

const presets: Record<AccountType,{name:string;subtitle:string;sections:{name:string;rows:string[]}[]}> = {
 sole:{name:'Sole trader income statement',subtitle:'For the year ended 31 December 20XX',sections:[
 {name:'Revenue',rows:['Sales','Sales returns','Net sales']},
 {name:'Cost of sales',rows:['Opening inventory','Purchases','Purchases returns','Carriage inwards','Customs duty','Other direct costs','Closing inventory','Cost of sales']},
 {name:'Gross profit',rows:['Gross profit']},
 {name:'Other income',rows:['Discount received','Commission received','Rental income','Reduction in allowance for irrecoverable debts','Profit on disposal of non-current asset','Other income']},
 {name:'Expenses',rows:['Salaries and wages','Rent expense','Insurance expense','Heating and lighting','Sundry expenses','Depreciation expense','Increase in allowance for irrecoverable debts','Discount allowed','Carriage outwards','Irrecoverable debt expense','Finance cost','Repairs and maintenance','Other operating expenses']},
 {name:'Profit for the year',rows:['Profit for the year']}
 ]},
 'partnership-income':{name:'Partnership income statement',subtitle:'For the year ended 31 December 20XX',sections:[
 {name:'Revenue',rows:['Sales','Sales returns','Net sales']},
 {name:'Cost of sales',rows:['Opening inventory','Purchases','Purchases returns','Carriage inwards','Closing inventory','Cost of sales']},
 {name:'Gross profit',rows:['Gross profit']},
 {name:'Other income',rows:['Discount received','Commission received','Other income']},
 {name:'Expenses',rows:['Salaries and wages','Rent expense','Depreciation','Irrecoverable debt expense','Other expenses','Finance cost']},
 {name:'Profit for the year',rows:['Profit for the year']}
 ]},
 'partnership-appropriation':{name:'Partnership appropriation account',subtitle:'For the year ended 31 December 20XX',sections:[
 {name:'Appropriation of profit',rows:['Net profit for the year','Interest on drawings – Partner A','Interest on drawings – Partner B','Partner A salary','Partner B salary','Interest on capital – Partner A','Interest on capital – Partner B','Residual profit']}
 ]},
 company:{name:'Limited company income statement',subtitle:'For the year ended 31 December 20XX',sections:[
 {name:'Revenue',rows:['Revenue','Returns']},
 {name:'Cost of sales',rows:['Opening inventory','Purchases','Purchases returns','Carriage inwards','Closing inventory']},
 {name:'Other income',rows:['Other income','Profit on disposal']},
 {name:'Expenses',rows:['Distribution costs','Administrative expenses','Depreciation','Finance costs','Other expenses']},
 {name:'Profit appropriation / equity information',rows:['Taxation','Profit after tax','Ordinary dividends','Retained profit for the year','Opening retained earnings']}
 ]},
 'company-equity':{name:'Statement of Changes in Equity',subtitle:'For the year ended 31 December 20XX',sections:[
 {name:'Share capital',rows:['Ordinary share capital at start of year','Issue of ordinary shares','Ordinary share capital at end of year']},
 {name:'Share premium',rows:['Share premium at start of year','Share premium on shares issued','Share premium at end of year']},
 {name:'Retained earnings',rows:['Retained earnings at start of year','Profit for the year','Dividends paid','Retained earnings at end of year']},
 {name:'Total equity',rows:['Total equity at start of year','Total equity at end of year']}
 ]},
 manufacturing:{name:'Manufacturing account',subtitle:'For the year ended 31 December 20XX',sections:[
 {name:'Direct materials consumed',rows:['Opening raw materials','Purchases of raw materials','Carriage inwards','Returns outwards','Closing raw materials']},
 {name:'Prime cost',rows:['Direct labour','Direct expenses']},
 {name:'Factory overheads',rows:['Indirect materials','Indirect labour','Factory rent','Factory power','Factory insurance','Depreciation of factory machinery','Other factory overheads']},
 {name:'Work in progress',rows:['Opening work in progress','Closing work in progress']}
 ]},
 club:{name:'Club and society income and expenditure',subtitle:'For the year ended 31 December 20XX',sections:[
 {name:'Income',rows:['Subscriptions received','Opening subscriptions accrued','Closing subscriptions accrued','Opening subscriptions received in advance','Closing subscriptions received in advance','Donations','Other income']},
 {name:'Expenditure',rows:['Rent','Wages','Insurance','Repairs','Depreciation','Other expenses']},
 {name:'Trading activities',rows:['Trading profit','Bar or refreshments profit']}
 ]},
 incomplete:{name:'Incomplete records · Capital comparison',subtitle:'Calculate profit from opening and closing capital',sections:[
 {name:'Opening position',rows:['Opening assets','Opening liabilities']},
 {name:'Closing position',rows:['Closing assets','Closing liabilities']},
 {name:'Capital adjustments',rows:['Drawings','Additional capital introduced']}
 ]},
 'sofp-sole':{name:'Statement of Financial Position · Sole trader',subtitle:'As at 31 December 20XX',sections:[
 {name:'Non-current assets · Cost',rows:['Freehold land','Buildings at cost','Equipment at cost','Motor vehicles at cost']},
 {name:'Less: Accumulated depreciation',rows:['Accumulated depreciation – Buildings','Accumulated depreciation – Equipment','Accumulated depreciation – Motor vehicles']},
 {name:'Current assets',rows:['Inventory','Trade receivables','Allowance for irrecoverable debts','Other receivables','Prepaid expenses','Accrued income','Short-term investments','Bank','Cash']},
 {name:'Capital',rows:['Opening capital','Profit for the year','Drawings']},
 {name:'Non-current liabilities',rows:['Bank loan','Other long-term borrowings']},
 {name:'Current liabilities',rows:['Trade payables','Bank overdraft','Other payables','Accrued expenses','Income received in advance','Taxation payable','Other current liabilities']}
 ]},
 'sofp-partnership':{name:'Statement of Financial Position · Partnership',subtitle:'As at 31 December 20XX',sections:[
 {name:'Non-current assets',rows:['Land','Buildings','Equipment','Accumulated depreciation']},
 {name:'Current assets',rows:['Inventory','Trade receivables','Allowance for irrecoverable debts','Other receivables','Prepayments','Accrued income','Bank','Cash']},
 {name:'Partners’ equity',rows:['Partner A capital','Partner B capital','Partner A current account','Partner B current account']},
 {name:'Non-current liabilities',rows:['Bank loan']},
 {name:'Current liabilities',rows:['Trade payables','Bank overdraft','Other payables','Accrued expenses','Income received in advance']}
 ]},
 'sofp-company':{name:'Statement of Financial Position · Limited company',subtitle:'As at 31 December 20XX',sections:[
 {name:'Non-current assets',rows:['Land','Buildings','Equipment','Accumulated depreciation']},
 {name:'Current assets',rows:['Inventory','Trade receivables','Allowance for irrecoverable debts','Other receivables','Prepayments','Accrued income','Bank','Cash']},
 {name:'Equity',rows:['Ordinary share capital','Share premium','Retained earnings']},
 {name:'Non-current liabilities',rows:['Long-term loan']},
 {name:'Current liabilities',rows:['Trade payables','Bank overdraft','Other payables','Accrued expenses','Taxation payable','Dividends payable']}
 ]}
};

const topicList = syllabus.flatMap(d=>d.topics);
const blankEntry = ():Entry=>({id:id(),label:'',debit:'',credit:''});
const blankLine = (group:string):Line=>({id:id(),label:'Additional item',amount:'',group,side:'add'});

export default function Home(){
 const [page,setPage]=useState<Page>('home');
 const [darkMode,setDarkMode]=useState(false);
 useEffect(()=>{const saved=localStorage.getItem('hydra-theme');if(saved==='dark')setDarkMode(true)},[]);
 useEffect(()=>{localStorage.setItem('hydra-theme',darkMode?'dark':'light')},[darkMode]);
 const [mobile,setMobile]=useState(false);
 const [search,setSearch]=useState('');
 const [selected,setSelected]=useState('5.2');
 const [questionIndex,setQuestionIndex]=useState(0);
 const [showAnswer,setShowAnswer]=useState(false);
 const [done,setDone]=useState<string[]>([]);
 const [accountType,setAccountType]=useState<AccountType>('sole');
 const [workspaceTab,setWorkspaceTab]=useState<WorkspaceTab>('final');
 const [formatOpen,setFormatOpen]=useState(false);
 const [statementValues,setStatementValues]=useState<Record<string,string>>({});
 const [sofpRows,setSofpRows]=useState<Record<string,SofpRow[]>>(blankSofpRows);
 const [sofpStarted,setSofpStarted]=useState(false);
 const [extraLines,setExtraLines]=useState<Line[]>([]);
 const [adjustments,setAdjustments]=useState<Adjustment[]>([]);
 const [partnerRatio,setPartnerRatio]=useState('3:2');
 const [partnerA,setPartnerA]=useState('Partner A');
 const [partnerB,setPartnerB]=useState('Partner B');
 const [entries,setEntries]=useState<Entry[]>([blankEntry(),blankEntry()]);
 const [ledger,setLedger]=useState<{id:number;date:string;detail:string;debit:string;credit:string}[]>([{id:id(),date:'',detail:'',debit:'',credit:''}]);
 const [tb,setTb]=useState<{id:number;name:string;debit:string;credit:string}[]>([{id:id(),name:'',debit:'',credit:''}]);
 const [paperYear,setPaperYear]=useState('2026');
 const [paperSession,setPaperSession]=useState('May/June');
 const [paperCode,setPaperCode]=useState('7707');
 const [paperType,setPaperType]=useState('All papers');
 const [marks,setMarks]=useState<Record<string,number>>({});

 const activeTopic:Topic|undefined=topicList.find(t=>t.id===selected);
 const filtered=syllabus.map(d=>({...d,topics:d.topics.filter(t=>(t.id+' '+t.title+' '+t.focus).toLowerCase().includes(search.toLowerCase()))})).filter(d=>d.topics.length);
 const questions=topicQuestions[selected]||[];
 const question=questions[questionIndex%Math.max(questions.length,1)];
 const nav:{id:Page;label:string;icon:any}[]=[
 {id:'home',label:'Overview',icon:LayoutDashboard},{id:'syllabus',label:'Syllabus',icon:BookOpen},{id:'notes',label:'Topic notes',icon:BookMarked},{id:'topicals',label:'Topical practice',icon:ClipboardList},{id:'workspace',label:'Accounting workspace',icon:Calculator},{id:'papers',label:'Past papers',icon:FileText},{id:'progress',label:'My progress',icon:GraduationCap}
 ];

 const val=(key:string)=>n(statementValues[key]||'');
 const allRows=presets[accountType].sections.flatMap(s=>s.rows.map(r=>({label:r,group:s.name})));
 const lineValue=(label:string)=>val(label);
 const netSales=val('Sales')-val('Sales returns')-val('Returns');
 const cos=val('Opening inventory')+val('Purchases')-val('Purchases returns')+val('Carriage inwards')+val('Customs duty')-val('Closing inventory');
 const gross=netSales-cos;
 const otherIncome=['Discount received','Commission received','Rental income','Reduction in allowance for irrecoverable debts','Profit on disposal of non-current asset','Other income'].reduce((a,k)=>a+val(k),0);
 const expenses=['Salaries and wages','Rent expense','Insurance expense','Heating and lighting','Sundry expenses','Depreciation expense','Increase in allowance for irrecoverable debts','Discount allowed','Carriage outwards','Irrecoverable debt expense','Finance cost','Repairs and maintenance','Distribution costs','Administrative expenses','Depreciation','Finance costs','Other expenses'].reduce((a,k)=>a+val(k),0);
 const adjustmentIncome=adjustments.filter(a=>a.treatment==='other-income').reduce((a,x)=>a+n(x.amount),0);
 const adjustmentExpense=adjustments.filter(a=>a.treatment==='expense').reduce((a,x)=>a+n(x.amount),0);
 const adjustmentCost=adjustments.filter(a=>a.treatment==='cost-of-sales').reduce((a,x)=>a+n(x.amount),0);
 const expenseReduction=adjustments.filter(a=>a.treatment==='expense-reduction').reduce((a,x)=>a+n(x.amount),0);
 const profit=gross+otherIncome+adjustmentIncome-expenses-adjustmentExpense-adjustmentCost+expenseReduction;
 const manufacturingPrime=val('Opening raw materials')+val('Purchases of raw materials')+val('Carriage inwards')-val('Returns outwards')-val('Closing raw materials')+val('Direct labour')+val('Direct expenses');
 const manufacturingCost=manufacturingPrime+['Indirect materials','Indirect labour','Factory rent','Factory power','Factory insurance','Depreciation of factory machinery','Other factory overheads'].reduce((a,k)=>a+val(k),0)+val('Opening work in progress')-val('Closing work in progress');
 const openingCapital=val('Opening assets')-val('Opening liabilities');
 const closingCapital=val('Closing assets')-val('Closing liabilities');
 const incompleteProfit=closingCapital+val('Drawings')-val('Additional capital introduced')-openingCapital;
 const clubIncome=val('Subscriptions received')+val('Closing subscriptions accrued')-val('Opening subscriptions accrued')-val('Closing subscriptions received in advance')+val('Opening subscriptions received in advance')+val('Donations')+val('Other income')+val('Trading profit')+val('Bar or refreshments profit');
 const clubExpense=['Rent','Wages','Insurance','Repairs','Depreciation','Other expenses'].reduce((a,k)=>a+val(k),0);
 const nca = accountType.startsWith('sofp-')
   ? val('Land')+val('Freehold land')+val('Building')+val('Buildings')+val('Buildings at cost')+val('Equipment')+val('Equipment at cost')+val('Motor vehicles at cost')-val('Accumulated depreciation')-val('Accumulated depreciation – Building')-val('Accumulated depreciation – Buildings')-val('Accumulated depreciation – Equipment')-val('Accumulated depreciation – Motor vehicles')
   : 0;
 const currentAssets = accountType.startsWith('sofp-')
   ? val('Inventory')+val('Trade receivables')-val('Allowance for irrecoverable debts')+val('Other receivables')+val('Prepaid expenses')+val('Prepayments')+val('Accrued income')+val('Short-term investments')+val('Bank')+val('Cash')
   : 0;
 const totalAssets = nca + currentAssets;
 const sofpEquity = accountType==='sofp-sole'
   ? val('Opening capital')+val('Profit for the year')-val('Drawings')
   : accountType==='sofp-partnership'
     ? val('Partner A capital')+val('Partner B capital')+val('Partner A current account')+val('Partner B current account')
     : val('Ordinary share capital')+val('Share premium')+val('Retained earnings');
 const sofpLiabilities = accountType.startsWith('sofp-')
   ? val('Bank loan')+val('Other long-term borrowings')+val('Long-term loan')+val('Trade payables')+val('Bank overdraft')+val('Other payables')+val('Accrued expenses')+val('Income received in advance')+val('Taxation payable')+val('Dividends payable')+val('Other current liabilities')
   : 0;
 const totalEquityLiabilities = sofpEquity + sofpLiabilities;
 const sofpSectionTotals = Object.fromEntries(SOFP_SECTIONS.map(section=>[section, (sofpRows[section]||[]).reduce((sum,row)=>sum + n(row.cost) - (section==='Non-current assets'?n(row.accDep):0),0)])) as Record<string,number>;
 const sofpTotalAssets = sofpSectionTotals['Non-current assets'] + sofpSectionTotals['Current assets'];
 const sofpTotalCapitalLiabilities = sofpSectionTotals['Non-current liabilities'] + sofpSectionTotals['Current liabilities'] + sofpSectionTotals['Capital/Equity'];
 const sofpDifference = Math.abs(sofpTotalAssets-sofpTotalCapitalLiabilities);
 const updateSofpRow=(section:string,rowId:number,field:keyof SofpRow,value:string)=>setSofpRows(prev=>({...prev,[section]:prev[section].map(row=>row.id===rowId?{...row,[field]:value}:row)}));
 const residual=profit-val('Partner A salary')-val('Partner B salary')-val('Interest on capital – Partner A')-val('Interest on capital – Partner B')+val('Interest on drawings – Partner A')+val('Interest on drawings – Partner B');
 const ratioParts=partnerRatio.split(':').map(Number);
 const ratioTotal=(ratioParts[0]||0)+(ratioParts[1]||0);
 const shareA=ratioTotal>0?residual*(ratioParts[0]||0)/ratioTotal:0;
 const shareB=ratioTotal>0?residual*(ratioParts[1]||0)/ratioTotal:0;
 const debitTotal=entries.reduce((s,e)=>s+n(e.debit),0), creditTotal=entries.reduce((s,e)=>s+n(e.credit),0);
 const ledgerDebit=ledger.reduce((s,e)=>s+n(e.debit),0),ledgerCredit=ledger.reduce((s,e)=>s+n(e.credit),0);
 const tbDebit=tb.reduce((s,e)=>s+n(e.debit),0),tbCredit=tb.reduce((s,e)=>s+n(e.credit),0);
 const completed=done.length;
 const allQuestions=Object.values(topicQuestions).flat().length;

 function goTopic(id:string){setSelected(id);setQuestionIndex(0);setShowAnswer(false);setPage('notes');}
 function updateValue(key:string,value:string){setStatementValues(v=>({...v,[key]:value}));}
 function setPageSafe(p:Page){setPage(p);setMobile(false);}
 function isIncomeStatementDeduction(label:string):boolean{
   if(!['sole','partnership-income','company'].includes(accountType))return false;
   const alwaysDeducted=['Sales returns','Returns','Purchases returns','Closing inventory','Taxation'];
   const expenseRows=['Salaries and wages','Rent expense','Insurance expense','Heating and lighting','Sundry expenses','Depreciation expense','Increase in allowance for irrecoverable debts','Discount allowed','Carriage outwards','Irrecoverable debt expense','Finance cost','Repairs and maintenance','Other operating expenses','Distribution costs','Administrative expenses','Depreciation','Finance costs','Other expenses'];
   return alwaysDeducted.includes(label)||expenseRows.includes(label)||label==='Cost of sales';
 }
 function bracketAmount(value:number):string{
   return value<0?`(${money(Math.abs(value))})`:money(value);
 }
 function renderComputed(label:string):string|undefined{
   if(label==='Profit for the year' && accountType==='sofp-sole')return undefined;
   if(label==='Net sales')return money(netSales);
   if(label==='Residual profit' && accountType==='partnership-appropriation')return money(residual);
   if(label==='Gross profit')return money(gross);
   if(label==='Other direct costs')return undefined;
   if(label==='Other operating expenses')return undefined;
   if(label==='Cost of sales')return ['sole','partnership-income','company'].includes(accountType)?`(${money(cos)})`:money(cos);
   if(label==='Gross profit')return money(gross);
   if(label==='Profit for the year' && (accountType==='sole'||accountType==='partnership-income'||accountType==='company'))return bracketAmount(profit);
   if(label==='Ordinary share capital at end of year')return money(val('Ordinary share capital at start of year')+val('Issue of ordinary shares'));
   if(label==='Share premium at end of year')return money(val('Share premium at start of year')+val('Share premium on shares issued'));
   if(label==='Retained earnings at end of year')return money(val('Retained earnings at start of year')+val('Profit for the year')-val('Dividends paid'));
   if(label==='Total equity at start of year')return money(val('Ordinary share capital at start of year')+val('Share premium at start of year')+val('Retained earnings at start of year'));
   if(label==='Total equity at end of year')return money(val('Ordinary share capital at start of year')+val('Issue of ordinary shares')+val('Share premium at start of year')+val('Share premium on shares issued')+val('Retained earnings at start of year')+val('Profit for the year')-val('Dividends paid'));
   if(label==='Prime cost')return money(manufacturingPrime);
   if(label==='Cost of production')return money(manufacturingCost);
   if(label==='Opening capital')return money(openingCapital);
   if(label==='Closing capital')return money(closingCapital);
   if(label==='Profit / (loss)')return money(incompleteProfit);
   if(label==='Income for the year')return money(clubIncome);
   if(label==='Expenditure for the year')return money(clubExpense);
   if(label==='Surplus / (deficit)')return money(clubIncome-clubExpense);
   if(label==='Total non-current assets')return money(nca);
   if(label==='Total current assets')return money(currentAssets);
   if(label==='Total assets')return money(totalAssets);
   if(label==='Total equity')return money(sofpEquity);
   if(label==='Total liabilities')return money(sofpLiabilities);
   if(label==='Total equity and liabilities')return money(totalEquityLiabilities);
   if(label==='Difference (assets less equity and liabilities)')return money(totalAssets-totalEquityLiabilities);
   if(label==='Residual profit')return money(residual);
   if(label===`${partnerA} share`)return money(shareA);
   if(label===`${partnerB} share`)return money(shareB);
   return undefined;
 }

 function statementResult(){
   if(accountType==='manufacturing')return `Cost of production: ${money(manufacturingCost)}`;
   if(accountType==='incomplete')return `Profit / (loss): ${money(incompleteProfit)}`;
   if(accountType.startsWith('sofp-'))return sofpStarted ? (sofpDifference===0?'Statement balances':`Amount missing: ${money(sofpDifference)}`) : 'Enter all figures, then calculate';
   if(accountType==='club')return `Surplus / (deficit): ${money(clubIncome-clubExpense)}`;
   if(accountType==='partnership-income')return `Partnership profit for the year: ${money(profit)}`;
   if(accountType==='partnership-appropriation')return `Residual profit for partners: ${money(residual)}`;
   if(accountType==='company')return `Profit before tax / distributions: ${money(profit)}`;
   if(accountType==='company-equity')return `Closing total equity: ${money(val('Ordinary share capital at start of year')+val('Issue of ordinary shares')+val('Share premium at start of year')+val('Share premium on shares issued')+val('Retained earnings at start of year')+val('Profit for the year')-val('Dividends paid'))}`;
   return `Profit / (loss) for the year: ${money(profit)}`;
 }

 function addMark(){setDone(d=>d.includes(selected)?d:[...d,selected]);setMarks(m=>({...m,[selected]:(m[selected]||0)+1}));}
 function resetStatement(){setStatementValues({});setExtraLines([]);setAdjustments([]);setSofpRows(blankSofpRows());setSofpStarted(false);}

 return <div className={`app-shell ${darkMode?'theme-dark':''}`} data-theme={darkMode?'dark':'light'}>
  <aside className={`sidebar ${mobile?'show':''}`}>
   <div className="brand"><div className="brand-mark">H</div><div><b>HYDRA</b><span>ACCOUNTING PRACTICE</span></div><button className="mobile-close" onClick={()=>setMobile(false)}><X/></button></div>
   <div className="side-label">LEARNING SPACE</div>
   <nav>{nav.map(item=>{const Icon=item.icon;return <button key={item.id} className={`nav-item ${page===item.id?'active':''}`} onClick={()=>setPageSafe(item.id)}><Icon size={17}/>{item.label}{page===item.id&&<ChevronRight className="nav-arrow" size={15}/>}</button>})}</nav>
   <div className="side-bottom"><div className="study-card"><GraduationCap size={19}/><b>Practise with purpose</b><p>Learn the method, complete the account and check the reasoning.</p></div><div className="profile"><div className="avatar">S</div><div><b>Student workspace</b><span>Cambridge O Level · 7707</span></div></div></div>
  </aside>
  <main className="main"><header className="topbar"><button className="hamburger" onClick={()=>setMobile(true)}><Menu/></button><div className="breadcrumb">HYDRA <span>/</span> {nav.find(x=>x.id===page)?.label.toUpperCase()}</div><div className="top-right"><span className="syllabus-pill">7707 · 2027–2029</span><button className="theme-toggle" onClick={()=>setDarkMode(v=>!v)} aria-label={darkMode?'Switch to light mode':'Switch to dark mode'}>{darkMode?'☀ Light mode':'☾ Dark mode'}</button><div className="top-avatar">S</div></div></header>
  <div className="content">
  {page==='home'&&<><section className="welcome"><div><div className="eyebrow">YOUR ACCOUNTING PRACTICE SPACE</div><h1>Learn the method.<br/><em>Balance with confidence.</em></h1><p>Study each syllabus objective, practise in paper-style formats and see why an answer is correct or incorrect. No spreadsheets and no paid AI API.</p><div className="welcome-actions"><button className="primary" onClick={()=>setPage('workspace')}>Open accounting workspace <ArrowUpRight size={16}/></button><button className="secondary" onClick={()=>setPage('topicals')}>Practise a topic</button></div></div><div className="hero-art"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="paper-card"><div className="paper-head">STATEMENT OF FINANCIAL POSITION</div><div className="paper-line wide"/><div className="paper-line"/><div className="paper-line short"/><div className="paper-rule"/><div className="paper-line"/><div className="paper-line wide"/><div className="paper-total"><span>TOTAL ASSETS</span><b>•••••</b></div><div className="paper-stamp"><Scale size={15}/> BALANCED</div></div><div className="floating-chip"><CheckCircle2 size={15}/> Practise · Check · Improve</div></div></section>
  <section className="stats"><div className="stat"><BookOpen/><div><b>7</b><span>Syllabus divisions</span></div></div><div className="stat"><ClipboardList/><div><b>28</b><span>Learning objectives</span></div></div><div className="stat"><Calculator/><div><b>{allQuestions}</b><span>Original practice questions</span></div></div><div className="stat"><CheckCircle2/><div><b>{completed}/28</b><span>Topics marked studied</span></div></div></section>
  <div className="section-heading"><div><div className="eyebrow">YOUR TOOLS</div><h2>Choose a practice area</h2></div></div><div className="tool-grid">
  {nav.slice(1,6).map(item=>{const Icon=item.icon;return <button className="tool-card" key={item.id} onClick={()=>setPage(item.id)}><div className="tool-icon blue"><Icon/></div><h3>{item.label}</h3><p>{item.id==='topicals'?'Original questions arranged by syllabus topic, with marks and worked answers.':item.id==='workspace'?'Paper-style statements, journals, ledgers and trial balance tools.':item.id==='papers'?'Search the paper archive by year, session, syllabus and paper.':item.id==='notes'?'Explanations, examples and key rules for each syllabus topic.':'Browse the full syllabus and its learning objectives.'}</p><span>Open section <ChevronRight size={15}/></span></button>})}</div>
  <section className="notice"><Landmark/><div><b>Cambridge O Level Accounting 7707</b><p>Current syllabus map is based on the 2027–2029 learning objectives. Historical papers belong to earlier syllabus eras.</p></div><a href="https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-o-level-accounting-7707/" target="_blank" rel="noreferrer">Official syllabus <ArrowUpRight size={14}/></a></section></>}
  {page==='syllabus'&&<><div className="page-intro"><div className="eyebrow">CAMBRIDGE O LEVEL · 7707</div><h1>Complete syllabus map</h1><p>All 28 learning objectives, organised into seven divisions. Select any objective to open its notes and practice.</p></div><div className="searchbox"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search topic, keyword or objective..."/></div><div className="syllabus-layout"><div className="division-list">{filtered.map(d=><section className="division" key={d.id}><div className="division-head"><span className="division-number">{d.id.padStart(2,'0')}</span><div><h3>{d.title}</h3><span>{d.topics.length} learning objectives</span></div></div>{d.topics.map(t=><button key={t.id} className={`topic-row ${selected===t.id?'chosen':''}`} onClick={()=>{setSelected(t.id);setPage('notes')}}><span className="topic-code">{t.id}</span><span>{t.title}</span><ChevronRight size={15}/></button>)}</section>)}</div><aside className="topic-detail"><div className="detail-kicker">SELECTED LEARNING OBJECTIVE</div><div className="detail-code">{topicList.find(t=>t.id===selected)?.id||'—'}</div><h2>{topicList.find(t=>t.id===selected)?.title||'Choose a topic'}</h2><p>{topicList.find(t=>t.id===selected)?.focus}</p><div className="detail-divider"/><div className="detail-label">STUDY STATUS</div><p>{done.includes(selected)?'Marked as studied':'Not yet marked as studied'}</p><button className="primary full" onClick={()=>setPage('notes')}>Open notes and practice <ChevronRight size={15}/></button></aside></div></>}
  {page==='notes'&&<><div className="page-intro"><div className="eyebrow">LEARN & REVISE · {selected}</div><h1>{activeTopic?.title}</h1><p>{activeTopic?.focus}</p></div><div className="notes-layout"><article className="notes-card"><h2>Key knowledge</h2><ol>{(activeTopic?.notes||[]).map((x,i)=><li key={i}>{x}</li>)}</ol><div className="worked-example"><b>Worked example / application</b><p>{activeTopic?.example}</p></div><button className="primary" onClick={()=>setPage('topicals')}>Practise this topic <ChevronRight size={15}/></button><button className="secondary" onClick={addMark}>{done.includes(selected)?'Studied ✓':'Mark topic as studied'}</button></article><aside className="topic-detail"><div className="detail-kicker">TOPIC NAVIGATION</div>{topicList.map(t=><button className={`topic-row ${selected===t.id?'chosen':''}`} key={t.id} onClick={()=>{setSelected(t.id);setShowAnswer(false)}}><span className="topic-code">{t.id}</span><span>{t.title}</span></button>)}</aside></div></>}
  {page==='topicals'&&<><div className="page-intro"><div className="eyebrow">PRACTICE & SELF-MARK</div><h1>Topical question bank</h1><p>Practise original HYDRA questions here, or open external topical past-paper collections grouped by syllabus topic.</p></div><div className="external-links"><a href="https://cambridgeassistant.com/topicalpastpapers/7707" target="_blank" rel="noreferrer">7707 topical questions · Cambridge Assistant <ArrowUpRight size={14}/></a><a href="https://www.papersdaddy.com/cambridge/free-topical-past-papers/o-level/accounting-7707" target="_blank" rel="noreferrer">7707 free topical archive · PapersDaddy <ArrowUpRight size={14}/></a></div><div className="topical-controls"><label>Choose topic<select value={selected} onChange={e=>{setSelected(e.target.value);setQuestionIndex(0);setShowAnswer(false)}}>{syllabus.map(d=><optgroup key={d.id} label={`${d.id}. ${d.title}`}>{d.topics.map(t=><option key={t.id} value={t.id}>{t.id} · {t.title}</option>)}</optgroup>)}</select></label><div className="question-count">{questions.length} original question{questions.length===1?'':'s'} for this topic</div></div>{question?<article className="question-card"><div className="question-meta"><span>{selected} · {activeTopic?.title}</span><b>{question.marks} mark{question.marks===1?'':'s'}</b></div><h2>{question.question}</h2><button className="primary" onClick={()=>setShowAnswer(v=>!v)}>{showAnswer?'Hide worked answer':'Reveal answer and explanation'}</button>{showAnswer&&<div className="answer-panel"><b>Suggested answer</b><p>{question.answer}</p><b>Why this earns marks</b><p>{question.explanation}</p></div>}<div className="question-actions"><button className="secondary" onClick={()=>{setQuestionIndex(i=>i+1);setShowAnswer(false)}}>Next question <ChevronRight size={15}/></button><button className="secondary" onClick={addMark}>Mark topic studied</button></div></article>:<div className="empty-state">No practice question is available for this topic yet.</div>}</>}
  {page==='workspace'&&<><div className="page-intro"><div className="eyebrow">PAPER-STYLE ACCOUNTING WORKSPACE</div><h1>Prepare accounts on screen</h1><p>Choose a calculation area. Each section will have its own paper-style workspace and checking tools.</p></div><div className="workspace-tabs">{([{id:'final',label:'Final Accounts'},{id:'trial',label:'Trial Balance'},{id:'ledgers',label:'Ledgers'},{id:'double',label:'Double Entry'}] as {id:WorkspaceTab;label:string}[]).map(t=><button key={t.id} className={workspaceTab===t.id?'active':''} onClick={()=>setWorkspaceTab(t.id)}>{t.label}</button>)}</div>{workspaceTab==='final'&&<><div className="workspace-switch"><label>Organisation / account type<select value={accountType} onChange={e=>{setAccountType(e.target.value as AccountType);resetStatement()}}><option value="sole">Sole trader · Income statement</option><option value="partnership-income">Partnership · Income statement</option><option value="partnership-appropriation">Partnership · Appropriation account</option><option value="company">Limited company · Income statement</option><option value="company-equity">Limited company · Statement of Changes in Equity</option><option value="manufacturing">Manufacturing account</option><option value="club">Club / society · Income & expenditure</option><option value="incomplete">Incomplete records · Capital comparison</option><option value="sofp-sole">SOFP · Sole trader</option><option value="sofp-partnership">SOFP · Partnership</option><option value="sofp-company">SOFP · Limited company</option></select></label>{(accountType==='partnership-income'||accountType==='partnership-appropriation'||accountType==='sofp-partnership')&&<div className="partner-settings"><label>Partner A<input value={partnerA} onChange={e=>setPartnerA(e.target.value)}/></label><label>Partner B<input value={partnerB} onChange={e=>setPartnerB(e.target.value)}/></label><label>Profit ratio<input value={partnerRatio} onChange={e=>setPartnerRatio(e.target.value)} placeholder="3:2"/></label></div>}</div><div className="paper-workspace"><div className="paper-title"><div className="paper-title-actions"><button className="format-button" onClick={()=>setFormatOpen(true)}><BookOpen size={14}/> View account format</button></div><b>{presets[accountType].name}</b><span>{presets[accountType].subtitle}</span></div>{['sole','partnership-income','company'].includes(accountType)&&<button className="secondary add-inline-adjustment" onClick={()=>setAdjustments(list=>[...list,{id:id(),label:'',amount:'',treatment:'expense'}])}><Plus size={14}/> Add adjustment to this income statement</button>}{accountType.startsWith('sofp-')?<div className="paper-grid sofp-grid">{SOFP_SECTIONS.map(section=><div key={section}><div className="paper-section">{section}</div><div className={`sofp-heading-row ${section==='Non-current assets'?'sofp-four-cols':'sofp-three-cols'}`}><span>Details</span><span>Cost</span>{section==='Non-current assets'&&<span>Acc. Dep.</span>}<span>Total</span></div>{sofpRows[section].map(row=><div className={`sofp-entry-row ${section==='Non-current assets'?'sofp-four-cols':'sofp-three-cols'}`} key={row.id}><input aria-label={`${section} details`} placeholder="Enter details" value={row.details} onChange={e=>updateSofpRow(section,row.id,'details',e.target.value)}/><input aria-label={`${section} cost`} inputMode="decimal" placeholder="—" value={row.cost} onChange={e=>updateSofpRow(section,row.id,'cost',e.target.value)}/>{section==='Non-current assets'&&<input aria-label="Accumulated depreciation" inputMode="decimal" placeholder="—" value={row.accDep} onChange={e=>updateSofpRow(section,row.id,'accDep',e.target.value)}/>}<b>{sofpStarted&&row.cost?money(n(row.cost)-(section==='Non-current assets'?n(row.accDep):0)):'—'}</b></div>)}{sofpStarted&&<div className="sofp-subtotal"><span>Total {section}</span><b>{money(sofpSectionTotals[section])}</b></div>}</div>)}<div className="paper-section">Statement totals</div>{sofpStarted&&<><div className="sofp-subtotal"><span>Total assets</span><b>{money(sofpTotalAssets)}</b></div><div className="sofp-subtotal"><span>Total capital and liabilities</span><b>{money(sofpTotalCapitalLiabilities)}</b></div></>}<div className="sofp-subtotal"><span>Difference</span><b>{sofpStarted?money(sofpDifference):'—'}</b></div><button className="primary sofp-calculate" onClick={()=>setSofpStarted(true)}>Calculate and check balance</button>{sofpStarted&&<div className={`sofp-balance-message ${sofpDifference===0?'balanced':'unbalanced'}`}>{sofpDifference===0?'Statement balances.':`Amount missing: ${money(sofpDifference)}. Please review and rectify your entries.`}</div>}</div>:<div className="paper-grid"><div className="paper-col-head"><span>Details</span><span>$</span></div>{presets[accountType].sections.map(section=><div key={section.name}><div className="paper-section">{section.name}</div>{section.rows.map(label=>{const computed=renderComputed(label);return <div className="paper-line-row" key={label}><span>{label}</span>{computed!==undefined?<b>{computed}</b>:<span className={isIncomeStatementDeduction(label)?'amount-with-brackets':''}><input aria-label={label} inputMode="decimal" placeholder="—" value={statementValues[label]||''} onChange={e=>updateValue(label,e.target.value)}/></span>}</div>})}{(section.name==='Other income'||section.name==='Expenses'||section.name==='Cost of sales'||section.name==='Income statement · Other income'||section.name==='Income statement · Expenses'||section.name==='Income statement · Cost of sales')&&adjustments.filter(a=>{const group=a.treatment==='other-income'?'Other income':a.treatment==='cost-of-sales'?'Cost of sales':'Expenses';return group===section.name||`Income statement · ${group}`===section.name}).map(a=><div className="adjustment-row custom-account-adjustment" key={a.id}><input aria-label="Adjustment description" placeholder="Adjustment description" value={a.label} onChange={e=>setAdjustments(list=>list.map(x=>x.id===a.id?{...x,label:e.target.value}:x))}/><select aria-label="Adjustment account section" value={a.treatment} onChange={e=>setAdjustments(list=>list.map(x=>x.id===a.id?{...x,treatment:e.target.value as Adjustment['treatment']}:x))}><option value="other-income">Other income (+)</option><option value="expense">Expense (−)</option><option value="cost-of-sales">Cost of sales (−)</option><option value="expense-reduction">Expense reduction (+)</option></select><span className={a.treatment==='expense'||a.treatment==='cost-of-sales'?'amount-with-brackets adjustment-amount-brackets':''}><input aria-label="Adjustment amount" inputMode="decimal" placeholder="Amount" value={a.amount} onChange={e=>setAdjustments(list=>list.map(x=>x.id===a.id?{...x,amount:e.target.value}:x))}/></span><button aria-label="Remove adjustment" onClick={()=>setAdjustments(list=>list.filter(x=>x.id!==a.id))}><Trash2 size={14}/></button></div>)}</div>)}{accountType==='partnership-appropriation'&&<><div className="paper-line-row"><span>{partnerA} share of residual profit</span><b>{money(shareA)}</b></div><div className="paper-line-row"><span>{partnerB} share of residual profit</span><b>{money(shareB)}</b></div></>}</div>}<div className="paper-result"><div><span>Live calculation</span><b>{statementResult()}</b></div><button className="secondary" onClick={resetStatement}><RotateCcw size={14}/> Reset figures</button></div></div></>}{workspaceTab!=='final'&&<section className="workspace-coming"><div className="eyebrow">NEXT BUILD SECTOR</div><h2>{workspaceTab==='trial'?'Trial Balance':workspaceTab==='ledgers'?'Ledgers':'Double Entry'}</h2><p>This section will be developed after Final Accounts has been completed and tested. Your figures in Final Accounts remain available when you return.</p></section>}{formatOpen&&<div className="modal-backdrop" role="presentation" onClick={()=>setFormatOpen(false)}><section className="format-modal" role="dialog" aria-modal="true" aria-label="Account format" onClick={e=>e.stopPropagation()}><div className="modal-heading"><div><div className="eyebrow">REFERENCE FORMAT</div><h2>{presets[accountType].name}</h2></div><button className="modal-close" onClick={()=>setFormatOpen(false)} aria-label="Close format"><X size={18}/></button></div><p className="modal-subtitle">{presets[accountType].subtitle}</p><div className="format-preview">{accountType.startsWith('sofp-')?<>{SOFP_SECTIONS.map(section=><div key={section}><b className="format-section">{section}</b><div className={`sofp-heading-row ${section==='Non-current assets'?'sofp-four-cols':'sofp-three-cols'}`}><span>Details</span><span>Cost</span>{section==='Non-current assets'&&<span>Acc. Dep.</span>}<span>Total</span></div>{Array.from({length:5},(_,i)=><div className={`format-row ${section==='Non-current assets'?'sofp-four-cols':'sofp-three-cols'}`} key={i}><span>________________</span><span>—</span>{section==='Non-current assets'&&<span>—</span>}<span>—</span></div>)}</div>)}</>:<><div className="format-preview-head"><span>Details</span><span>$</span></div>{presets[accountType].sections.map(section=><div key={section.name}><b className="format-section">{section.name}</b>{section.rows.map(label=><div className="format-row" key={label}><span>{label}</span><span>—</span></div>)}</div>)}</>}</div><button className="primary modal-done" onClick={()=>setFormatOpen(false)}>Return to calculation</button></section></div>}</>}
  {page==='papers'&&<><div className="page-intro"><div className="eyebrow">EXAMINATION ARCHIVE</div><h1>Past-paper finder</h1><p>Choose a syllabus-era archive, then use the year/session/paper filters as a revision checklist. External archives are independently maintained and availability can change.</p></div><div className="external-links archive-links"><a href="https://pastpapers.papacambridge.com/papers/caie/o-level-principles-of-accounts-7110" target="_blank" rel="noreferrer">7110 · 2005–2019 yearly papers and mark schemes · PapaCambridge <ArrowUpRight size={14}/></a><a href="https://accountingbytak.com/caie/o-level" target="_blank" rel="noreferrer">7707 · 2020–2026 yearly papers and mark schemes · Accounting by TAK <ArrowUpRight size={14}/></a><a href="https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-o-level-accounting-7707/past-papers/" target="_blank" rel="noreferrer">Official Cambridge public selection <ArrowUpRight size={14}/></a></div><div className="paper-filters"><label>Year<select value={paperYear} onChange={e=>setPaperYear(e.target.value)}>{Array.from({length:22},(_,i)=>2026-i).map(y=><option key={y}>{y}</option>)}</select></label><label>Session<select value={paperSession} onChange={e=>setPaperSession(e.target.value)}><option>May/June</option><option>October/November</option><option>February/March</option></select></label><label>Syllabus<select value={paperCode} onChange={e=>setPaperCode(e.target.value)}><option>7707</option><option>7110</option></select></label><label>Paper<select value={paperType} onChange={e=>setPaperType(e.target.value)}><option>All papers</option><option>Paper 1</option><option>Paper 2</option></select></label></div><div className="paper-result-card"><div className="paper-result-top"><span className="paper-year">{paperYear}</span><span className="paper-tag">{paperCode==='7110'?'Principles of Accounts':'Accounting'} · {paperSession}</span></div><h2>{paperType==='All papers'?'Question papers and mark schemes':paperType+' question paper and mark scheme'}</h2><p>{paperCode==='7110'?'Historical syllabus archive (final examination November 2019).':'O Level Accounting syllabus archive.'} The exact paper/variant availability is determined by Cambridge's public archive and your school access.</p><a className="primary" href="https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-o-level-accounting-7707/past-papers/" target="_blank" rel="noreferrer">Open authorised Cambridge archive <ArrowUpRight size={15}/></a><p className="source-note">This filter organises your search; it does not claim that a particular year/session/variant has been verified as publicly downloadable.</p></div><div className="archive-alert"><AlertCircle/><p>For 2005–2019, search the older 7110 syllabus. For 2020 onwards, search 7707. Some papers and mark schemes may only be available through your school’s Cambridge School Support Hub.</p></div></>}
  {page==='progress'&&<><div className="page-intro"><div className="eyebrow">YOUR REVISION RECORD</div><h1>My progress</h1><p>Progress is saved in this browser while the page remains open. Add a topic to your studied list when you have revised it.</p></div><div className="progress-overview"><div className="progress-number">{completed}<span>/28</span></div><div><b>Topics marked as studied</b><div className="progress-track"><i style={{width:`${completed/28*100}%`}}/></div></div></div><div className="progress-topic-list">{syllabus.map(d=><section key={d.id}><h3>{d.id}. {d.title}</h3>{d.topics.map(t=><div className="progress-topic" key={t.id}><span>{t.id} · {t.title}</span><button className={done.includes(t.id)?'marked':''} onClick={()=>setDone(a=>a.includes(t.id)?a.filter(x=>x!==t.id):[...a,t.id])}>{done.includes(t.id)?'Studied ✓':'Mark studied'}</button></div>)}</section>)}</div></>}
  <footer><b>HYDRA ACCOUNTING</b><span>Independent learning project · Not affiliated with Cambridge International</span></footer>
  </div></main>
 </div>;
}
