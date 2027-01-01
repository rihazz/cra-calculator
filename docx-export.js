/* Native OOXML export; all processing stays in the browser. */
(function(root){
'use strict';
const enc=new TextEncoder();
const xml=s=>String(s??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function crc32(bytes){let crc=0xffffffff;for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
function zip(files){
 const parts=[],central=[];let offset=0;
 function header(size){const bytes=new Uint8Array(size);return {bytes,view:new DataView(bytes.buffer)};}
 for(const [path,text] of Object.entries(files)){
  const name=enc.encode(path),data=enc.encode(text),crc=crc32(data),h=header(30);
  h.view.setUint32(0,0x04034b50,true);h.view.setUint16(4,20,true);h.view.setUint16(12,33,true);h.view.setUint32(14,crc,true);h.view.setUint32(18,data.length,true);h.view.setUint32(22,data.length,true);h.view.setUint16(26,name.length,true);
  parts.push(h.bytes,name,data);
  const c=header(46);c.view.setUint32(0,0x02014b50,true);c.view.setUint16(4,20,true);c.view.setUint16(6,20,true);c.view.setUint16(14,33,true);c.view.setUint32(16,crc,true);c.view.setUint32(20,data.length,true);c.view.setUint32(24,data.length,true);c.view.setUint16(28,name.length,true);c.view.setUint32(42,offset,true);central.push(c.bytes,name);offset+=30+name.length+data.length;
 }
 const size=central.reduce((n,a)=>n+a.length,0),end=header(22),count=Object.keys(files).length;
 end.view.setUint32(0,0x06054b50,true);end.view.setUint16(8,count,true);end.view.setUint16(10,count,true);end.view.setUint32(12,size,true);end.view.setUint32(16,offset,true);
 return new Blob([...parts,...central,end.bytes],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
function create(result,assessment){
 const relationships=[];
 const run=(text,bold=false)=>String(text??'').split(/\r?\n/).map((s,i)=>(i?'<w:r><w:br/></w:r>':'')+'<w:r>'+(bold?'<w:rPr><w:b/></w:rPr>':'')+'<w:t xml:space="preserve">'+xml(s)+'</w:t></w:r>').join('');
 function inline(node,bold=false){
  if(node.nodeType===3)return run(node.textContent,bold);
  if(node.nodeType!==1)return '';
  if(node.tagName==='BR')return '<w:r><w:br/></w:r>';
  if(['BUTTON','SCRIPT','STYLE'].includes(node.tagName))return '';
  const content=[...node.childNodes].map(n=>inline(n,bold||['STRONG','B'].includes(node.tagName))).join('');
  if(node.tagName==='A'){
   const href=node.getAttribute('href')||'';
   if(/^https?:\/\//i.test(href)){const id='link'+(relationships.length+1);relationships.push({id,href});return '<w:hyperlink r:id="'+id+'"><w:r><w:rPr><w:color w:val="096D5B"/><w:u w:val="single"/></w:rPr><w:t xml:space="preserve">'+xml(node.textContent)+'</w:t></w:r></w:hyperlink>';}
  }
  return content;
 }
 const paragraph=(content,style='Normal')=>'<w:p><w:pPr><w:pStyle w:val="'+style+'"/></w:pPr>'+content+'</w:p>';
 function walk(node){
  if(node.nodeType===3)return node.textContent.trim()?paragraph(run(node.textContent)):'';
  if(node.nodeType!==1||(node.classList.contains('actions')||node.classList.contains('record-title'))||['BUTTON','SCRIPT','STYLE'].includes(node.tagName))return '';
  const tag=node.tagName;
  if(['H1','H2','H3','H4','P','LI','SUMMARY'].includes(tag))return paragraph(inline(node),tag==='H1'||tag==='H2'||tag==='H3'?'Heading1':tag==='H4'||tag==='SUMMARY'?'Heading2':'Normal');
  if(['SPAN','STRONG','A'].includes(tag))return paragraph(inline(node));
  return [...node.childNodes].map(walk).join('');
 }
 const body=paragraph(run('Záznam klasifikace CRA'),'Title')+paragraph(run('Vytvořeno kalkulačkou CRA, verze '+assessment.version))+[...result.childNodes].map(walk).join('');
 const prefix='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const files={
  '[Content_Types].xml':prefix+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>',
  '_rels/.rels':prefix+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="document" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
  'word/document.xml':prefix+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>',
  'word/_rels/document.xml.rels':prefix+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="styles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'+relationships.map(x=>'<Relationship Id="'+x.id+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="'+xml(x.href)+'" TargetMode="External"/>').join('')+'</Relationships>',
  'word/styles.xml':prefix+'<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/><w:color w:val="172B38"/><w:lang w:val="cs-CZ"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="096D5B"/><w:sz w:val="30"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="180" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="25"/></w:rPr></w:style></w:styles>'
 };
 return zip(files);
}
function download(result,assessment){const blob=create(result,assessment),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='cra-posouzeni-'+new Date().toISOString().slice(0,10)+'.docx';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
root.CRA_DOCX={create,download};
})(typeof window!=='undefined'?window:globalThis);


