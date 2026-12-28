(function(root){
'use strict';
const rules={
 BFS:'रांगेत जो आधी आला, तो आधी निवडला जातो (Queue).',
 DFS:'सर्वात शेवटी जोडलेली अवस्था प्रथम निवडा (Stack); मार्ग बंद झाला तर मागे या.',
 DLS:'ठरवलेल्या depth पर्यंतच DFS करा; मर्यादेवर पुढे विस्तार करू नका.',
 IDS:'Depth limit 0 पासून सुरू करा; उत्तर न मिळाल्यास मर्यादा एकाने वाढवा.',
 UCS:'आत्तापर्यंतचा खर्च g सर्वात कमी असलेली अवस्था निवडा.',
 GREEDY:'ध्येयापर्यंत पोहोचण्यासाठी अंदाजित खर्च h सर्वात कमी असलेली अवस्था निवडा.',
 ASTAR:'झालेला खर्च g आणि उरलेला अंदाजित खर्च h यांची बेरीज f करा; सर्वात कमी f निवडा.',
 AO:'AND मध्ये सर्व आवश्यक उपकामे पूर्ण करा; OR मध्ये कमी खर्चाचा पर्याय निवडा.',
 MEA:'सध्याची स्थिती आणि ध्येय यातील फरक कमी करा; गरज पडल्यास छोटे उपध्येय तयार करा.'
};
const contexts={
 BFS:'मित्र शोधताना आधी जवळच्या मित्रांची रांग तपासा.',
 DFS:'चक्रव्यूहात एका वाटेने शक्य तितके पुढे जा.',
 UCS:'कमी रस्ते नव्हे, तर कमी एकूण खर्चाचा मार्ग शोधा.',
 DLS:'Folder मधील फाइल शोधताना किती खोलवर जायचे ते ठरवा.',
 IDS:'ध्येय किती दूर आहे हे माहीत नाही, म्हणून depth हळूहळू वाढवा.',
 GREEDY:'रोबोटला ध्येयाच्या जवळ नेणारी वाट अंदाजावरून निवडा.',
 ASTAR:'गोदामातील अडथळे टाळून कमी खर्चाचा मार्ग शोधा.',
 AO:'संगणक दुरुस्त करण्यासाठी आवश्यक कामे आणि पर्यायी मार्ग यांचा खर्च मोजा.',
 MEA:'ध्येयाप्रमाणे blocks लावण्यासाठी आधी आवश्यक छोटी कामे करा.'
};
const num=v=>Number.isFinite(v)?Number(v.toFixed(2)):'—';
const fmtNode=n=>n===''?'रिकामा board':String(n??'—');
function search(a,s,{done=false,found=false,cost=null,format=fmtNode}={}){
 const front=s.frontier||[],next=front[0],cur=typeof s.current==='object'&&s.current!==null?s.current.node:s.current;
 if(done){
  if(found&&Number.isFinite(cost))return 'ध्येय मिळाले! एकूण मार्गाचा खर्च '+num(cost)+' आहे.';
  if(s.complete)return 'सर्व पोहोचता येणाऱ्या अवस्था तपासून झाल्या.';
  if(s.capped)return 'शोधाची मर्यादा गाठली; उत्तर मिळाले असे सांगता येत नाही.';
  if(s.message?.includes('parity'))return 'या प्रारंभ आणि ध्येयाच्या बोर्डची parity वेगळी आहे; वैध चालींनी उत्तर मिळत नाही.';
  return found?'शोध पूर्ण झाला.':'या मर्यादेत ध्येय सापडले नाही.';
 }
 if(!next)return s.iteration!==undefined?'या depth limit मध्ये पुढची अवस्था उरली नाही; पुढील पायरीत शोधाची स्थिती पाहा.':'सध्या OPEN मध्ये तपासण्यासाठी अवस्था नाही.';
 let reason;
 switch(a){
  case 'ASTAR':reason='कारण f = '+num(next.g??next.cost)+' + '+num(next.h)+' = '+num(next.f)+' हा किमान गुण आहे';break;
  case 'UCS':reason='कारण g = '+num(next.g??next.cost)+' हा किमान खर्च आहे';break;
  case 'GREEDY':reason='कारण h = '+num(next.h)+' हा किमान अंदाज आहे';break;
  case 'BFS':reason='कारण ती रांगेत सर्वात पुढे आहे';break;
  default:reason='कारण ती stack च्या सर्वात वर आहे';break;
 }
 const prefix=cur===null||cur===undefined?'सुरुवातीची अवस्था OPEN मध्ये ठेवा. ':'';
 return prefix+'पुढे '+format(next.node)+' निवडू, '+reason+'.';
}
function ao(s,rootName,done){return done?'उपाय निश्चित झाला. मुळाचा एकूण खर्च H = '+num(s.values[rootName])+' आहे.':(s.current?'आता '+s.current+' विस्तारला; त्यानंतर पालक अवस्थांचा खर्च पुन्हा मोजला. ':'सुरुवातीला H हा अंदाजित खर्च आहे. ')+'AND मध्ये बेरीज, OR मध्ये किमान खर्च निवडा. सध्या मूळ H = '+num(s.values[rootName])+'.';}
function mea(step,last){return last?'सर्व आवश्यक संबंध पूर्ण झाले; ध्येय मिळाले.':['ध्येय आणि सध्याची रचना यांतील फरक ओळखा.','मधला block हलवण्यासाठी आधी वरचा block बाजूला ठेवा.','मधला block योग्य base वर ठेवा.'][step]||'उरलेला फरक कमी करण्यासाठी पुढील वैध चाल करा.';}
function robot(s,d){return s.done?'रोबोट ध्येयापर्यंत पोहोचला. फरक शून्य आहे.':(s.sub?.toLowerCase().includes('subgoal')?'थेट वाट बंद आहे; अडथळा टाळण्यासाठी छोटे उपध्येय पूर्ण करा. ':'रोबोटची सध्याची स्थिती '+s.at.join(',')+' आहे. ')+'ध्येय '+s.goal.join(',')+' पर्यंतचा Manhattan फरक '+d+' आहे.';}
root.Marathi={rules,contexts,search,ao,mea,robot,glossary:'OPEN = अजून तपासायच्या अवस्था · CLOSED = विस्तार केलेल्या अवस्था · g = झालेला खर्च · h = उरलेला अंदाजित खर्च · f = g + h'};
})(typeof window!=='undefined'?window:globalThis);
