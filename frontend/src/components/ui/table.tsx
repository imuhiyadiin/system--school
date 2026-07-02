import React from 'react';

export const Table: React.FC<React.TableHTMLAttributes<HTMLTableElement>> = ({ children, className = '', ...props }) => {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-slate-800/80 bg-slate-950/40">
      <table className={`w-full text-sm text-left text-slate-300 border-collapse ${className}`} {...props}>
        {children}
      </table>
    </div>
  );
};

export const TableHeader: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ children, className = '', ...props }) => {
  return <thead className={`text-xs font-semibold text-slate-400 bg-slate-900/60 uppercase tracking-wider border-b border-slate-800 ${className}`} {...props}>{children}</thead>;
};

export const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ children, className = '', ...props }) => {
  return <tbody className={`divide-y divide-slate-800/85 ${className}`} {...props}>{children}</tbody>;
};

export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({ children, className = '', ...props }) => {
  return <tr className={`hover:bg-slate-900/30 transition-colors ${className}`} {...props}>{children}</tr>;
};

export const TableHead: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({ children, className = '', ...props }) => {
  return <th className={`px-6 py-4 font-semibold text-slate-300 border-b border-slate-800 ${className}`} {...props}>{children}</th>;
};

export const TableCell: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({ children, className = '', ...props }) => {
  return <td className={`px-6 py-4 border-slate-800 ${className}`} {...props}>{children}</td>;
};
