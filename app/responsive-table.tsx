import React from 'react';
export default function ResponsiveTable({headers,rows}:{headers:string[];rows:React.ReactNode[]}){
 return <div className="table-scroll"><table className="responsive-records" role="table"><thead role="rowgroup"><tr role="row">{headers.map((h,i)=><th role="columnheader" key={i}>{h}</th>)}</tr></thead><tbody role="rowgroup">{rows.map(row=>{
 if(!React.isValidElement<{children:React.ReactNode}>(row))return row;
 return React.cloneElement(row,{},React.Children.map(row.props.children,(cell,i)=>React.isValidElement<{colSpan?:number}>(cell)?React.cloneElement(cell as React.ReactElement<any>,{'data-label':headers[i]??'','data-span':cell.props.colSpan??1,role:'cell'}):cell));
 })}</tbody></table></div>;
}

// Preserve each screen's rows and actions while exposing the same labelled cards.
export function MobileTable({children,...props}:React.TableHTMLAttributes<HTMLTableElement>){
 const sections=React.Children.toArray(children);
 const head=sections.find(n=>React.isValidElement(n)&&n.type==='thead') as React.ReactElement<{children:React.ReactNode}>|undefined;
 const text=(n:React.ReactNode):string=>React.Children.toArray(n).map(x=>React.isValidElement<{children:React.ReactNode}>(x)?text(x.props.children):typeof x==='string'||typeof x==='number'?String(x):'').join('');
 const headRow=head&&React.Children.toArray(head.props.children).find(n=>React.isValidElement(n)&&n.type==='tr') as React.ReactElement<{children:React.ReactNode}>|undefined;
 const labels=headRow?React.Children.toArray(headRow.props.children).map(text):[];
 return <table {...props} role="table" className={['responsive-records',props.className].filter(Boolean).join(' ')}>{sections.map(section=>{
  if(!React.isValidElement<{children:React.ReactNode}>(section)||section.type!=='tbody')return section;
  return React.cloneElement(section,{role:'rowgroup'} as any,React.Children.map(section.props.children,row=>{
   if(!React.isValidElement<{children:React.ReactNode}>(row))return row;
   let column=0;
   return React.cloneElement(row,{role:'row'} as any,React.Children.map(row.props.children,cell=>{
    if(!React.isValidElement<{colSpan?:number}>(cell))return cell;
    const label=labels[column]??'';column+=cell.props.colSpan??1;
    return React.cloneElement(cell as React.ReactElement<any>,{'data-label':label,'data-span':cell.props.colSpan??1,role:'cell'});
   }));
  }));
 })}</table>;
}
